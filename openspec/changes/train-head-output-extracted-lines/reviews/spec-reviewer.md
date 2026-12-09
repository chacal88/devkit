Verdict: rejected
Commit: 522dc797ed4e7f899dfe574f3ba558d765bdfdae

## Spec review — train-head-output-extracted-lines

### Findings
- [nit] plugins/openspec/skills/ship-change/SKILL.md:102 — Round-1 nit (fix-train-head hand-off pointed at a file with no error detail) · fixed in 5d248183
- [important] plugins/openspec/hooks/train-head.mjs KEPT_LINE vs specs/delivery-train/spec.md requirement 'The step's output file holds the run's summary lines and its result' — Round 2 changed KEPT_LINE to a word-boundary match (passport, selectedX, FAILED, LEFTOVER no longer kept) but the spec and requirements.md say lines that 'start' with selected/pass/suite:/FAIL/LEFT; the narrowing is resolved silently in code and design D-1, not in the spec delta. Extend the spec (requirement text and a scenario) or revert.
- [nit] specs/delivery-train/spec.md; change-loop.mjs fix-train-head record text — The fix-train-head sentence rewording (three copies and two test pins) is documented in proposal/design only, not a spec requirement; acceptable as a docs consequence of the requirement, noted for traceability.

In-scope specs: openspec/changes/train-head-output-extracted-lines/specs/delivery-train/spec.md (ADDED requirement), openspec/specs/delivery-train/spec.md (baseline, no conflict), requirements.md AC-1..AC-4.

### Coverage
| Requirement / scenario | Status |
|---|---|
| The step's output file holds the run's summary lines and its result | partial (kept-line rule narrower than the spec's 'start' wording, F2) |
| Scenario: A long passing log | covered |
| Scenario: A failed run keeps the failing files | covered |
| Scenario: Lines cut across chunks | covered |
| Scenario: A command ended after it started | covered |
| Scenario: A command that never started | covered |

Re-review scope: round-1 nit F1 is dealt with. The new O7/O8 tests and the word-boundary test stay inside the requirement apart from F2. No other scope creep.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
