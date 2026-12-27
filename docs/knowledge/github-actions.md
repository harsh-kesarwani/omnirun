# GitHub Actions reference

[Index](README.md) | [FaaSt](faast.md) | [Sources](sources.md#github-actions-wiki)

**Documented**, external pages checked 2026-12-09. Operational network/runtime
pages and the security requirements tracker have different scopes; many tracker
items are TODO/under review, not proof of deployed enforcement.

## Runner networking

[Runtime/software](https://wiki.corp.adobe.com/spaces/git/pages/4016166152)
and [runner guidance](https://wiki.corp.adobe.com/spaces/git/pages/3636298037)
prefer Adobe `gh-hosted`: an ephemeral clean VM per job, Azure VNET WestUS2.
The documented default is Ubuntu 24, 2 CPU/8 GB/75 GB; other Linux/Windows/ARM
labels exist, not managed macOS. Older `ubuntu-latest`/`gh-vnet` label migration
and November 10 cancellation guidance is historical, not a label to adopt now.
Self-hosted/BYOR requires an approved exception for justified corporate,
special-hardware, or macOS needs; sandbox-side corporate access alone does not
automatically justify it.

[Network/connectivity v107](https://wiki.corp.adobe.com/spaces/git/pages/4003752132)
describes default-deny outbound external FQDN access on 443, no new wildcard
allowlists, and a separate MCT private route. Documented reachable hosts include
`artifactory-uw2.adobeitc.com`, `vault-amer.adobe.net`, and
`github-corp.adobe.net`, not arbitrary `*.corp.adobe.com`, corporate Artifactory,
or internal Jenkins. FaaSt SER is a separate network with a different matrix.
The page's current static egress value conflicts with the older parent page;
re-fetch the operational page before source-IP configuration, rather than
hard-coding a parent-page value.

For new network access, gather exact FQDN, port, service category, reason, and
Security/TSPM approval, then an SCM request. No approved Actions-to-FaaSt
reference workflow was found in the reviewed wiki tree; that bounded absence
does not prove nobody has built one. The exact API and returned endpoints need
caller-specific reachability evidence. A DNS/connect/TLS probe is diagnostic,
not a confirmed allowlist RCA.

## Dependencies

Public npm/PyPI/NuGet are blocked on these runners. Use Adobe **cloud**
Artifactory mirrors; missing packages go to the Artifactory team, not a
public-registry bypass.
[Network guidance](https://wiki.corp.adobe.com/spaces/git/pages/4003752132)
documents npm
`https://artifactory-uw2.adobeitc.com/artifactory/api/npm/npmjs-remote/`
with base64 user:token auth. Other documented mirrors include
`pypi-remote/simple`, `central-maven-remote`, and `nuget-gallery-remote`.
Confirm the actual approved secret scheme and repository access without
exposing secret values.

The current [.npmrc-ci](../../.npmrc-ci) instead uses `npmjs/` with `_authToken`,
and the workflow maps `FACS_ARTIFACTORY_TOKEN` to `NPM_TOKEN`. This is
repo-verified implementation, **not confirmation** that its virtual-repository
mapping, credentials, or SDK package availability satisfy the guidance.
An old public npm `ECONNRESET` report motivates the change but does not prove
the current mirror install succeeds. Runner npm configuration does not configure
an npm install inside the remote sandbox.

## Workflow policy

[Third-party actions](https://wiki.corp.adobe.com/spaces/git/pages/3928560693)
and [Adobe-Actions organization](https://wiki.corp.adobe.com/spaces/git/pages/4035402874)
require approved Adobe-Actions mirrors, including Adobe-owned actions, pinned
to full SHAs. Mirror scanning uses CodeQL/Kodiak with documented 12-hour sync;
access is via IAM Adobe-Actions-Org-Members. Neither tag pins nor a successful
workflow run proves compliance.

[Actions not approved as standalone CI/CD](https://wiki.corp.adobe.com/spaces/git/pages/3864802678)
distinguishes CI-only testing/linting from standalone CI/CD, which requires
Security/VP exception; Unified CI is standard with EthosFlex fallback.
Do not classify a broader OmniRun agent/validated-PR workflow as approved by
inference.

The [security requirements v120 tracker](https://wiki.corp.adobe.com/spaces/git/pages/3499229694)
calls for least job/GITHUB_TOKEN permissions, short-lived/OIDC credentials,
Vault/Actions secrets, and withholding write/secrets from fork runs. Personal
tokens are discouraged with generic identity expectations; the FaaSt Copilot
guide's seat-holder token creates an unresolved alignment issue, not documented
permission for CI use.

Treat event text as untrusted: use env/with rather than direct interpolation
into shell source. The tracker disallows `pull_request_target`/`workflow_run`
and calls for workflow review/CODEOWNERS; future agent-created/approved PRs need
allowlisting/audit controls. These are recorded requirements, not a claim that
every rule is actively enforced. Inline-script SHOULD/MUST language conflicts
with operational examples; resolve the actual scope before redesigning a
workflow. Do not use historical GitHub quota numbers as current product limits.

[Cost-center guidance](https://wiki.corp.adobe.com/spaces/git/pages/3613364215)
describes Azure subscription/budget alerts and a documented discount, not a
verified per-minute OmniRun cost model. No approved production operating model,
current FaaSt billing quote, or service contract was established here.
