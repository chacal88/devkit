Verdict: approved
Commit: fa41bd966c6cd47059bfd0630ca71a75df82c588

## ADR review — item-sessions-other-machines

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — Violated ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 6 and ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13: an order written over an ended run file left it not conducted on the listed machine. · fixed in 1e79d227
- [important] openspec/changes/item-sessions-other-machines/design.md (E-1); docs/adr/item-sessions-other-machines.md decision 9 — No decision record carried the exception to ADR 0054 decision 7 and ADR 0044 decisions 7 and 12 for a remote item's owner lines, delegated gates and train; ADR [item-sessions-other-machines-remote-controls] (`docs/adr/item-sessions-other-machines-remote-controls.md`) decision 5 now does. · fixed in 2e858141
- [nit] plugins/openspec/hooks/roadmap-loop.mjs#itemOrderCmd — The run file `item-order` writes on a listed machine is never ended; the limit is now stated in docs/openspec-flow.md ("Other machines") and design.md D-19. · fixed in 1e79d227
- [nit] docs/openspec-flow.md ("Other machines") — The reasons of a listed machine were attached to unlisted or unnamed machines, against ADR [item-sessions-other-machines] decisions 1 and 5; the two cases are now separate sentences. · fixed in 1e79d227
- [nit] openspec/changes/item-sessions-other-machines/decisions.md (third ADR bullet) — The bullet said the rest of ADR [item-sessions-other-machines-remote-controls] was for the owner to decide after the owner had accepted it; it now says the owner accepted the whole record. · fixed in 23e15449
- [nit] openspec/changes/item-sessions-other-machines/proposal.md (question 6, "Open decisions inherited"); design.md (D-20 "The records", E-3) — These still call question 6 open and ADR [item-sessions-other-machines-lost-reply] (`docs/adr/item-sessions-other-machines-lost-reply.md`) proposed, while the record and approval.md show the owner accepted it; editing them would stale the plan approval, so say it in the pull request body or the retro.
- [nit] docs/adr/item-sessions-other-machines-lost-reply.md (Consequences, the stop typed on the other machine); design.md R-16 — Both name fewer ways a stop typed on the other machine is undone than evidence.md "Known limits"; the behaviour conforms (ADR [item-sessions-other-machines-remote-controls] decision 3, the next order clears the flag, and decision 2 of this record), so carry the wider limits in the pull request body without editing the accepted record.

ADRs reviewed: ADR [item-sessions-other-machines-lost-reply] (`docs/adr/item-sessions-other-machines-lost-reply.md`, new in this round), ADR [item-sessions-other-machines-remote-controls] (`docs/adr/item-sessions-other-machines-remote-controls.md`), ADR [item-sessions-other-machines-remote-proof] (`docs/adr/item-sessions-other-machines-remote-proof.md`), ADR [item-sessions-other-machines] (`docs/adr/item-sessions-other-machines.md`), ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0013 (`docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0063 (`docs/adr/0063-panel-readable-roadmap.md`).

### Conforming (the lines of phase 6)
- Definite refusal or unknown (lost-reply decision 1): only an answer with a probe code is read as not written; the far verbs replace their run file by a rename and nothing that can fail follows the write.
- Unconfirmed order (decision 2): marked before the machine is asked; a refusal puts the earlier order back; a first order found there is confirmed with no write; a redo goes by that machine's load and places; a kept order of a run typed again is written again.
- Stop (decision 3): an unconfirmed order counts as ordered; no end is recorded while one may still be on its way; a stop found after a write is sent again after it.
- Start anyway (decision 4): nothing is kept or sent later after a lost reply.
- Proof (decision 5): `evidence.md` names R-O and R-P as unproven and the roadmap line `item-sessions-other-machines-live-proof` holds them. The pull request body still has to name them, with H-1 to H-5 and R-L to R-N.
- The probe still writes three things only; no answer or gate decision travels by it (remote-controls decisions 1 and 2).
- No accepted record was edited: the only file added or changed under `docs/adr/` in the range is the new record, unnumbered as ADR 0034 decision 3 allows.

No test suite was run.

### Summary
- 7 findings (1 blocking, 1 important, 5 nit) + 0 praise; open: F6, F7; fixed: F1, F2, F3, F4, F5; refuted: none
