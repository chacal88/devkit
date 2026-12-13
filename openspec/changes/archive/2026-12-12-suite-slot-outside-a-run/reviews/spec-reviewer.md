Verdict: approved
Commit: 6b924a9a57fc74467fb0d3e80163675fc22538c4

## Spec review — suite-slot-outside-a-run

### Findings
- [nit] CONTRIBUTING.md:66 — "an inner whole-suite call waits for ever on the slot its outer call holds" contradicts requirement "A test slot taken more than two hours ago holds no slot" (scenario "A process id given again"): the outer slot's `at` is never renewed, so it is dropped after two hours; say it waits up to two hours. · fixed in 709adc1e0c4c9088975353655b0e0b27b42dafc2
- [nit] openspec/changes/suite-slot-outside-a-run/specs/roadmap-conductor/spec.md, requirement "A typed test run takes the machine's slot outside a run" — "under the same rules as a change's call" is loose, since outside a run a change's call takes no slot and "One whole suite at a time on a machine, the train's first" opens with "In a conducted run"; the train-first rule the release note promises for typed calls outside a run has no requirement text or scenario of its own (the code does apply it through test-slots.mjs#tryTakeSlot).

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/changes/suite-slot-outside-a-run/specs/roadmap-conductor/spec.md

### Coverage
| Requirement | Status |
|-------------|--------|
| The gates and the files at once are capped by the run file (modified; all eight scenarios) | covered |
| A typed test run takes the machine's slot outside a run (added; all four scenarios) | covered |
| One whole suite at a time on a machine, the train's first (unchanged, same ledger) | covered |
| The run's test command keeps a command's words (unchanged, applies to the typed form) | covered |
| A test slot taken more than two hours ago holds no slot (unchanged) | covered |

### Notes
- Round 2: full coverage holds and there is no scope creep. Since c5860df the change itself altered one sentence of CONTRIBUTING.md, the header lines of the proof files, the plan text on that sentence and on the load line, the approval, the merge check, review.md and evidence.md. No code, test or spec delta of the change moved.
- The corrected CONTRIBUTING.md sentence matches `SLOT_MAX_AGE_MS` in test-slots.mjs and the canonical two-hour requirement. tasks.md (H-4 and the workflow follow-up) says the same.
- The merge of origin/main (4deee7d1, fa8008fd) changes nothing the previous verdict rested on: it leaves openspec/specs/roadmap-conductor/spec.md, test-slots.mjs and docs/adr/ untouched, its roadmap-loop.mjs edits are to hold times and not to `testRunCmd`, and the text of `testRunCmd` is identical at 615a6b48 and 4b710e82.
- Recorded decisions: ADR 0044 decision 13 is served, not contradicted, and the global suite lock ADR 0037 rejected is not taken. No paired tech spec is cited and no open decision is touched.
- Verification: I ran no test. The red, green, touched-files, own-files and real-run results are read from the change's proof/ folder.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F2; fixed: F1; refuted: none
