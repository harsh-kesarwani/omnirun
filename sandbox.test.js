const assert = require('node:assert/strict')
const { test } = require('node:test')
const { spawnSync } = require('node:child_process')
const { run } = require('./sandbox')

const env = { AIO_RUNTIME_NAMESPACE: 'example-namespace', AIO_RUNTIME_AUTH: 'example-only' }

function fakeClient ({ execError, exitCode = 0, destroyError, createError } = {}) {
  const calls = []
  const sandbox = {
    id: 'example-id',
    async exec (command, options) {
      calls.push({ operation: 'exec', command, options })
      if (execError) throw execError
      return { stdout: '', stderr: '', exitCode }
    },
    async destroy () {
      calls.push({ operation: 'destroy' })
      if (destroyError) throw destroyError
    }
  }
  return {
    calls,
    async create (options) {
      calls.push({ operation: 'create', options })
      if (createError) throw createError
      return sandbox
    }
  }
}

test('creates, executes sequential commands, and requests deletion', async () => {
  const client = fakeClient()
  await run(env, client)
  assert.deepEqual(client.calls.map(call => call.operation), ['create', 'exec', 'exec', 'destroy'])
  const options = client.calls[0].options
  assert.equal(options.namespace, env.AIO_RUNTIME_NAMESPACE)
  assert.equal(options.auth, env.AIO_RUNTIME_AUTH)
  assert.equal(options.apiHost, 'https://sandbox-adobeioruntime.net')
  assert.deepEqual(options.policy, { network: { egress: [] } })
  assert.ok(options.idleTimeout > 0 && options.idleTimeout <= 60)
  assert.ok(options.maxLifetime > 0 && options.maxLifetime <= 300)
  assert.equal(options.envs, undefined)
  assert.equal(options.ports, undefined)
  assert.match(client.calls[1].command, /\/workspace\/hello.txt/)
  assert.match(client.calls[2].command, /cat \/workspace\/hello.txt/)
  for (const call of client.calls.filter(call => call.operation === 'exec')) {
    assert.deepEqual(call.options, { timeout: 10000 })
  }
})

test('with COPILOT_GITHUB_TOKEN installs the CLI, sends the token on stdin, and opens minimal egress', async () => {
  const token = 'ghp_example_token'
  const client = fakeClient()
  await run({ ...env, COPILOT_GITHUB_TOKEN: token }, client)
  assert.deepEqual(client.calls.map(call => call.operation), ['create', 'exec', 'exec', 'exec', 'exec', 'destroy'])
  const options = client.calls[0].options
  assert.deepEqual(options.policy.network.egress.map(rule => rule.host), [
    'registry.npmjs.org', 'github.com', 'api.github.com', 'api.githubcopilot.com'
  ])
  assert.equal(options.envs, undefined)
  const [install, prompt] = client.calls.slice(3, 5)
  assert.match(install.command, /npm install .*@github\/copilot/)
  assert.match(prompt.command, /copilot" -p "how is the weather"|copilot -p "how is the weather"/)
  assert.equal(prompt.options.stdin, `${token}\n`)
  for (const call of client.calls.filter(call => call.command)) {
    assert.ok(!call.command.includes(token))
  }
})

test('unsafe COPILOT_GITHUB_TOKEN is rejected before create', async () => {
  const client = fakeClient()
  await assert.rejects(run({ ...env, COPILOT_GITHUB_TOKEN: 'a b' }, client), /COPILOT_GITHUB_TOKEN/)
  assert.equal(client.calls.length, 0)
})

test('missing or unsafe configuration is rejected before create', async () => {
  for (const invalid of [
    { ...env, AIO_RUNTIME_NAMESPACE: '' },
    { ...env, AIO_RUNTIME_AUTH: ' ' },
    { ...env, AIO_RUNTIME_NAMESPACE: '../other' },
    { ...env, AIO_RUNTIME_AUTH: 'key\nvalue' }
  ]) {
    const client = fakeClient()
    await assert.rejects(run(invalid, client), /AIO_RUNTIME_/)
    assert.equal(client.calls.length, 0)
  }
})

test('creation failure is safe to display and does not attempt unavailable cleanup', async () => {
  const cause = new Error('sensitive SDK request details')
  const client = fakeClient({ createError: cause })
  await assert.rejects(run(env, client), error => {
    assert.match(error.message, /creation\/connection failed/)
    assert.match(error.message, /name=Error/)
    assert.equal(error.cause, cause)
    return true
  })
  assert.deepEqual(client.calls.map(call => call.operation), ['create'])
})

test('execution rejection or timeout still requests deletion', async () => {
  const cause = new Error('timeout')
  const client = fakeClient({ execError: cause })
  await assert.rejects(run(env, client), error => {
    assert.match(error.message, /command 1 failed or timed out/)
    assert.equal(error.cause, cause)
    return true
  })
  assert.deepEqual(client.calls.map(call => call.operation), ['create', 'exec', 'destroy'])
})

test('nonzero and missing exit codes fail and still request deletion', async () => {
  for (const exitCode of [7, null]) {
    const client = fakeClient({ exitCode })
    await assert.rejects(run(env, client), /command 1 did not succeed/)
    assert.deepEqual(client.calls.map(call => call.operation), ['create', 'exec', 'destroy'])
  }
})

test('cleanup failure after success is reported', async () => {
  const cause = new Error('delete unavailable')
  await assert.rejects(run(env, fakeClient({ destroyError: cause })), error => {
    assert.match(error.message, /cleanup failed/)
    assert.equal(error.cause, cause)
    return true
  })
})

test('execution and cleanup failures are both preserved', async () => {
  const execError = new Error('execution unavailable')
  const destroyError = new Error('delete unavailable')
  await assert.rejects(run(env, fakeClient({ execError, destroyError })), error => {
    assert.ok(error instanceof AggregateError)
    assert.equal(error.errors[0].cause, execError)
    assert.equal(error.errors[1].cause, destroyError)
    assert.match(error.message, /command 1 failed or timed out/)
    assert.match(error.message, /cleanup failed/)
    return true
  })
})

test('CLI missing configuration exits nonzero without loading .env or calling the API', () => {
  const result = spawnSync(process.execPath, ['sandbox.js'], {
    cwd: __dirname,
    env: { ...process.env, AIO_RUNTIME_NAMESPACE: '', AIO_RUNTIME_AUTH: '' },
    encoding: 'utf8'
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Set AIO_RUNTIME_NAMESPACE/)
  assert.equal(result.stdout, '')
})

test('creation diagnostics include name/code/status and redact secrets', async () => {
  const cause = Object.assign(new Error(`401 bad key s3cret-auth for tok_abc`), { name: 'SandboxUnauthorizedError', code: 'E_AUTH' })
  const client = fakeClient({ createError: cause })
  const testEnv = { ...env, AIO_RUNTIME_AUTH: 's3cret-auth', COPILOT_GITHUB_TOKEN: 'tok_abc' }
  await assert.rejects(run(testEnv, client), error => {
    assert.match(error.message, /name=SandboxUnauthorizedError code=E_AUTH status=401/)
    for (const secret of ['s3cret-auth', 'tok_abc', Buffer.from('s3cret-auth').toString('base64')]) {
      assert.ok(!error.message.includes(secret))
    }
    assert.match(error.message, /\*\*\*/)
    return true
  })
})
