<!-- devkit-stage retro result=passed attempt=1 commit=3fd7c90097a9a057991e47e9b5bcd20bef75bc1c -->
## Retro: fast-suite

1. Went wrong: the plan promised numbers the levers could not give. The owner's 5 minutes for the whole suite and 2 minutes for a typical gate were written as acceptance criteria before the floor was known; only the measures (task 2.3 and the probe of 3.9) showed that the summed per-file time divided by the runner's cap (6336.6 s / 10 = 634 s, later 6124.1 s / 10 = 612 s) and the largest selected test file (380 s) set the floor. The change shipped with AC-2 and AC-3 restated as measured (coordinator decisions 7 and 10), four of the six hub scripts still selecting more than half the suite (decision 9), and the 5-minute and 120-second targets not met. The plan was revised and re-approved nine times (decisions 5 to 10, readiness rounds 5 to 10); a base merge in phase 2 hand-ported main's edits of four split files into their parts; the whole-suite runs on a shared machine were stopped twice by load (124) and needed a lock the coordinator introduced. The installed devkit loop stalled once: after a failed readiness and a plan revision it kept offering the proposal stage because flow-check.mjs:563-581 never counted the failure as fixed while the approval was stale (already recorded by helper-conductor, and fixed on main by readiness-after-plan-fix, which this session's installed plugin did not have). deliver-check read a test name quoted in an AC text ("jira-entry AC-10") as a ninth criterion with no proof row, and blocked item 4 until the evidence row named the test.
2. Better next time: measure before promising a figure: a profile and one whole run on the base give the floor (summed seconds over the pool, and the largest file) in an hour, and the criterion is written from it. Take the whole-suite lock before the first long run, not after two starved attempts. Merge the base before the first whole run of a change that moves test files. Do not quote a test's name with an `AC-n` in an acceptance-criteria text, or have the checker read criteria only from the criteria's own ids. Split the largest files early (slow-files-split-2 is on the roadmap for the four that set this change's floor).
3. Remember: a figure is a measure, not a plan; the floor of a parallel run is its largest file and its summed work over the pool.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A criterion quoting a test name with an AC id is read as a criterion by deliver-check | tooling | followup | project |
| 2 | Floors of a parallel run (largest file, summed work over the pool) must be measured before a time is promised | process-friction | memory-only | project |
| 3 | The flow-check stall after a plan revision | tooling | memory-only | project |

## Proposed updates

### `openspec/roadmap.md` (tooling)
Add a follow-up line to Round 29 for the checker that read a test name as a criterion: `deliver-check` item 4 reads the criteria ids of the "Acceptance criteria" section with a bare `AC-\d+` match, so any AC text that quotes a test name with an id (`jira-entry AC-10`) asks for a proof row. The line asks that the section's criteria be read from their own list items (`- AC-n `slug`:`) only, with a test for a quoted test name.
- before: no line for it
+ after: `- [ ] acceptance-ids-from-list-items (after: fast-suite) — found by fast-suite: ...` under Round 29
- Answer: approved
- Applied: yes
