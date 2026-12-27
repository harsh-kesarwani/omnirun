# appgarageweekomnirun

Python application built with Bazel 8.x, supporting local builds and remote execution on Adobe infrastructure.

## Prerequisites

```bash
brew install bazelisk
```

**IMPORTANT:** This is required to run Bazel commands and targets in the project.

Setup .netrc following this [guide](https://github.com/OneAdobe/unified-ci-documentation/blob/main/docs/bazel/additional_resources/netrc_setup.md)

## Quick Start

```bash
# Build the application
bazel build //:appgarageweekomnirun

# Run the application locally
bazel run //:appgarageweekomnirun

# Run all tests
bazel test //...
```

### Local container image

The generated project builds an amd64 image from the `py_application`
executable and its runfiles, with the BBC s6 script at
`/etc/services.d/python/run`. The source script must be present at
`container/root/etc/services.d/python/run` in this repository; pass
`startup_script` to the macro if a client uses another path. Docker is needed
to load and run the image, but not to build its OCI index. On Apple Silicon,
running the default image requires Docker Desktop's amd64 emulation:

```bash
bazel build --noincompatible_auto_exec_groups //:appgarageweekomnirun_image_index
bazel run --noincompatible_auto_exec_groups //:appgarageweekomnirun_image_load
docker run --rm --platform linux/amd64 -p 127.0.0.1:8080:8080 appgarageweekomnirun:local
```

To build separate amd64 and arm64 images, set
`architectures = ["linux_amd64", "linux_arm64"]` in the
`python_container_image` call in `BUILD.bazel` and rebuild the index.
The generated `_image_load` target still loads amd64; change its `image`
attribute to `:appgarageweekomnirun_image_linux_arm64` to run natively on
Apple Silicon. Unified CI still builds from the existing Python application
payload, not this client-owned image target. The Python rules 1.5.0 release
must be published before generated projects can use this target without a
local module override.

## Project Structure

```
appgarageweekomnirun/
├── MODULE.bazel              # Bazel module dependencies and Python toolchain
├── .bazelrc                  # Imports unified_ci.bazelrc
├── .bazelrc.d/
│   └── unified_ci.bazelrc    # Remote execution config, registry settings
├── .MODULE.bazel.d/
│   ├── BUILD
│   └── unified_ci.MODULE.bazel  # Unified CI Bazel module includes
├── .bazelversion             # Pins Bazel to 8.x
├── pyproject.toml            # Python project metadata and Ruff config
├── requirements_service.lock # Lock file for service deps (regenerate: bazel run //:requirements_service.update)
├── gazelle_python.yaml       # Gazelle Python configuration
├── app/                      # Application source code
│   ├── BUILD.bazel           # Build rules for app module
│   ├── main.py               # Application entry point
│   ├── config/               # Application configuration
│   ├── models/               # Pydantic models
│   └── routes/               # FastAPI route handlers
├── tests/                    # Test files
│   ├── BUILD.bazel           # Build rules for tests
│   ├── appgarageweekomnirun_test.py  # Endpoint tests
│   ├── test_main.py                    # app/main.py root-handler unit test
│   ├── config/test_settings.py         # app/config Settings unit tests
│   ├── models/test_health_response.py  # app/models HealthResponse unit tests
│   └── routes/test_health.py           # app/routes/health.py handler unit tests
└── tools/                    # Build and linting tools
    └── lint/                 # Lint configuration
        ├── BUILD.bazel       # Lint package
        └── linters.bzl       # Ruff linter aspect
```

## Configuration

**Bazel Version**: 8.x
**Python Version**: 3.12
**Remote Execution**: NativeLink (production: `nativelink.adobe.io`, stage: `nativelink-stage.adobe.io`)

### Included Dependencies

The template includes these dependencies by default:

**Production:**
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `gunicorn` - Production WSGI server
- `pydantic` - Data validation
- `pydantic-settings` - Settings management

**Development:**
- `ruff` - Fast Python linter and formatter
- `pytest` - Testing framework
- `pytest-asyncio` - Async test support
- `httpx` - HTTP client for testing

### List of Available APIs

| API | Description |
|-----|-------------|
| `GET /` | Returns a JSON payload with application information and version. |
| `GET /health` | Returns health status, version, and timestamp. Used for detailed health checks. |
| `GET /ping` | Returns a simple JSON message `{"message": "pong"}`. Used for basic health checks. |

APIs can be accessed via curl command:
```bash
curl http://localhost:8080/<API>

# Examples:
curl http://localhost:8080/
curl http://localhost:8080/health
curl http://localhost:8080/ping
```

## Managing Dependencies

This template uses **platform-managed dependencies** from `adobe_platform_python_rules` via `@unified_ci_python_deps//`. All production and dev dependencies (fastapi, gunicorn, pydantic, pytest, etc.) are provided by the platform.

**Service-specific deps are pre-wired:** `BUILD.bazel` (pip_compile), `MODULE.bazel` (pip.parse with `pypi_service`), `pyproject.toml`, and `requirements_service.lock` are already set up. You only need the steps below.

### Adding a New Platform Dependency

1. Check if the package is available: `bazel query "@unified_ci_python_deps//..."`
2. Add to your BUILD file: `@unified_ci_python_deps//package_name`
3. Optionally update `gazelle_python.yaml` modules_mapping and run `bazel run //:gazelle` (or add the dep manually)

**No `deps-lock` or `deps-sync` needed** for platform deps—the platform provides them.

### Adding Service-Specific Dependencies (3 steps)

Use this for packages **not** in the platform (e.g. experimental or service-only libs). Before adding, verify the package exists in [Artifactory](https://artifactory.corp.adobe.com) PyPI remote (see [Internet Access Restrictions](https://github.com/OneAdobe/unified-ci-documentation/blob/main/docs/bazel/no_internet_access.md)).

| Step | Action |
|------|--------|
| **1** | Add **only** service-specific packages to `pyproject.toml` under `[project] dependencies = [...]`. Do not list deps already provided by the platform. |
| **2** | Regenerate the lock file: `bazel run //:requirements_service.update`. |
| **3** | Add `@pypi_service//package_name` to the `deps` of the relevant target in your BUILD file(s), then commit `pyproject.toml`, `requirements_service.lock`, and the BUILD file(s). |

Example after adding `anthropic` and `langchain` to `pyproject.toml` and running step 2:

```starlark
deps = [
    "@unified_ci_python_deps//fastapi",
    "@pypi_service//anthropic",
    "@pypi_service//langchain",
]
```

**Note:** Gazelle maps only `@unified_ci_python_deps//`. For `@pypi_service//` add deps manually in BUILD files.

Full guide: [manage_python_dependency.md](https://github.com/OneAdobe/unified-ci-documentation/blob/main/docs/bazel/guides/manage_python_dependency.md) (Option 2)

### Viewing Installed Dependencies

```bash
# List all platform-managed Python dependencies
bazel query "@unified_ci_python_deps//..."
```

## Building

### Local Build

Build without remote execution:

```bash
bazel build //:appgarageweekomnirun
```

The generated `.bazelrc.d/unified_ci.bazelrc` selects local execution by default.

### Remote Build

Opt in to Adobe's remote execution infrastructure:

```bash
bazel build //:appgarageweekomnirun --config=remote
```

Remote execution is configured in `.bazelrc.d/unified_ci.bazelrc`. This provides:
- Faster builds through distributed execution
- Shared build cache across the team
- Consistent build environment

### Build Specific Targets

```bash
# Build the main application target
bazel build //:appgarageweekomnirun

# Build only the app library
bazel build //app:main_lib

# Build only tests
bazel build //tests:all

# Build everything
bazel build //...
```

### Application Target

The main application uses `py_application` from Adobe's Python rules:

```python
py_application(
    name = "appgarageweekomnirun",
    srcs = ["//app:main.py"],
    data = [":container_overlay"],
    main = "//app:main.py",
    visibility = ["//visibility:public"],
    deps = [
        "//app:main_lib",
        "@unified_ci_python_deps//gunicorn",
    ],
)
```

This creates a deployable Python application with:
- All dependencies bundled
- Container overlay files for BBC image deployment
- Gunicorn server for production deployment
- Runnable with `bazel run` or deployable to production

## Running

```bash
# Run the application
bazel run //:appgarageweekomnirun

# Run with arguments
bazel run //:appgarageweekomnirun -- --arg1 value1

# Run in development mode with hot-reload
bazel run //app:dev
```

## Testing

Tests run locally by default; CI configures remote execution separately:

```bash
# Run all tests
bazel test //...

# Run specific test
bazel test //tests:appgarageweekomnirun_test

# Run model, settings, and route-handler unit tests without HTTP requests
bazel test //tests:test_units

# Run tests with output
bazel test //tests:all --test_output=all
```

To run the unit tests for one source package, use its matching test package,
for example `bazel test //tests/routes:test_health`.

### Writing tests

`py_test` from `adobe_platform_python_rules` wraps `rules_python`'s `py_test`, which runs the test file as a plain program (`__main__`) — it does **not** invoke pytest's collector. A file with only bare `test_*` functions defines them and exits 0, so pytest never runs and the target passes vacuously regardless of its assertions.

Every test file must therefore end with a pytest entrypoint so the functions are actually collected and run:

```python
if __name__ == "__main__":
    import sys

    import pytest

    sys.exit(pytest.main([__file__, "-v"]))
```

`appgarageweekomnirun_test.py`, `test_main.py`, `config/test_settings.py`, `models/test_health_response.py`, and `routes/test_health.py` ship with this block; keep it (and add the same block to any new test file). The four unit-test targets are grouped under `//tests:test_units`; they exercise models, settings, and route handlers directly and never make HTTP requests. The separate `appgarageweekomnirun_test.py` exercises the HTTP endpoints. To confirm tests are really executing, look for pytest's `collected N items` line in `--test_output=all`.

## Test Coverage

Coverage is wired out of the box (`configure_coverage_tool = True` in `MODULE.bazel`), so `bazel coverage` produces an lcov report with no extra setup. It has zero effect on `bazel build` / `bazel test` — the coverage tool is only pulled in when you run `bazel coverage`.

```bash
# Generate a combined lcov report
bazel coverage //... --combined_report=lcov
```

Scope the numbers to your app sources with `--instrumentation_filter="//app"` to exclude test and generated files.

The report path is printed at the end of the run. Capture it reliably (it lives under the Bazel output tree, not the repo):

```bash
REPORT="$(bazel info output_path)/_coverage/_coverage_report.dat"
grep -c '^DA:' "$REPORT"   # sanity check: should be > 0
```

### Viewing the report

Install [`lcov`](https://github.com/linux-test-project/lcov) once, then render an HTML report:

```bash
# 1. Install lcov (macOS: Homebrew)
brew install lcov

# 2. Convert the lcov report to browsable HTML (run from the repo root so
#    the SF: source paths resolve)
genhtml "$REPORT" --output-directory /tmp/cov

# 3. Open it
open /tmp/cov/index.html        # Linux: xdg-open /tmp/cov/index.html
```

For a quick terminal summary instead of HTML:

```bash
lcov --summary "$REPORT"   # totals
lcov --list    "$REPORT"   # per-file table
```

## Using Gazelle

Gazelle automatically generates and updates `BUILD.bazel` files for Python projects. It scans your Python code and creates appropriate `py_library`, `py_binary`, and `py_test` targets by detecting Python files and inferring dependencies from import statements.

### Generating BUILD Files

```bash
# Generate BUILD files for the entire project
bazel run //:gazelle

# Update only specific directories
bazel run //:gazelle -- app/
```

### When to Run Gazelle

Run Gazelle after:
- Adding new Python files
- Changing imports in existing files
- Restructuring your code

Gazelle preserves manual edits you make to BUILD files, so it's safe to run repeatedly.

### Gazelle Python Manifest

The Gazelle manifest (in `gazelle_python.yaml`) maps Python import statements to platform-managed Bazel targets (like `@unified_ci_python_deps//fastapi`). When adding new platform dependencies, update the `modules_mapping` section in `gazelle_python.yaml` manually.

**Note:** Gazelle only works with platform-managed deps (`@unified_ci_python_deps//`). For service-specific deps (`@pypi_service//`), add them manually to BUILD files—the rules_python_gazelle_plugin supports a single pip repository in the manifest.

## Code Quality

The project uses [Ruff](https://docs.astral.sh/ruff/) to lint/format Python source and
[buildifier](https://github.com/bazelbuild/buildtools/tree/master/buildifier) to lint/format
Starlark (`BUILD.bazel`, `MODULE.bazel`, `*.bzl`). Both run through the same targets, so one
command covers both languages. These target names match the Java template.

**Note:** You don't need to install Ruff or buildifier yourself—Bazel fetches and runs the
pinned versions of both tools automatically when you invoke the targets below.

| Target | What it does |
| --- | --- |
| `bazel run //:lint`     | Check formatting/lint for Python (Ruff) and Starlark (buildifier). Fails on issues; changes nothing. |
| `bazel run //:lint.fix` | Auto-fix formatting/lint issues (alias of `//:format`). |
| `bazel run //:format`   | Format Python and Starlark files in place. |
| `bazel run //:rebuild`  | Run Gazelle to (re)generate BUILD files, then `//:lint`. |

### Detailed Ruff report

For a Python-only lint report that doesn't modify files:

```bash
bazel build \
    --aspects=//tools/lint:linters.bzl%ruff \
    --output_groups=rules_lint_report \
    //app/... //tests/...
```

## Development Commands

All commands use Bazel. Use `bazelisk` so the correct Bazel version is used.

```bash
# Build and run
bazel build //:appgarageweekomnirun
bazel run //:appgarageweekomnirun
bazel run //app:dev                    # Development mode with hot-reload

# Tests
bazel test //...

# Dependencies
bazel run //:requirements_service.update   # Regenerate requirements_service.lock after editing pyproject.toml
bazel fetch //...                          # Fetch external dependencies (optional)

# BUILD file generation
bazel run //:gazelle

# Code quality
bazel run //:lint           # Check Python (Ruff) + Starlark (buildifier)
bazel run //:lint.fix       # Auto-fix formatting/lint issues
bazel run //:rebuild        # Gazelle, then lint

# Clean
bazel clean
bazel clean --expunge                     # Deep clean including external deps

# Info
bazel info
```

## Advanced Configuration

### MODULE.bazel Structure

The `MODULE.bazel` file defines all Bazel module dependencies:

```python
module(name = "appgarageweekomnirun", version = "0.0.0")

# Unified CI modules
include("//.MODULE.bazel.d:unified_ci.MODULE.bazel")

# Adobe platform definitions
bazel_dep(name = "adobe_platform", version = "1.0.0")
bazel_dep(name = "adobe_platform_python_rules", version = "1.2.0")

# Core Bazel rules
bazel_dep(name = "platforms", version = "1.0.0")
bazel_dep(name = "rules_python", version = "1.7.0")
bazel_dep(name = "rules_uv", version = "0.88.0")

# Linting and formatting
bazel_dep(name = "aspect_rules_lint", version = "1.10.2")

# Gazelle for auto-generating BUILD.bazel files
bazel_dep(name = "rules_go", version = "0.55.1")
bazel_dep(name = "gazelle", version = "0.43.0")
bazel_dep(name = "rules_python_gazelle_plugin", version = "1.7.0-rc4")

# Python toolchain (3.12)
python = use_extension("@rules_python//python/extensions:python.bzl", "python")
python.toolchain(python_version = "3.12", is_default = True)

# Platform-managed Python dependencies
python_deps = use_extension(
    "@adobe_platform_python_rules//extensions:python_deps.bzl",
    "python_deps",
)
use_repo(python_deps, "unified_ci_python_deps")

uv = use_extension("@rules_uv//uv:extensions.bzl", "uv")
uv.toolchain(uv_version = "0.9.11")
use_repo(uv, "uv_toolchains")

# Service-specific dependencies (add to pyproject.toml, then bazel run //:requirements_service.update)
pip = use_extension("@rules_python//python/extensions:pip.bzl", "pip")
pip.parse(
    hub_name = "pypi_service",
    python_version = "3.12",
    requirements_lock = "//:requirements_service.lock",
    extra_pip_args = [
        "--index-url=https://artifactory.corp.adobe.com/artifactory/api/pypi/pypi-remote/simple",
    ],
)
use_repo(pip, "pypi_service")
```

### Build Configurations

Available Bazel configs in `.bazelrc.d/unified_ci.bazelrc`:

```bash
# Local build (default; no remote execution)
bazel build //...

# Opt in to remote execution
bazel build //... --config=remote
```

### Remote Execution

Remote execution is configured in `.bazelrc.d/unified_ci.bazelrc` but disabled for
developer commands by default:
- **Production**: `nativelink.adobe.io` (configured by CI/CD)
- **Local**: Uses the host platform without a remote executor or cache

Benefits:
- Faster builds through distributed execution
- Shared build cache across team
- Consistent build environment

## Sandbox lifecycle example (GitHub Actions POC)

A basic Node.js program using `@adobe/aio-lib-sandbox`: create one sandbox,
execute two fixed commands, and request deletion in `finally`.
It writes a greeting to `/workspace/hello.txt`, then reads it in a separate
command to demonstrate file persistence within that sandbox's lifetime.

### Install and configure

Use Node.js **22.21 or newer** (for native optional `.env` loading) and npm.
You already need an existing namespace and API key; this example does not
provision credentials or run a login helper.

```sh
npm ci --ignore-scripts
cp .env.example .env
chmod 600 .env
```

Edit `.env` locally and fill in `AIO_RUNTIME_NAMESPACE` and `AIO_RUNTIME_AUTH`
with your existing namespace and API key. Do not paste credentials into source
code, terminal commands, reports, or chat. `.env` and `node_modules/` are ignored
by git. Exported environment variables can be used instead and take precedence
over `.env`.

### Run

**This command makes live API calls and creates a real sandbox in your namespace.**

```sh
npm start
```

The program uses `https://sandbox-adobeioruntime.net`, default gVisor
(`cpu:default`) isolation, and the default `MEDIUM` size. It passes no credentials
into the sandbox, exposes no preview ports, and adds no egress permissions
(`policy.network.egress: []`). Platform baseline networking remains available;
this is not a guarantee of zero network access. The fixed commands do not make
external requests or interpolate input.

### Run in GitHub Actions

The `Run sandbox example` workflow (`.github/workflows/sandbox.yml`) runs the
tests and then `npm start` on Node 22.21. It is **manual only**
(`workflow_dispatch`) because it creates a real sandbox, and it has read-only
`contents` permission.

1. In the repository go to **Settings → Secrets and variables → Actions** and add
   repository secrets `AIO_RUNTIME_NAMESPACE`, `AIO_RUNTIME_AUTH` and
   `FACS_ARTIFACTORY_TOKEN` (Artifactory token used to install npm packages,
   because `gh-hosted` runners cannot reach the public npm registry).
2. Open the **Actions** tab, choose **Run sandbox example**, and click
   **Run workflow**.

3. Optional, to also try the Copilot CLI: add a `COPILOT_GITHUB_TOKEN` secret (a
   fine-grained personal access token with the **Copilot Requests** permission,
   from an account with a Copilot license).

The workflow copies `.npmrc-ci` to `.npmrc` (git-ignored) so `npm ci` uses the
Artifactory npm mirror; the token is supplied only as `NPM_TOKEN` to that install
step and is read by npm from the environment, never echoed. Lockfile
`registry.npmjs.org` URLs are rewritten to the configured registry. For local
installs behind the same restriction, copy `.npmrc-ci` and export `NPM_TOKEN`
yourself. This applies only to the runner's install: the in-sandbox
`npm install @github/copilot` uses the sandbox's own egress (see below) and is
unaffected by it.

The other secrets are passed only as environment variables to the `npm start` step;
GitHub masks them in logs and the program never prints them.

### Troubleshooting creation failures

On creation failure the program prints redacted diagnostics (error name, `code`,
HTTP status, short message; secrets replaced by `***`, never headers or bodies).
Common causes: `AIO_RUNTIME_AUTH` must be the Runtime key in `uuid:secret` form
(the SDK sends it as HTTP Basic); wrong namespace or sandboxes not enabled for the
namespace (401/403/404); or the runner cannot reach
`https://sandbox-adobeioruntime.net` (the workflow's connectivity step shows this).

### Runtime endpoint connectivity probe (temporary)

`gh-hosted` runners block non-allowlisted public FQDNs by default. The workflow's
non-fatal **Check sandbox Runtime endpoint connectivity** step runs `nslookup` and
`curl -v` against `sandbox-adobeioruntime.net`. Reading the output:

- DNS failure: name resolution problem.
- Public IP resolved but connect timeout: blocked by the FQDN allowlist.
- HTTP 401/403/404: endpoint reached.
- TLS certificate error: certificate inspection/trust issue.

If DNS works but the connection times out, request outbound TCP/443 to the exact
FQDN `sandbox-adobeioruntime.net` per the wiki "gh-hosted Runners - Network &
Connectivity": get Security approval, then file an SCM Jira ticket (submit the
hostname, not an IP, plus port, Adobe-service category and business reason).

### Copilot CLI prompt (optional)

When `COPILOT_GITHUB_TOKEN` is set (in `.env` or as the Actions secret), the
program additionally installs `@github/copilot` inside the sandbox with npm and
runs `copilot -p "how is the weather"`, printing the output so you can see whether
it worked. Without the token these steps are skipped and the sandbox keeps
`egress: []`.

- **Login:** the interactive device-flow login is not feasible in a
  non-interactive sandbox/CI, so the token is used instead. It is sent to the
  command on stdin (never in the command line, sandbox `envs`, or logs) and
  exported only for that one process. GitHub masks the secret in Actions logs.
- **Egress:** only when the token is set, the sandbox allows HTTPS (443) to
  `registry.npmjs.org`, `github.com`, `api.github.com` and `api.githubcopilot.com`.
  If the CLI reports a blocked host, add that specific host to `COPILOT_EGRESS` in
  `sandbox.js`. This extra access is not validated live.
- Lifetimes rise to idle **180** s / maximum **600** s for the install and prompt.
- The CLI has no weather tool, so the answer may be a refusal; success means it
  authenticated and returned a response.

### Timeouts and cleanup limits

- Each command has a **10,000 millisecond** timeout. The SDK attempts to kill
  timed-out execution; rejection is treated as a failure.
- Lifecycle settings are in **seconds**: idle timeout **60**, maximum lifetime
  **300**. These are service-enforced fallback expiry limits, not local HTTP
  request deadlines or guarantees of immediate resource reclamation.
- After successful creation/connection, `finally` always attempts `destroy()`,
  including on command rejection or a nonzero/missing exit code. Cleanup failure
  also makes the program exit nonzero; if execution and cleanup both fail, both
  failures are retained.
- A successful `destroy()` means the deletion request was acknowledged, **not**
  that physical termination was verified. Failed cleanup needs a status check
  using the printed sandbox ID or eventual service expiry.
- A killed/crashed local process cannot guarantee cleanup. The SDK can also
  allocate remotely and then fail before `create()` returns a connected object;
  this example has no handle to delete in that case. Short service lifetimes
  provide a fallback. No retries or signal handlers are implemented.
- SDK error objects and causes are not printed because they can contain request
  details. The CLI reports the failed stage without logging credentials.

### Local checks (no sandbox requests)

```sh
npm test
node --check sandbox.js
```

Tests replace the SDK client with local fakes and cover cleanup, execution and
deletion failures, configuration validation, and CLI failure exit status.
**No live sandbox run was performed.** Credentials, namespace access, runtime
commands, network policy enforcement, and actual deletion still need live
validation when authorized.

## Troubleshooting

### Clean Build Cache

```bash
# Clean Bazel build artifacts
bazel clean

# Deep clean (removes all cached artifacts and external deps)
bazel clean --expunge
```

### Debug Build Failures

```bash
# Show verbose error messages
bazel build //:appgarageweekomnirun --verbose_failures

# Show detailed build commands
bazel build //:appgarageweekomnirun --subcommands
```

### Dependency Issues

```bash
# Update Gazelle manifest (edit gazelle_python.yaml modules_mapping)
# Then run Gazelle to update BUILD files
bazel run //:gazelle

# For service-specific dependencies not in platform, see
# manage_python_dependency.md in unified-ci-documentation
```

## Resources

- [Bazel Python Rules](https://github.com/bazelbuild/rules_python)
- [Gazelle Python Extension](https://github.com/bazelbuild/bazel-gazelle)
- [uv Documentation](https://github.com/astral-sh/uv)
