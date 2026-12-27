const { Sandbox } = require('@adobe/aio-lib-sandbox')

// Minimum hosts for installing the CLI from npm and reaching GitHub Copilot.
const COPILOT_EGRESS = [
  'registry.npmjs.org',
  'github.com',
  'api.github.com',
  'api.githubcopilot.com'
].map(host => ({ host, port: 443 }))

const COPILOT_BIN = '/workspace/copilot-cli/node_modules/.bin/copilot'

// Safe, redacted summary of an SDK error: name, code, HTTP status, short message.
// Never includes headers, request bodies, or the full error object.
function describeError (error, secrets) {
  const redact = text => secrets
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .reduce((out, secret) => out.split(secret).join('***'), String(text))
  const parts = []
  const seen = new Set()
  for (let e = error, depth = 0; e && typeof e === 'object' && !seen.has(e) && depth < 3; e = e.cause, depth++) {
    seen.add(e)
    const fields = [`name=${e.name}`]
    if (e.code !== undefined) fields.push(`code=${e.code}`)
    const status = e.status ?? e.statusCode ?? (/^(\d{3})\b/.exec(e.message || '') || [])[1]
    if (status !== undefined) fields.push(`status=${status}`)
    if (e.message) fields.push(`message=${redact(e.message).replace(/\s+/g, ' ').slice(0, 300)}`)
    parts.push(fields.join(' '))
  }
  return redact(parts.join(' <- '))
}

async function run (env = process.env, client = Sandbox) {
  const namespace = env.AIO_RUNTIME_NAMESPACE
  const auth = env.AIO_RUNTIME_AUTH
  for (const [name, value] of Object.entries({
    AIO_RUNTIME_NAMESPACE: namespace,
    AIO_RUNTIME_AUTH: auth
  })) {
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Set ${name} in .env or your environment before running.`)
    }
  }
  if (!/^[A-Za-z0-9_-]+$/.test(namespace)) {
    throw new Error('AIO_RUNTIME_NAMESPACE must contain only letters, digits, underscores, or hyphens.')
  }
  if (!/^[\x21-\x7E]+$/.test(auth)) {
    throw new Error('AIO_RUNTIME_AUTH must contain printable ASCII characters without whitespace.')
  }

  // Optional: when set, also install and run the Copilot CLI inside the sandbox.
  const copilotToken = env.COPILOT_GITHUB_TOKEN
  const useCopilot = typeof copilotToken === 'string' && copilotToken.trim() !== ''
  if (useCopilot && !/^[\x21-\x7E]+$/.test(copilotToken)) {
    throw new Error('COPILOT_GITHUB_TOKEN must contain printable ASCII characters without whitespace.')
  }

  let sandbox
  try {
    sandbox = await client.create({
      name: 'sandbox-lifecycle-example',
      apiHost: 'https://sandbox-adobeioruntime.net',
      namespace,
      auth,
      idleTimeout: useCopilot ? 180 : 60,
      maxLifetime: useCopilot ? 600 : 300,
      policy: { network: { egress: useCopilot ? COPILOT_EGRESS : [] } }
    })
  } catch (cause) {
    // Credentials may be sent as `namespace:auth` or base64 Basic; redact all forms.
    const secrets = [auth, `${namespace}:${auth}`, Buffer.from(auth).toString('base64'), copilotToken]
    throw new Error(`Sandbox creation/connection failed. Check credentials, connectivity, and service availability; a partially created sandbox may remain until expiry. Diagnostics: ${describeError(cause, secrets)}`, { cause })
  }

  let executionError
  try {
    console.log('Sandbox ready:', sandbox.id)
    const commands = [
      { command: "printf 'Hello from sandbox\\n' > /workspace/hello.txt", timeout: 10000 },
      { command: 'pwd && cat /workspace/hello.txt', timeout: 10000 }
    ]
    if (useCopilot) {
      commands.push(
        {
          command: 'npm install --prefix /workspace/copilot-cli --no-audit --no-fund @github/copilot',
          timeout: 150000
        },
        {
          // Device-flow login is interactive, so authenticate with a token. It is sent on
          // stdin (not in the command line or sandbox env) and read into the environment.
          command: `export HOME=/workspace && IFS= read -r COPILOT_GITHUB_TOKEN && export COPILOT_GITHUB_TOKEN && ${COPILOT_BIN} -p "how is the weather"`,
          timeout: 180000,
          stdin: `${copilotToken}\n`
        }
      )
    }
    for (const [index, { command, ...options }] of commands.entries()) {
      let result
      try {
        result = await sandbox.exec(command, options)
      } catch (cause) {
        throw new Error(`Sandbox command ${index + 1} failed or timed out.`, { cause })
      }
      if (result.stdout) process.stdout.write(result.stdout)
      if (result.stderr) process.stderr.write(result.stderr)
      if (result.exitCode !== 0) {
        throw new Error(`Sandbox command ${index + 1} did not succeed (exit code: ${result.exitCode}).`)
      }
    }
  } catch (error) {
    executionError = error
    throw error
  } finally {
    try {
      await sandbox.destroy()
    } catch (cause) {
      const cleanupError = new Error('Sandbox cleanup failed; the sandbox may remain until expiry. Check its status using the ID above.', { cause })
      if (executionError) {
        throw new AggregateError(
          [executionError, cleanupError],
          `${executionError.message} ${cleanupError.message}`
        )
      }
      throw cleanupError
    }
    console.log('Sandbox deletion request acknowledged; physical termination is not confirmed.')
  }
}

if (require.main === module) {
  run().catch(error => {
    // SDK error objects can include request details; do not print them or their causes.
    console.error(error.message)
    process.exitCode = 1
  })
}

module.exports = { run, describeError }
