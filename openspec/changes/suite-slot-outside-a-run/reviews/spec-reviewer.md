Verdict: approved
Commit: c5860dfdafcb279e8875cd29d3258d10518a3ec6

## Spec review — suite-slot-outside-a-run

### Findings
- [nit] CONTRIBUTING.md:66 — "an inner whole-suite call waits for ever on the slot its outer call holds" contradicts requirement "A test slot taken more than two hours ago holds no slot" (scenario "A process id given again"): testRunCmd never renews the slot's `at`, so after two hours the outer slot is dropped and the inner call starts; say it waits up to two hours (the "do not nest" rule of AC-5 stands).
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
- Full coverage and no scope creep: every code and document change derives from the delta or from AC-1 to AC-5 of requirements.md. `test-slots.mjs` changes comments only, and `scripts/test-suite.mjs` is untouched.
- The delta keeps every scenario of the modified requirement and narrows only its last sentence.
- Recorded decisions: ADR 0044 decision 13 is served, not contradicted. The ADR 0037 alternative of a global suite lock is not taken, because the typed call is opt-in and a plain run takes no slot. No paired tech spec is cited and no open decision is touched.
- Verification: I ran no test. The red, green, touched-files, own-files and real-run results are read from the change's proof/ folder.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
