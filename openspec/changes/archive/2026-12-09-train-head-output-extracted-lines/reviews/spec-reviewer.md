Verdict: approved
Commit: 8240912452a49571a67ba95f09eadb40d341a118

## Spec review — train-head-output-extracted-lines

### Findings
- [nit] plugins/openspec/skills/ship-change/SKILL.md:102 — Round-1 nit (fix-train-head hand-off pointed at a file with no error detail) · fixed in 5d248183
- [important] plugins/openspec/hooks/train-head.mjs:30 KEPT_LINE vs specs/delivery-train/spec.md requirement 'The step's output file holds the run's summary lines and its result' — Word-boundary KEPT_LINE narrowed the spec's 'start' wording silently · fixed in 82409124
- [nit] specs/delivery-train/spec.md; change-loop.mjs fix-train-head record text — fix-train-head rewording documented only in proposal/design, not a spec requirement; traceability note

In-scope specs: openspec/changes/train-head-output-extracted-lines/specs/delivery-train/spec.md (ADDED requirement), openspec/specs/delivery-train/spec.md (baseline, no conflict), requirements.md AC-1..AC-4.

### Coverage
| Requirement / scenario | Status |
|---|---|
| The step's output file holds the run's summary lines and its result | covered (KEPT_LINE is now the plain prefix match /^(?:selected|pass|suite:|FAIL|LEFT)/, matching 'start') |
| Scenario: A long passing log | covered |
| Scenario: A failed run keeps the failing files | covered |
| Scenario: Lines cut across chunks | covered |
| Scenario: A command ended after it started | covered |
| Scenario: A command that never started | covered |

Re-review scope: the revert of KEPT_LINE to a plain prefix match (train-head.mjs:30) answers F2; the word-boundary assertion was removed from O4. The only other change to train-head.test.mjs is a root guard on H11, which adds no behavior. Merged-in base changes outside this change's files are not in its scope. No scope creep, no gap.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F3; fixed: F1, F2; refuted: none
