# Unresolved questions

[Index](README.md) | [Current snapshot](omnirun.md) | [Source register](sources.md)

These are evidence requests, not confirmed production defects or permission
to mutate systems. Initial status checked 2026-12-10 against local source;
external evidence last checked 2026-12-09. Resolve only with identified evidence
and approved documentation edits.

## Runtime and connectivity

- **Current Actions outcome:** no current live run was inspected. Read the
  relevant run/revision and sanitized phase/error details to establish whether
  runner install, REST, WS/setup, exec, and deletion worked. Do not persist raw
  logs or secret-bearing diagnostics.
- **Creation failure RCA:** obtain exact exception/cause, phase, host, and
  bounded DNS/connect/TLS evidence. A root-URL probe or timeout alone is not
  enough. The draft's unrelated PR46 TLS discussion is not OmniRun PR3 evidence.
- **Artifactory mapping/auth/package access:** confirm `npmjs/` versus documented
  `npmjs-remote/`, approved credential format, org/repo secret exposure, and SDK
  availability. Check metadata, not secret values. PR3's merge is source progress,
  not proof that installation works.
- **Copilot implementation:** guide and POC disagree on Adobe-seat host,
  preinstalled CLI use, and unattended flags. Inspect the pinned/default image
  and SDK/CLI compatibility before an approved code change; no code was changed
  here. Fine-grained/OAuth eligibility and CI-policy alignment also need evidence.
- **Returned endpoints:** verify runner access to actual cluster-affine WS and
  management routes, not just the apex. Never rebuild returned URLs.
- **Reconnect/long jobs/artifacts:** inspect version-specific SDK behavior and
  an authorized interruption/reconnect sample; specify idle polling, durable
  log/artifact export, detached completion, cancellation, and cleanup outcomes.

## Policy and operating model

- **Actions approval:** obtain workflow classification/exception if needed,
  action-mirror/SHA-pin compliance, event/fork threat model, and rules for future
  agent-created PRs. No exemption follows from an exploratory POC.
- **Identity/broker:** reconcile Copilot licensed-user tokens with generic/OIDC
  CI expectations. No keyless Copilot/service-identity mode was documented.
  Decide narrowly scoped per-run broker credentials; stdin is not secret isolation.
- **Isolation boundary:** verify Kata-specific enforcement, corporate SER
  rollout, baseline control-port scope, and behavior under selected policies.
  Do not promise zero network or gVisor guarantees for all types.
- **Service guarantees:** obtain actual current SLA/quota/latency/billing/support
  contract, region maintenance/residency behavior, and audit sink/retention.
  Reported targets and shared capacity are not entitlements.
- **Preview safety:** confirm implemented size/protocol constraints and add
  application authentication if needed. URL secrecy alone is capability access.
- **Product choice:** define the required execution pattern and compare current
  FaaSt versus Enterprise Sandboxes capabilities using fresh primary evidence;
  do not assume planned templates/pause/resume or decoy substitution are shipped.

## Source conflicts and coverage gaps

- Current guide lifetime cap versus old Slack cap: retain guide value with
  version scope; do not claim all deployed regions were measured.
- TRD reconnect/security/preview proposals versus guides/reports: inspect exact
  SDK/runtime and implemented features; do not select whichever is convenient.
- Broad December stage-connectivity discussion versus October service matrix:
  seek an updated matrix and exact cluster distinction.
- Actions parent egress/IP/beta text versus network v107: refresh operational
  source before changing source-IP or routing configuration.
- Security tracker TODO/inline-script wording versus operational examples:
  obtain rule scope and enforcement status rather than asserting both agree.
- Old WS1006/clone stalls lack a confirmed universal RCA; later resolved NAT,
  hostname, and proxy reports must not be presented as still open or as fixes
  for every stall.
- Draft example repositories were not freshly inspected. Bounded searches and
  returned Slack history do not prove absence/completeness across all systems.
