Verdict: approved
Commit: 82c069296376256efab72c0fcf43cea13f2e16a4

## ADR review — session-per-change-doc

### Findings
- [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 — Previous finding: the flow page and the pack README row still said a run places changes on the listed machines, against ADR 0044 decision 10 as ADR 0054 decision 9 keeps it (`docs/adr/0044-helper-conductor.md`, `docs/adr/0054-roadmap-run-preopens-sessions.md`); both now say every change opens on the typed machine and the list places none. · fixed in 862a94f6886ca427b35553ee9da26e5fa589f73b
- [nit] docs/openspec-flow.md:337 ("The locks.") — 'an item's session writes none' is absolute, but ADR 0044 decision 6, kept by ADR 0054 decision 9, has the item's session that drives the change write the retro's proposals into `retro.md` (`docs/adr/0054-roadmap-run-preopens-sessions.md`); add 'but the retro's proposals'.
- [nit] docs/openspec-flow.md:261 ("The model of each stage.") — 'no session is switched', item sessions included, matches the `roadmap-conductor` scenario 'No switch', but ADR 0054's Amends line says ADR 0023 decision 4 applies to an item's session again (`docs/adr/0054-roadmap-run-preopens-sessions.md`); pre-existing tension, now listed in the retro notes of `tasks.md` for the owner.
- [nit] README.md:68 — ADR 0021 is listed beside 0044 and 0054 as a record of the roadmap decision without saying ADR 0044 superseded it as a whole (`docs/adr/0044-helper-conductor.md`); drop it or mark it superseded.
- [nit] openspec/changes/session-per-change-doc/approval.md:8 — The plan approval, and now the re-approval, is recorded from the coordinator session's words while `openspec/standing-answers.md` delegates only the retro by name (ADR 0044 decision 6, `docs/adr/0044-helper-conductor.md`); I cannot verify a delegation from the repository, so the owner confirms it before the merge.
- [nit] docs/openspec-flow.md:325 ("The load.") — The new words 'an item not yet ordered is not reached' by start anyway describe the code and break no ADR (ADR 0054 decision 4, `docs/adr/0054-roadmap-run-preopens-sessions.md`), but differ from the `roadmap-conductor` requirement that orders a ready item when the load is below the limit or the owner said to start anyway; the retro note in `tasks.md` names the held line's code gap, so add the spec text to it.

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, decisions 3 to 5, 8 to 10 and the consequences), ADR 0044 (`docs/adr/0044-helper-conductor.md`, decisions 6, 9 and 10), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`, the decision section).

Re-review scope: the previous findings and `3aa8ec812815..HEAD` (the product fix is commit 862a94f6).

### Conformance of what changed

- "Other machines." and the `devkit` skill row state what ADR 0044 decision 10, in the part ADR 0054 decision 9 keeps, and ADR 0054 decision 8 state: no change is placed on a listed machine, a loaded machine holds the item, sessions start only on the typed machine and nothing starts over SSH. The citation of ADR 0020 decision 1 for the claim on `origin` is correct.
- "The load." keeps the readiness of ADR 0054 decision 4 (no order while the load is at or above the limit). The one remaining difference is with a spec, not with a record (F6).
- The fix changes no code, no accepted record and no version or ADR number. Nothing requires a superseder and no open decision is touched.
- No test suite was run, as the round asked; the gate evidence is `openspec/changes/session-per-change-doc/evidence.md`.

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 0 praise; open: F2, F3, F4, F5, F6; fixed: F1; refuted: none
