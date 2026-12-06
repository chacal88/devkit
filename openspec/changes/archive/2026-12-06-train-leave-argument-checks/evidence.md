<!-- devkit-stage evidence result=passed attempt=1 commit=ffa67a0507855f8bbf6f7862249a594d384237c0 -->
Commit: bca7ec4c

## Verification

Gate output was recorded earlier in `proof/gate-1.txt` (on the head before the second base merge; rerun on the merged head in `proof/gate-2.txt`); the red run before the fix is in `proof/red.txt` (T22a and T22b fail there, pass in gate-1).

### Gates

| gate | command | result |
| --- | --- | --- |
| 1.4 | `node scripts/test-suite.mjs --own-files` | pass: proof/gate-1.txt; selected plugins/openspec/hooks/delivery-train-after.test.mjs, delivery-train-archives.test.mjs, delivery-train-depart.test.mjs, delivery-train-next.test.mjs, git-seam.test.mjs, guard.test.mjs, test-suite.test.mjs, test-tmp.test.mjs, train-head.test.mjs (9 selected lines, lines 3-11); suite: 9 files, 649 tests, 649 pass, 0 fail, 891.2s, concurrency 3 |
| 1.4 | `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` | pass: proof/gate-1.txt; suite: 1 files, 109 tests, 109 pass, 0 fail, 659.6s, concurrency 3 |
| 1.4 | `python3 scripts/check.py` | pass: proof/gate-1.txt, "all checks passed", exit 0 |

### Acceptance criteria

Real runs from a scratch git repo under /var/tmp, `node plugins/openspec/hooks/train-loop.mjs depart ...`:

| AC | criterion | proof | result |
| --- | --- | --- | --- |
| AC-1 | `--leave 12 --why --update` refused, option not read as reason | `depart --leave 12 --why --update --lang en`: exit 2, result `refused`, error "--leave 12: --why has no reason (the next argument is the option --update)", reply "The departure was refused, and nothing was built: ...". With `--lang pt-BR`: exit 2, same error, reply "A partida foi recusada, e nada foi construído: ...". Control `--leave 12 --why --force-it` (not an option of depart): not refused for the reason; exit 2 result `blocked` because the scratch project is not set up for devkit. Test T22a passes in gate-1.txt line 659/789 (fails in red.txt). | pass |
| AC-2 | depart() with a number twice in leave refused with "--leave 12 is given twice", no gh call, no lock | Command line `depart --leave 12 --why a --leave 12 --why b --lang en`: exit 2, refused, error "--leave 12 is given twice". Exported check: `leaveProblem([{number:12,why:'a'},{number:12,why:'b'}])` returned "--leave 12 is given twice"; `leaveProblem([{number:12,why:'a'},{number:13,why:'b'}])` returned null. T22b (depart() itself, no gh call, no lock) passes in gate-1.txt line 660/790 (fails in red.txt). | pass |
| AC-3 | each refusal has its own test beside T22 | T22a and T22b in plugins/openspec/hooks/delivery-train-after.test.mjs, both red before the fix (proof/red.txt) and pass after (proof/gate-1.txt); T22 still passes. | pass |

## Gate rerun on the merged head (round 1 finding)

| Gate | Result | Summary |
| --- | --- | --- |
| `node scripts/test-suite.mjs --own-files` (fake git, `--concurrency=3`) | pass | the nine `selected` lines are in `proof/gate-2.txt`; `suite: 9 files, 681 tests, 681 pass, 0 fail, 789.8s, concurrency 3` |
| `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` | pass | `suite: 1 files, 109 tests, 109 pass, 0 fail, 616.9s, concurrency 3` |
| `python3 scripts/check.py` | pass | `all checks passed` |
