Verdict: approved
Commit: d9019d3212f6147ca0426fcb190c0899a3b7b3cd

## ADR review — item-sessions-other-machines

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — Violated ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 6 and ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13: an order written over an ended run file left it not conducted on the listed machine. · fixed in 1e79d227
- [important] openspec/changes/item-sessions-other-machines/design.md (E-1); docs/adr/item-sessions-other-machines.md decision 9 — No decision record carried the exception to ADR 0054 decision 7 and ADR 0044 decisions 7 and 12 for a remote item's owner lines, delegated gates and train; ADR [item-sessions-other-machines-remote-controls] (`docs/adr/item-sessions-other-machines-remote-controls.md`) decision 5 now does, accepted by the owner. · fixed in 2e858141
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — The run file `item-order` writes on a listed machine is never ended; the limit is now stated in docs/openspec-flow.md ("Other machines") and design.md D-19. · fixed in 1e79d227
- [nit] docs/openspec-flow.md ("Other machines") — The reasons `machine-silent`, `pack-missing` and `pack-version` were attached to unlisted or unnamed machines, against ADR [item-sessions-other-machines] decisions 1 and 5; the two cases are now separate sentences. · fixed in 1e79d227
- [nit] openspec/changes/item-sessions-other-machines/decisions.md (third ADR bullet) — The bullet still ends "the rest is for the owner to decide", but ADR [item-sessions-other-machines-remote-controls] (`docs/adr/item-sessions-other-machines-remote-controls.md`) reads accepted as a whole by the owner on 2026-12-29; fix: have adr-author say so.

ADRs reviewed: ADR [item-sessions-other-machines] (`docs/adr/item-sessions-other-machines.md`), ADR [item-sessions-other-machines-remote-proof] (`docs/adr/item-sessions-other-machines-remote-proof.md`), ADR [item-sessions-other-machines-remote-controls] (`docs/adr/item-sessions-other-machines-remote-controls.md`), ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0013 (`docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0063 (`docs/adr/0063-panel-readable-roadmap.md`, brought by the merge of main).

### Conforming
- The probe writes three things only: an order, the stop flag and the start anyway permission. No answer, gate decision or train dispatch travels by it (remote-controls decisions 1 and 2).
- Stop: it reaches the listed machines with an ordered item that is not over; the end is recorded only with no live claim here or there and no busy train claim; an unreached machine is named and the flag sent again; the next order clears it (decision 3).
- Start anyway: it names only the items that machine's load holds, within its places; it lifts the load hold only; nothing is kept for a machine not reached (decision 4).
- A machine is reached only by the current `machines` setting (ADR [item-sessions-other-machines] decision 1).
- The two new writes ship under the accepted proof exception: `evidence.md` says so and the live-proof roadmap line holds R-L to R-N (decision 6). The pull request body still has to say it.
- The merge of main: ADR 0063 decision 5 (a claim by another machine wins over a worktree here) is compatible with the board rows of a remote item (design D-18).
- Release at merge (ADR 0034): a release note, no version or ADR number written by the change.

No test suite was run.

### Summary
- 5 findings (1 blocking, 1 important, 3 nit) + 0 praise; open: F5; fixed: F1, F2, F3, F4; refuted: none
