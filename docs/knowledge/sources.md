# Source/version register

[Index](README.md) | [Questions](questions.md)

Record versions and checked dates independently. External research below was
performed **2026-12-09** by the coordinating session, then distilled here;
this task did not rerun all external research or live workloads. Repository
inspection and a narrow FaaSt directory-name check were performed 2026-12-10.
Evidence labels and the approval-required refresh protocol are in the
[index](README.md#update-protocol).

## Repository snapshot

- Source: [OmniRun repository](https://github.com/Adobe-Administration-Identity/garage-week-omnirun)
  at [full revision](https://github.com/Adobe-Administration-Identity/garage-week-omnirun/commit/9fd566093d0940c1090456df33b8d5f34c880e06).
  Checked 2026-12-10; **repo-verified** local tracked source, clean starting tree,
  local merge history, and remote metadata visibility INTERNAL.
- Coverage: root README, package/config, Node lifecycle/tests, workflow, FastAPI
  entry point, tracked inventory. No installs, repository-code execution, builds,
  live sandbox/workflow calls, or current remote PR/run verification.
- Refresh: read current status/revision and affected source; update
  [snapshot](omnirun.md#repo-verified-snapshot) and questions with approval.
  Historical open-PR/no-live-success claims must not become current assertions.

## FaaSt primary documentation

- Source root:
  [immutable sandbox docs](https://git.corp.adobe.com/bladerunner/FaaSt/tree/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/docs/sandboxes).
  Revision `17f05fdfbcf0214c5252d2a85ac518aff8de97e9`, commit date 2026-11-25;
  checked 2026-12-09. **Documented**, plus mixed **planned** TRD material.
- Coverage: all 13 Markdown pages read: `index.md`, `getting-started.md`,
  `configuration.md`, `policies.md`, `corp-connectivity.md`, `js-sdk.md`,
  `python-sdk.md`, `copilot-cli.md`, `troubleshooting.md`, retired
  `claude-code.md`, `trd/technical-design.md`, `trd/security.md`,
  `trd/preview-urls.md`. The retired Claude page is not current navigation.
- Navigation source:
  [mkdocs.yaml](https://git.corp.adobe.com/bladerunner/FaaSt/blob/17f05fdfbcf0214c5252d2a85ac518aff8de97e9/mkdocs.yaml).
  [DevHome portal](https://devhome.corp.adobe.com/docs/default/component/faast/)
  served only a shell to the research tools, not readable source content.
- Scope: guide/API statements, not a deployed enforcement test or proof of
  compatibility with pinned JS SDK `0.1.0-alpha.12`. Topic claims link directly
  to immutable files; future anchor links must be verified rather than guessed.
- Refresh: inspect current main SHA and diff only relevant pages/navigation;
  record exact replacement SHA/date and SDK scope. Verify runtime samples for
  reconnect, policy enforcement, Kata hardening, and preview implementation.
- Conflicts: guide versus older lifetime cap; TRD reconnect versus JS report;
  gVisor-only design versus current Kata guide; preview proposal versus shipped
  notes. See [questions](questions.md#source-conflicts-and-coverage-gaps).

## Operational reports

[FaaSt channel](https://adobe.slack.com/archives/C0B6PEJTL57),
checked 2026-12-09; **reported** discussions, not normative contracts.
Returned accessible history contained 70 messages and 39 threads with 320 replies,
roots May 28-Dec 4 and replies through Dec 7; pagination reported no more items.
This describes returned coverage, not all retained/deleted or inaccessible content.
No transcript or personal identities are persisted.

Topic permalinks and scope:

- [NAT/SER, Dec 4-7](https://adobe.slack.com/archives/C0B6PEJTL57/p1796347475750879):
  trusted shared-NAT chart handling; no caller-specific clone success.
- [Production commitments, Nov 9-10](https://adobe.slack.com/archives/C0B6PEJTL57/p1794236982938849):
  99.5% SLA **target**, warm/cold latency observations, retry/backoff, internal
  response targets (not resolution commitments/automatic notifications).
  Reported hostname routing fixes Oct 20/27 are not open defects.
- [Quotas/identity/shared egress](https://adobe.slack.com/archives/C0B6PEJTL57/p1791290003815959):
  planned 10 concurrent/100 creates per minute, historically shared regional
  capacity, not tenant entitlement; November update reported no planned enforcement.
- [WS1006/clone stalls](https://adobe.slack.com/archives/C0B6PEJTL57/p1790182807921359):
  unresolved/version-specific failures, not a confirmed common root cause.
- [Cross-replica/monitoring](https://adobe.slack.com/archives/C0B6PEJTL57/p1788323439753709):
  reconnect/monitoring limitations; verify SDK version, do not promise restart safety.
- [Old file transport](https://adobe.slack.com/archives/C0B6PEJTL57/p1782113581128889):
  historical 1 MiB with planned increases; not a current measured cap.
- [Kata existing-image workflow](https://adobe.slack.com/archives/C0B6PEJTL57/p1792519828898839):
  workload image/compose validation support.
- [Policy/SER](https://adobe.slack.com/archives/C0B6PEJTL57/p1791991770645819):
  corporate service matrix and enforcement rollout context.
- [Enterprise decoy secrets](https://adobe.slack.com/archives/C0B6PEJTL57/p1795025117660279):
  separate Enterprise Sandboxes product, not FaaSt substitution.
- [Team namespace](https://adobe.slack.com/archives/C0B6PEJTL57/p1795502990262499):
  provisioning reported; no generic/service identity guarantee.
- [Proxy port issue](https://adobe.slack.com/archives/C0B6PEJTL57/p1790055878917089):
  Ethos port 44445 blockage followed by a November exception/resolution;
  earlier "blocked" conclusion is superseded, not universal access approval.
- [Hostname underscore issue](https://adobe.slack.com/archives/C0B6PEJTL57/p1781614446047669):
  reported fixed in June; do not carry it as an open current issue.

Refresh: read new relevant threads plus the **full** selected thread when a
report changes; record dates and exact permalink. Use newer resolutions to
supersede older hypotheses, but verify current primary/runtime evidence before
operational action. Never export raw posts, names, namespaces, or credentials.

## GitHub Actions wiki

All listed pages checked 2026-12-09; **documented** wiki content, not current
deployment verification. Version numbers below are recorded research versions;
URLs resolve live pages, so re-fetch before relying on an updated claim.

Coverage: [parent v42](https://wiki.corp.adobe.com/spaces/git/pages/3502416348)
and all 14 descendants returned by recursive ancestor query, plus linked
cost-center page. No approved GHA-creates-FaaSt workflow was found in that tree;
absence is bounded to this research.

- [Self-hosted exception](https://wiki.corp.adobe.com/spaces/git/pages/4054848596),
  v8, last edit Dec 7: exception criteria.
- [gh-hosted network/connectivity](https://wiki.corp.adobe.com/spaces/git/pages/4003752132),
  v107, last edit Dec 2: normative operational network, mirrors, request route.
- [Setting up self-hosted](https://wiki.corp.adobe.com/spaces/git/pages/4062965646),
  v5: exception setup, not default runner selection.
- [Runtime/software](https://wiki.corp.adobe.com/spaces/git/pages/4016166152),
  v18: runner labels, images, resources.
- [Adobe-Actions organization](https://wiki.corp.adobe.com/spaces/git/pages/4035402874),
  v2: mirror organization/access.
- [gh-vnet migration](https://wiki.corp.adobe.com/spaces/git/pages/4003752065),
  v32: historical label migration/deadline.
- [Runners](https://wiki.corp.adobe.com/spaces/git/pages/3636298037),
  v24: runner model and selection.
- [Security requirements](https://wiki.corp.adobe.com/spaces/git/pages/3499229694),
  v120: **Status Review tracker**, many TODOs; not proof of live enforcement.
- [Deprecated allowlist](https://wiki.corp.adobe.com/spaces/git/pages/3643824745),
  v33: historical reference, not current request authority.
- [Third-party actions](https://wiki.corp.adobe.com/spaces/git/pages/3928560693),
  v12: approved mirroring, scanning, SHA pinning.
- [Onboarding](https://wiki.corp.adobe.com/spaces/git/pages/3749848026),
  v13: adoption process.
- [Actions not approved CI/CD](https://wiki.corp.adobe.com/spaces/git/pages/3864802678),
  v7: CI-only versus standalone CI/CD and exception scope.
- [RACI](https://wiki.corp.adobe.com/spaces/git/pages/3611578319),
  v10: responsibility allocation.
- [Responsibility](https://wiki.corp.adobe.com/spaces/git/pages/3531869413),
  v1: ownership context.
- [Cost center](https://wiki.corp.adobe.com/spaces/git/pages/3613364215),
  v29: subscription/budget guidance, not per-minute rate evidence.

Conflicts: parent beta/egress text older than network v107; inline-script
SHOULD/MUST tracker language versus operational examples; personal/generic
credential expectations versus Copilot seat-holder auth; historical GitHub
limits versus current product behavior. Do not silently resolve these.

Refresh: fetch latest affected page/version and relevant parent/linked policy;
compare exact sections, record scope and changed version, then seek edit
approval. Before any future wiki edit, fetch latest content immediately and
prefer surgical operations; this repository KB does not authorize wiki writes.

## Draft and historical context

- Author-supplied six-page FaaSt Sandboxes/GitHub Actions summary, dated
  **2026-12-02**, fully read by the coordinator 2026-12-09: **draft**, not a
  standard. Attachment itself is deliberately not persisted.
  Its unrelated PR46 TLS discussion lacks exact traceback/diff: working
  diagnosis only, not confirmed RCA for OmniRun.
- Draft example repositories (adobe-chat-harness, llm-apps-action-planner,
  io-runtime-construct, OneAdobe/cloud-agent) illustrate patterns but were not
  freshly inspected. The networkless bwrap security-maintenance example is
  not FaaSt. Prior bounded code search is not proof of global absence.
- Historical OmniRun session handoff, as of 2026-12-09: **historical context**
  for exploratory intent and earlier npm failure/open items. It is not
  authoritative current metadata. Initial KB authoring used a dedicated
  worktree; that is historical, not the current storage location. This KB was
  restored into the existing `/Users/hkesarwa/Adobe/garage-week-omnirun`
  checkout on 2026-12-10 without fresh platform validation. Its PR3-open claim
  is superseded by the recorded local merge history.

Refresh: obtain current design decisions/source evidence, not another copy of
the draft. Keep hypotheses labeled until verified; replace stale project-state
claims with a separately dated full-revision snapshot.
