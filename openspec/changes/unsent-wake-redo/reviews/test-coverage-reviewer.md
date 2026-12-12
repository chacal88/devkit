Verdict: approved
Commit: c6a31da1dc8c3677eea8b7a3fa044227761382ab

## Coverage analysis — unsent-wake-redo (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/run-file.mjs:493 — [3] The repeat past the bound is asserted only with the free key (W2, C2): limiting the time condition to items with no hold (`!hold && at - sentAt >= WAKE_REDO_MS`) would leave an item with a ready hold never woken again after an unsent wake-up, and by reading no test goes red; write in: plugins/openspec/hooks/roadmap-loop-sessions.test.mjs, a ready-hold record (`local_a|github@<at>`, 90 minutes old) beside W2.
- [nit] plugins/openspec/hooks/run-file.mjs:493 — [2] tasks.md H-1 says a record dated in the future is not repeated, but no test holds a future `at`: with `Math.abs(at - sentAt)` a record 30 minutes or more ahead would be repeated and by reading every test stays green; write in: the same test file, one future `at` in W1.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs (sessions T-43 wake bound, W1-W4 and C1-C3) — Both sides of the bound, the exact boundary, the unparsable time and the changed key are asserted on `wakeDue`, and the repeat, the silence and the new-key wake also through a real `conduct` call, including the rewritten `wakes.a.at` and the silent next call.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs (sessions T-43 wake bound, W5 and C4) — The no-longer-due variants use a matching key and an old record, so only the skip rule under test can silence them; C4 also checks the record is unchanged and that the not-ready hold survived the sweep.

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks/`: `run-file.mjs` and its tests).
Blocking gaps (8-10 without a plan): 0

Seams checked (read from the tests; my mutation runs: 0):

- `wakeDue` key change: caught by W4 and C3.
- `wakeDue` 30-minute bound, below and at or past it: caught by W1, W2, W6, C1 and C2.
- `wakeDue` recorded time that does not parse: caught by W3.
- `conductCmd` step 6 (unedited caller: records `at`, prints the `wake` action again): caught by C2.
- Earlier skip rules against the new time condition: caught by W5 and C4.
- Repeat for a ready-hold key: gap, F1 (nit).
- Future-dated record: gap, F2 (nit).

The author's `proof/mutations.txt` records four mutations of the new condition, each failing at least one test; I did not re-run them.

Test run: the touched file alone, `roadmap-loop-sessions.test.mjs`, at c6a31da1: 144 tests, 144 pass, 0 fail; `git status --porcelain` printed nothing afterwards.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
