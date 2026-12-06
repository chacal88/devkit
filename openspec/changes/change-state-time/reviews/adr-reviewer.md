Verdict: rejected
Commit: 277fece775f43fedf9622510409ba65da7656448

## ADR review — change-state-time

### Findings
- [important] openspec/changes/change-state-time/decisions.md:4; plugins/openspec/hooks/change-loop.mjs (changeState/stateEntryOf, new `since` key) — ADR 0042 decision 1 says what the state command prints is not changed, and ADR 0017 records each extension of the state as a dated note; the change adds a key to `state --json` and the board's rows and states 'no record needed' without a note on either ADR or a reconciling line.
- [nit] openspec/changes/change-state-time/decisions.md:4 — The decisions file could name that the run file's declared record gains `at` (a fact, not stored state) so ADR 0017 decision 1 is cited for both the derived field and the new stored time.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`). Other ADRs were skimmed by title and not in scope.

### Notes
- Decision 1 of ADR 0017 (derived in one place, stored nowhere) is respected: `since` is computed in `changeState` from run-file records, no clock is read there, and `declared.at` is a recorded fact like the other run-file times.
- ADR 0042 decisions 1 and 2 (panels read the state command and the JSON board; one classifier) are respected: the board and the panels take `since` from the one state entry. Its review trigger (a time no command gives) is avoided because the state command gives the time.
- The tension is only in the wording of ADR 0042 decision 1, 'What the state command prints is not changed': the text output is unchanged, the JSON entry gains an additive nullable key. Not a violation in intent, hence important and not blocking; the fix is a one-line note on ADR 0042 or in `decisions.md` that reconciles the two, owner's call whether to amend.
- No open-decisions log exists in the project. No REQUIRES SUPERSEDER.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
