# OmniRun context

[Index](README.md) | [Questions](questions.md) | [Sources](sources.md)

## Intent, not a production-service claim

OmniRun is an exploratory garage-week effort toward shared, short-lived isolated
execution of agent-generated code and tools from GitHub Actions and other
automated workflows. FaaSt Sandboxes is the existing platform being evaluated.
OmniRun is **not a model provider**, and this POC is not yet a defined production
service, approved general CI/CD offering, or completed validated-PR capability.
This intent comes from the historical project handoff and author-supplied
[draft](sources.md#draft-and-historical-context), not a finalized specification.

Two legitimate patterns should remain distinct: an orchestrator/agent outside
the sandbox invokes shell/file tools inside it; or a complete agent runs inside
the sandbox under an external lifecycle controller. The current optional
Copilot step illustrates the second. Runner VM isolation is not the same as
remote sandbox isolation.

## Four independent connectivity hops

1. Runner installs dependencies through its permitted Artifactory route.
2. Runner reaches the FaaSt API and returned cluster-affine WebSocket/management
   endpoints. Treat returned endpoints as opaque; do not reconstruct them.
3. Sandbox reaches the model, Git, package, or service endpoints required by its
   workload, subject to sandbox policies and service-specific authentication.
4. Controller exports results/artifacts before requesting destruction.

Sandbox egress rules cannot fix runner-to-API DNS/TLS/firewall failures.
`sandbox-adobeioruntime.net` and `*.adobeioruntime.net` are different DNS suffixes;
an allowlist entry for the latter does not establish access to the former.
`Sandbox.create()` can fail during initial REST or subsequent connection/setup:
identify the actual exception and phase before declaring a pre-creation failure.

## Repo-verified snapshot

Checked **2026-12-10**, full revision
`9fd566093d0940c1090456df33b8d5f34c880e06`.
Repository metadata reports **INTERNAL**. This is a source snapshot, not a live
run result. See [the snapshot provenance](sources.md#repository-snapshot).

- [package.json](../../package.json) pins JS SDK `0.1.0-alpha.12`, requires
  Node >=22.21.0, and exposes `npm start` and `npm test`. JavaScript is the
  implemented POC choice, not a mandate for every future component.
- [sandbox.js](../../sandbox.js) validates configuration, creates one sandbox,
  writes/reads a file across two fresh executions, and requests deletion in
  `finally`. Base idle/lifetime limits are 60/300 seconds; optional Copilot
  increases them to 180/600. Execution/cleanup failures are surfaced together.
  Creation failures have redacted name/code/status/message diagnostics; a
  partially allocated sandbox may remain until expiry if no handle is returned.
- Optional Copilot still installs locally inside `/workspace`, uses the
  installed binary, sends its token on stdin, and exports it into the consuming
  process. Its allowlist includes `api.githubcopilot.com`, not the documented
  Adobe-seat host `api.business.githubcopilot.com`. The guide says Copilot is
  preinstalled. These are **unresolved implementation discrepancies**, not fixes
  made by this documentation task.
- [sandbox.test.js](../../sandbox.test.js) uses fakes for lifecycle, failure,
  cleanup, configuration, and diagnostic tests. Mock coverage does not establish
  real connectivity, model authentication, policy enforcement, or termination.
- [sandbox workflow](../../.github/workflows/sandbox.yml) is manual
  `workflow_dispatch`, uses `gh-hosted`/Node 22.21, read-only `contents`, a
  ten-minute job limit, and non-cancelling concurrency. It copies
  [.npmrc-ci](../../.npmrc-ci), installs with `NPM_TOKEN` sourced from the
  `FACS_ARTIFACTORY_TOKEN` secret, then tests and runs the live POC. A temporary
  non-fatal DNS/curl probe does not gate later steps.
- The workflow uses public `actions/checkout@v4` and `actions/setup-node@v4`;
  [Adobe guidance](github-actions.md#workflow-policy) requires approved mirrors
  and full-SHA pins. Record the mismatch; do not infer an exception.
- The npm config uses the Artifactory `api/npm/npmjs/` endpoint with token auth;
  [Actions guidance](github-actions.md#dependencies) describes `npmjs-remote/`
  and a different documented credential scheme. Actual virtual-repository
  mapping, secret availability, and package access remain unverified.
- The original Bazel/Python FastAPI scaffold remains alongside the Node POC:
  [app/main.py](../../app/main.py), [health routes](../../app/routes/health.py),
  [build definition](../../BUILD.bazel), and
  [Unified CI config](../../.unifiedci.yaml). No sandbox API service or provider
  adapter is implemented there.

Local history includes merges of Artifactory (#3), diagnostics (#4), and the
Runtime probe (#5); therefore the older "PR3 open" handoff is **superseded**.
No remote PR-state or workflow-result query was needed for this snapshot.
Do not carry forward "no Actions sandbox ever created" from the old handoff as
a current fact: live Actions results were not checked in this task.

## Operational caution

The existing [README](../../README.md) contains diagnostic suggestions, not a
confirmed RCA. A timeout after DNS resolution alone does not prove an allowlist
block; routing, service availability, and other failures need evidence. A curl
response from `/` establishes that probe's reachability, not authenticated
sandbox creation, WebSocket access, or workload success. See
[failure evidence requirements](questions.md#runtime-and-connectivity).
