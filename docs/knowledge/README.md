# OmniRun knowledge base

Canonical, source-backed context for human contributors and AI sessions.
Internal Adobe use only. Initial external research was checked on **2026-12-09**;
the checkout snapshot and repository visibility were checked on **2026-12-10**.
Nothing here grants permission to run a workflow, create a sandbox, or edit a
repository or external system.

## Read by task

- [OmniRun context](omnirun.md): intent, execution patterns, current source snapshot.
- [FaaSt reference](faast.md): lifecycle, networking, credentials, platform limits.
- [GitHub Actions reference](github-actions.md): runner access, dependencies, policy.
- [Source/version register](sources.md): provenance, coverage, refresh checkpoints.
- [Unresolved questions](questions.md): implementation gaps and evidence required.

At session start read this index, [OmniRun context](omnirun.md), and relevant
questions. Consult the platform reference before changing lifecycle, egress,
authentication, isolation, or workflow behavior; check the source register
before relying on external facts. Inspect current code and metadata before
assuming the recorded snapshot still applies.

## Evidence labels

- **Repo-verified**: directly read source/metadata at the recorded revision;
  not proof that a live deployment works.
- **Documented**: a platform guide or operational/policy page states it.
- **Reported**: dated operational discussion; not a service contract or runtime test.
- **Draft**: author-supplied proposal or summary, not a standard.
- **Planned**: design/future capability, not shipped functionality.
- **Unverified**: evidence missing, conflicting, or not tested for this caller.
- **Superseded**: historical statement replaced by identified newer evidence.

Different sources answer different questions. Implementation source establishes
what this checkout does; a current guide describes an API; a policy page sets
requirements; a real trace establishes a particular failure. Do not resolve
technical conflicts by blanket source precedence or by assuming a newer
proposal shipped.

## Update protocol

1. Start read-only: inspect current source/revision and visibility, then fetch
   the latest relevant external source. Compare it with the registered version;
   identify changed claims and affected questions, without modifying files.
2. Propose exact documentation changes, scope, reversibility, and the user's
   option to make them themselves. Obtain explicit approval before writing.
   Approved implementation work includes documentation only when that scope
   was explicitly approved. Approval for this initial KB is not ongoing consent.
3. Edit the canonical topic, source/version entry, and affected question together.
   Record checked date, version/SHA, evidence kind, scope, and uncertainty.
   Remove or mark superseded claims with the replacement evidence; preserve
   unrelated edits and existing entry-point instructions.
4. Separate a new checkout snapshot from live verification. Record a full
   revision, not just a branch. Do not claim a failed issue is solved merely
   because a proposed fix exists or a mock test passes.
5. Review the diff for sensitive/copied material and check relative links,
   anchors, and cross-topic consistency read-only. Report working-tree versus
   committed/pushed delivery honestly. Commit/push/PR need separate approval.

Refresh on relevant source, SDK, workflow, policy, routing, or operational
changes during relevant approved work. If stale material is discovered during
an unapproved task, flag the discrepancy and propose an update; do not silently
write. The user declined periodic checks: **no scheduled checks or automation
exist**.

## Discovery and limits

[AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md), the
[Copilot entry point](../../.github/copilot-instructions.md), and the
[repository README](../../README.md) all lead here. Clients differ in which
instruction files they load; these links do not guarantee every AI tool
automatically reads the KB. When a client does not load them, explicitly direct
it to this index. Facts remain tool-independent and are not duplicated per client.

Never store secrets, personal identities, private namespace examples, raw logs,
full PDFs, or corporate page/Slack transcript copies. Keep distilled knowledge
and internal source permalinks. Recheck visibility before persisting internal
updates; stop if public or if redistribution permission is unclear.
