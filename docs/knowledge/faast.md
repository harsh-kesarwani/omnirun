# FaaSt Sandboxes reference

[Index](README.md) | [Actions](github-actions.md) | [Questions](questions.md)

Unless labeled otherwise, claims below are **documented** at FaaSt SHA
`17f05fdfbcf0214c5252d2a85ac518aff8de97e9`, checked 2026-12-09.
The [source register](sources.md#faast-primary-documentation) records coverage.
Guide statements are not a live test of this repository's pinned SDK/caller.

## Platform, authentication, and placement

The [overview](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/index.md)
describes a production-ready **internal** platform. Pre-1.0/alpha refers to
public SDK API stability, not proof that the platform is a staging service.
JS uses `@adobe/aio-lib-sandbox`, Python uses `aio-lib-sandbox`, and CLI uses
`aio runtime sandbox`.

The [getting-started guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/getting-started.md)
uses namespace/API-key credentials from one-time interactive
`npx aio-internal-login`. Dev/stage/prod namespace suffixes are logical tenant
environments on the production platform, not stage clusters. Team namespace
provisioning through a RUNNER ticket is [reported](sources.md#operational-reports).
Generic/service identities are not currently established by the collected
evidence; future enterprise capabilities are not guarantees for FaaSt.
Keep fleet-wide namespace credentials on the trusted orchestrator side.

The [configuration guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/configuration.md)
lists regions `va6`, `irl1`, `jpn3`, `aus3`. Omit region with the latency-routed
apex `https://sandbox-adobeioruntime.net`, or pair a pinned region with its
matching regional host (e.g. `va6` and `https://va6.sandbox-adobeioruntime.net`).
Mismatches return HTTP 400. Maintenance may disable regional creates and latency
routing may move. Residency pinning trades availability; no cross-region
failover guarantee is established.

## Lifecycle and execution

[Configuration](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/configuration.md)
and the [JS SDK guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/js-sdk.md):

- Create waits for readiness, approximately a 30-second ready timeout. Guide
  idle timeout defaults to 900 seconds, maximum 10800; maximum lifetime defaults
  to 3600 seconds, maximum 18000. Older reports of a three-hour lifetime cap are
  superseded by this guide, not measurements of every deployment.
- Only `MEDIUM` is deployed: 2 CPU/4 GiB. Other sizes are reserved/design options.
  `cpu:default` is gVisor; `cpu:default:kata` is VM isolation with privileged
  Docker-in-Docker and an automatically started daemon. Kata supports workloads
  validating existing images/compose; it is not merely a package convenience.
- Root is read-only; `/workspace` is ephemeral writable storage (10 GiB).
  HOME/TMPDIR/caches belong there. Do not rely on writable `/tmp` or global
  installs; use local npm installs or Python venv/uv.
- Every exec starts a fresh shell: chain dependent `cd` and commands. One
  foreground and five detached executions are supported. Foreground timeout is
  milliseconds and is a client timer sending a kill, not a service lifetime.
  Detached execution returns a handle with no SDK timeout; wait separately.
- Command output does not reset idle time. Poll status within the idle interval
  for long work, persist logs deliberately, and export artifacts before destroy.
  Output is ephemeral; do not rely on output replay.
- Successful deletion acknowledgement is not verified physical termination.
  Local process death or create/setup failure can prevent explicit cleanup;
  short lifetimes are fallback limits, not proof of immediate reclamation.

Restart-safe reattachment is **unverified/version-specific**:
[technical design](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/trd/technical-design.md)
describes sessions and `Sandbox.get` reconnect, while operational reports
describe status-only JS lookup and reconnect limitations. Inspect the installed
SDK and a real interruption/reconnect before promising resumability.

Templates/custom-image creation, pause/resume, security profiles, and mutable
policy are **planned**, not current configuration options. Do not turn TRD
proposal fields into runnable API examples.

## Networking and corporate services

The [policy guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/policies.md)
describes fixed-at-create policies, up to 50 host/port/protocol egress rules,
public default-deny, and wildcards matching **one DNS label**. Exact multi-label
hosts matter. Baseline exceptions include DNS, authenticated internal control
TCP 4222, and regional S3 networking for preview offload; S3 reachability is not
S3 authorization. Cloud metadata stays blocked even under allow-all.
The broadly allowed control-port destination scope is an open enforcement question.

L7 method/path rules on 443 introduce TLS inspection; clients with embedded CA
stores may need compatibility work. Allow-all is development-only and must not
be combined with untrusted code/credentials. Private/reserved IP/CIDR rules are
rejected; use corporate hostnames. Ethos firewall routing and nonstandard ports
remain separate constraints.

The [corporate-connectivity guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/corp-connectivity.md)
lists selected OneNet SER services, not arbitrary corporate access:
Jira (`jira.corp.adobe.com`), Git Corp (`git.corp.adobe.com`,
`github-corp.adobe.net`), and corporate Artifactory need their own authentication.
Production wiki, Splunk, and Jenkins are unavailable in this matrix; stage wiki
is documented for stage **clusters** only, not a `-stage` tenant suffix.
Corporate declarations' enforcement is **rolling out**: omission is not yet a
dependable isolation boundary because cluster SER independently permits access.
Do not interpret a later broad stage-endpoint discussion as an updated matrix.

GHEC public routes need explicit `github.com`, `api.github.com`,
`codeload.github.com` allowlisting, authentication, and enterprise source-IP
requirements. Shared NAT trusted tagging is
[reported as handled by the cluster chart in December](https://adobe.slack.com/archives/C0B6PEJTL57/p1796347475750879);
this is not evidence that this caller's clone works. Runner networking is
different; see [Actions](github-actions.md#runner-networking).

## Secrets and Copilot

[Configuration](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/configuration.md)
supports create-time `envs`, visible to all processes for the whole lifetime;
no per-exec env API is documented. Stdin avoids command-line embedding but the
consuming process still receives the secret. It is **not** proxy substitution.
Prefer a trusted external broker and narrow per-run, short-lived credentials;
align TTL and cleanup with workload lifetime. Do not inject long-lived raw
Runtime/IMS/fleet credentials into agent-controlled code.

The [Copilot guide](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/copilot-cli.md)
says Copilot CLI is **preinstalled**. It documents OAuth `gho` or fine-grained
tokens with Copilot Requests permission from a licensed seat holder, not classic
`ghp` tokens or a keyless/service-account mode. Exact HTTPS hosts include
`api.github.com` and `api.business.githubcopilot.com`; `*.githubcopilot.com` does
not cover a two-label prefix.
The documented noninteractive pattern is `-p`, `-s`, `--no-ask-user`, and stdin
closed when not used for token delivery. Grant tools minimally and destroy in
finally. Do not add a redundant install solely because the current POC does.

Collected policy guidance favors Copilot for coding/productivity; Claude Code
was retired in September, with Bedrock product-integration migration guidance
and exception requirements. Runtime model-agnosticism does not waive policy.
See [policy alignment questions](questions.md#policy-and-operating-model).
Enterprise Sandboxes at `sandbox.corp.adobe.com` is a **different product**:
E2B APIs, decoy/placeholder secret substitution, and portal policies discussed
there are not established FaaSt features.

## Architecture, previews, and observability

[Technical design](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/trd/technical-design.md)
describes REST invoker/NATS JetStream lifecycle, PodManager/controller warm pools,
Redis active state with AES256GCM-encrypted envs at rest, and
WS -> invoker -> NATS Core -> execd execution. Control authentication uses
namespace Basic versus sandbox token; signed hostname routing is **not auth**.
At-rest encryption does not hide secrets from running sandbox processes.
The older [security design](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/trd/security.md)
must not universalize gVisor-only hardening to Kata; verify runtime-specific
enforcement. Hubble/Envoy audit descriptions are intent, not verified command
auditing, retention, or customer-accessible sinks.

[Preview design](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes/trd/preview-urls.md)
mixes proposals with implemented notes: preview URLs are unauthenticated
bearer/capability access unless the application adds auth. Keep URLs secret.
HTTP only is described, not WS/SSE/HTTP2; shipped notes say 4 MiB versus larger
100/500 MiB design limits. Historical CSP/frame reports are not a current broad
guarantee. Do not extrapolate old file-transport limits to this SDK without testing.

Operational SLA, quota, latency, and response-time discussions are dated
[reports](sources.md#operational-reports), not contracts: 99.5% was an SLA target,
reported warm/cold timings were not commitments, and planned tenant quotas were
not enforced in the collected November update. Shared regional capacity is not
a tenant entitlement. Retry/backoff and regional maintenance need design work;
see [open questions](questions.md).
