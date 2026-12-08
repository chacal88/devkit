<!-- devkit-stage evidence result=passed attempt=2 commit=0b94a2e062cacf65f0575627bebfdbc290b201ed -->
Commit: 0b94a2e062cacf65f0575627bebfdbc290b201ed

# Evidence

Change: `train-record-failures-first`. The test runs of the gates were made earlier on this branch, with the machine's suite slot held by the coordinator; this verification ran no suite and no test file (the slot is held by another train) and reads the existing files under `proof/`. The own-files gate ran on the merge with `origin/main` `7545feec` (the last merge of the base). Everything run for this file is `python3 scripts/check.py`, `openspec validate` and the real-input run below.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` | pass: red at the base as planned, 5 fail and 27 pass (`suite: 1 files, 32 tests, 27 pass, 5 fail, 125.7s, concurrency 10`, `FAIL 125.7s plugins/openspec/hooks/delivery-train-depart-failures.test.mjs`); failing: AC-1 LEFT, AC-1 leaver tail, AC-1 update, AC-2 pass anywhere, AC-3 last 80 lines; AC-4 passes at the base; in `proof/red-base.txt` |
| 1.3 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` | pass: green with the filter, `suite: 1 files, 32 tests, 32 pass, 0 fail, 129.2s, concurrency 10`, in `proof/green-file.txt` |
| 1.3 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` | pass: review round 1 (coverage reviewer: T-3 did not pin the `^` anchor of `PASS_LINE`); the file run with the `^` removed from `PASS_LINE` (temporary edit, restored): `suite: 1 files, 32 tests, 31 pass, 1 fail, 123.0s, concurrency 10`, only the AC-2 test fails, in `proof/red-anchor-removed.txt` |
| 1.3 | `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` | pass: the file as committed after the fix (commit `0b94a2e0` adds the stays line `x pass 0.3s a.test.mjs` to the AC-2 test): `suite: 1 files, 32 tests, 32 pass, 0 fail, 120.7s, concurrency 10`, in `proof/green-after-fix.txt` |
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: part 1 ran as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct`; 13 selected files (`delivery-train-after-citations`, `delivery-train-after-real-run`, `delivery-train-after`, `delivery-train-archives`, `delivery-train-depart-failures`, `delivery-train-depart`, `delivery-train-next`, `git-seam`, `guard`, `test-suite`, `test-tmp`, `train-head`, `unnumbered-adr-citations`, all under `plugins/openspec/hooks/`, each by `train-loop.mjs` or by the new test file); `suite: 13 files, 789 tests, 789 pass, 0 fail, 178.6s, concurrency 10`; the `selected` lines are in `proof/gate-direct.txt`; part 2 is the next row |
| 1.4 | `python3 scripts/check.py` | pass: `all checks passed` (run again for this file at the head above) |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: ran as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` on the merge with `origin/main` `7545feec`; 17 selected files (the 13 of the direct gate plus `review-round`, `refused-commit`, `status-line`, `train-head-gate`, chosen by `docs/openspec-flow.md` or `train-loop.mjs`); `suite: 17 files, 1223 tests, 1223 pass, 0 fail, 189.8s, concurrency 10`; the `selected` lines are in `proof/gate-own-files.txt` |
| 2.3 | `python3 scripts/check.py` | pass: `all checks passed` (run for this file) |
| 2.3 | `openspec validate train-record-failures-first --type change --strict` | pass: `Change 'train-record-failures-first' is valid` (run for this file, with `--no-interactive`; the same line is in `proof/validate.txt`) |
| 2.2 | `openspec validate train-record-failures-first --type change --strict` | pass: exit 0, `Change 'train-record-failures-first' is valid`, in `proof/validate.txt` |

Note on task 2.1: `grep -rn "80 lines" plugins scripts --include=*.test.mjs` prints the H11 test of `plugins/openspec/hooks/train-head.test.mjs` (`:397`, which pins `train-head.mjs`'s own tail, not changed) and also two lines of `plugins/openspec/hooks/delivery-train-depart-failures.test.mjs` (`:497`, the name of the new AC-3 test, and `:504`, the invariant comment of the AC-4 test). Those two are the new tests' own names and comment, so they are expected; `tasks.md` wrote only the first file.

Note on review round 1: the whole-file results of the gates above (1.2, 1.3, 1.4, 2.3) were made before the one-line test change of commit `0b94a2e0`; the own-files gate (2.3) is not re-run because only one test line changed, and the file itself was run whole before and after the fix (the two rows above).

Real run of the filter on real input (no suite, no test file): `node -e` imports `runSuite` from `plugins/openspec/hooks/train-loop.mjs` and runs a shell command that prints, in order, `compile step ok`, `the pass rate was low`, `pass 0.1s a.test.mjs`, `pass 12s c.test.mjs`, `FAIL 1.0s b.test.mjs`, `pass 1.0s`, `LEFT 0.0s d.test.mjs` and `suite: 4 files, 3 tests, 2 pass, 1 fail`, and exits 1. Result: `ok` false, `report` null, and `output` is exactly these lines:

```
compile step ok
the pass rate was low
FAIL 1.0s b.test.mjs
pass 1.0s
LEFT 0.0s d.test.mjs
suite: 4 files, 3 tests, 2 pass, 1 fail
```

The two summary lines `pass 0.1s a.test.mjs` and `pass 12s c.test.mjs` are gone; the `FAIL`, `LEFT` and `suite:` lines, the line that holds the word `pass` elsewhere and `pass 1.0s` (no space and no file after the seconds) stay, in order.

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | A red run whose output holds `pass` lines and a `FAIL` line leaves a `## Failure of` tail with no `pass <seconds>s <file>` line, and with the `FAIL` line and the `suite:` line | code: `plugins/openspec/hooks/train-loop.mjs` declares `PASS_LINE = /^pass \d+(?:\.\d+)?s /` (`:83`) and `tailOf` (`:84`) filters on it before `slice(-FAILURE_LINES)`; `runSuite` (`:89`, its only caller) returns that tail. Tests: `train-record-failures-first AC-1 a red leaver's tail drops the suite's pass lines and keeps its FAIL and suite: lines`, `AC-1 LEFT: a LEFT summary line stays in the tail` and `AC-1 update: a red depart --update records and replies with the tail without the pass lines` fail at the base (`proof/red-base.txt`) and pass with the filter (32 of 32, `proof/green-file.txt`; again in both gates). Real run above: no `pass <seconds>s <file>` line left, `FAIL`, `LEFT` and `suite:` lines kept | pass |
| AC-2 | A line that only contains the word `pass` elsewhere (not as a summary line start) stays in the tail | test `train-record-failures-first AC-2 a line that holds pass anywhere but a summary line's start stays in the tail`: red at the base, green after (`proof/red-base.txt`, `proof/green-file.txt`). Real run above: `the pass rate was low` and `pass 1.0s` stay | pass |
| AC-3 | The tail holds the last 80 lines after the `pass` lines are dropped, so lines older than the old window show when `pass` lines took its room | test `train-record-failures-first AC-3 the last 80 lines are counted once the pass lines are dropped`: red at the base, green after; `tailOf` takes `slice(-FAILURE_LINES)` after the filter (`train-loop.mjs:84`). The `docs/openspec-flow.md` "The record." clause and the spec delta scenario "The window counts the lines left" state the same, and `python3 scripts/check.py` passes | pass |
| AC-4 | A run with no `pass` line keeps the tail it has today | test `train-record-failures-first AC-4 a run with no pass line keeps the tail it had`: passes at the base and with the filter (`proof/red-base.txt` marks it `✔`; green in `proof/green-file.txt`); the 789 and 1223 tests of the two gates, the existing `train-loop.mjs` tests among them, all pass | pass |
