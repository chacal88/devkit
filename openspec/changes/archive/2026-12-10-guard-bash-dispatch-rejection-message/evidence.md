<!-- devkit-stage evidence result=passed attempt=1 commit=c5349c30d77bf2caf02e303fa7daae09dc75e63a -->
Commit: c5349c30d77bf2caf02e303fa7daae09dc75e63a

# Evidence

Change: `guard-bash-dispatch-rejection-message`. No test or suite was run by this verification: every
run below was recorded earlier under `proof/` in this change folder and is read here. Only
`python3 scripts/check.py` was run again, at the commit above: `all checks passed`, exit 0.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.3 | `node scripts/test-suite.mjs --own-files --direct` | pass: selected 7 files (`git-seam.test.mjs`, `guard.test.mjs`, `stage-models-spend.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `train-head-gate.test.mjs`, `unnumbered-adr-citations.test.mjs`, all under `plugins/openspec/hooks/`; the `selected` lines are in `proof/own-files-direct.txt`); `suite: 7 files, 613 tests, 613 pass, 0 fail, 70.7s, concurrency 3`, exit 0 |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: 68 `selected` lines in `proof/own-files.txt` (including `plugins/openspec/hooks/guard.test.mjs`); `suite: 68 files, 4963 tests, 4963 pass, 0 fail, 1147.1s, concurrency 3`, exit 0 |

### Criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `guard.mjs bash` given `{"cwd":5,"tool_input":{"command":"ls"}}` exits 1 and stderr starts with `devkit guard: ` plus the message | Variants as in `tasks.md` H-3. Synchronous throw: T1 `guard bash dispatch: a synchronous error while judging exits 1 with one guard line and no stack`. `proof/red.txt` shows it failing before the fix; `proof/green.txt` shows it passing after (`3 tests, 3 pass, 0 fail`); `proof/mutation-no-catch.txt` shows it failing again with the catch removed. Rejection of the awaited promise: T2 `guard bash dispatch: a rejection while judging a train's record exits 1 with one guard line and no stack`, same three files, same red, green, red. Both are also in the 613-test and 4963-test gate runs. | pass |
| AC-2 | that stderr holds no stack trace (no `    at ` line) | T1 (synchronous throw) and T2 (rejection) each assert no `/^\s+at /m` line; red before the fix, green after (`proof/red.txt`, `proof/green.txt`), red with the catch removed (`proof/mutation-no-catch.txt`). | pass |
| AC-3 | a payload the guard refuses the normal way keeps its own message and exit code | T3 `guard bash dispatch: a normal refusal keeps its own message and exit 2, on the synchronous and the awaited path` asserts both variants: `git push --force` (refusal in `guardBash`'s own body) and `TRAIN_PR` with no `train/3` branch (refusal inside the awaited `judgeTrainHeads`). Green before the fix (`proof/red.txt`, 1 pass) and after it (`proof/green.txt`); it stays green with the catch removed (`proof/mutation-no-catch.txt`, 1 pass), as a test that pins existing behaviour should. Also covered by the two gate runs above. | pass |
