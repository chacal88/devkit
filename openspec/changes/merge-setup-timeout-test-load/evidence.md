<!-- devkit-stage evidence result=passed attempt=1 commit=779d97215ef2fdb0a345c3bad36bd6602ee7b064 -->
Commit: 779d97215ef2fdb0a345c3bad36bd6602ee7b064

# Evidence

Verified at the merge commit `779d9721`, which joins `origin/main` into the branch. The test runs below were made
by the conducting session under the machine's slot lock and are copied from the files under `proof/`; this
verification ran no test file and no suite. The commands it ran itself (the ancestor check, the U7 grep, the
`node -e` timeout check, `git diff`, `python3 scripts/check.py`, `openspec validate`) are marked as such.
The `--own-files` gate part is PENDING: the session reruns it after the base merge (see Gates).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 | `node scripts/test-suite.mjs --own-files --direct` | pass: seven `selected` lines and the suite line in `proof/gate-direct.txt` (merge-setup.test.mjs by merge-setup.mjs and merge-setup.test.mjs; roadmap-board-gh-once.test.mjs by merge-setup.mjs; git-seam, guard, test-suite, test-tmp and unnumbered-adr-citations tests by merge-setup.test.mjs); `suite: 7 files, 543 tests, 543 pass, 0 fail, 73.1s, concurrency 10`, exit 0 |
| 1.6 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier at `779d9721`) |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pending: not recorded as a pass; the conducting session reruns it after the base merge and the row is replaced then. The earlier run in `proof/gate-own-files.txt` (before the merge: `suite: 67 files, 4291 tests, 4291 pass, 0 fail, 562.5s, concurrency 10`, exit 0) is not claimed for this commit |
| 2.3 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier at `779d9721`) |
| 2.3 | `openspec validate merge-setup-timeout-test-load --type change --strict` | pass: `Change 'merge-setup-timeout-test-load' is valid` (run by the verifier at `779d9721`) |

### Task checks

| Task | Check | Result |
|---|---|---|
| 1.1 | `git merge-base --is-ancestor origin/main HEAD` exits 0 (rerun by the verifier at `779d9721`). The base moved 13 commits after the plan base; the merge commit `779d9721` joined them cleanly, and its changes touch neither the change's two code files nor `scripts/test-map.json`; no plan line number or name needed a correction | pass: exit 0, merge clean |
| 1.2 | `git diff --name-only origin/main` before the base merge listed `plugins/openspec/hooks/merge-setup.test.mjs` and files under `openspec/changes/merge-setup-timeout-test-load/` (plus `merge-setup.mjs`, task 1.4's file) | pass |
| 1.3 | Red run (a): `proof/red-at-base.txt` shows `✖ board-read-fits-pane-limit U7: a read cut by its timeout is made again` and `suite: 1 files, 51 tests, 50 pass, 1 fail, 8.1s, concurrency 10`, exit 1: U7 alone fails on the base runner. The H-3 grep, `awk '/U7: a read cut by its timeout/,/^\}\);/' plugins/openspec/hooks/merge-setup.test.mjs \| grep -cE 'sleep\|setTimeout\|readWorld\|fakeGh'`, rerun by the verifier, prints `0` | pass: red on the base as the plan expects |
| 1.4 | `git diff origin/main -- plugins/openspec/hooks/merge-setup.mjs` shows `4 insertions(+), 3 deletions(-)`: the `makeGh` signature (`spawn = spawnSync` as fourth parameter), the one spawn call (`spawn('gh', args, {` with the same options) and the comment sentence about the seam, nothing else. The session's `node -e "const r=require('node:child_process').spawnSync('sleep',['2'],{timeout:100,encoding:'utf8'});console.log(r.error&&r.error.code,r.status,r.signal)"`, rerun by the verifier, printed `ETIMEDOUT null SIGTERM` | pass |
| 1.5 | `proof/merge-setup-green.txt`: `suite: 1 files, 51 tests, 51 pass, 0 fail, 8.9s, concurrency 10`, exit 0. Red run (b), the memo write keeping a timed-out read: `proof/red-memo-keeps-cut.txt` shows U7 alone failing, `50 pass, 1 fail`, exit 1. The line was then restored by hand; the diff of task 1.4 above is again the H-2 lines only | pass: red against a memo that keeps a cut read, as the plan expects |
| 1.6 | The two parts are the first two rows of Gates | pass |
| 2.1 | `git diff --name-only origin/main` before the base merge listed only `plugins/openspec/hooks/merge-setup.mjs`, `plugins/openspec/hooks/merge-setup.test.mjs` and files under `openspec/changes/merge-setup-timeout-test-load/`; the same command rerun at `779d9721` lists those same 14 paths and nothing else, so `scripts/test-map.json` is unchanged | pass |
| 2.2 run 1 | `node --test plugins/openspec/hooks/merge-setup.test.mjs` on the branch (head `37047d5d`, before the base merge), load before `{ 12.96 11.97 11.26 }`, after `{ 15.12 12.47 11.44 }`; U7 `ok` in 0.313666 ms; 51 tests, 51 pass, 0 fail; exit 0 (`proof/load-runs.txt`) | pass: 51/51, loads 12.96 and 15.12 |
| 2.2 run 2 | Same command; load before `{ 15.12 12.47 11.44 }`, after `{ 17.68 13.09 11.67 }`; U7 `ok` in 0.316666 ms; 51 tests, 51 pass, 0 fail; exit 0 | pass: 51/51, loads 15.12 and 17.68 |
| 2.2 run 3 | Same command; load before `{ 17.68 13.09 11.67 }`, after `{ 18.42 13.32 11.76 }`; U7 `ok` in 0.306375 ms; 51 tests, 51 pass, 0 fail; exit 0 | pass: 51/51, loads 17.68 and 18.42 |
| 2.2 base | Same command on the base commit `3784d582569954d48e7c49c1636459a78a2e5f19` extracted by `git archive`; load before `{ 19.67 13.67 11.89 }`, after `{ 20.58 13.95 12.00 }`; 51 tests, 51 pass, 0 fail; exit 0. The old U7 did not flake in this run, but it took 631.621708 ms against its 300 ms bound, whereas the new U7 takes about 0.3 ms | pass: base run recorded, 51/51, U7 passed in 631.6 ms |
| 2.2 load | N=14 `yes > /dev/null` processes on a 14-core machine, stopped by their recorded ids; `yes left: 0` in `proof/load-runs.txt` | pass: 0 processes left |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | U7 passes without sleeping or racing a timeout: the fake spawner reports the timeout, two identical read-only calls inside `withReadOnceGh` reach it twice, and both results have `timedOut: true`. | Variant "no sleep or race": the grep of task 1.3 prints `0` for `sleep`, `setTimeout`, `readWorld`, `fakeGh` in U7; U7 takes about 0.3 ms in the three load runs. Variant "two calls reach the spawner twice" and variant "both results `timedOut: true`": U7's `seen` and `timedOut` asserts; `proof/merge-setup-green.txt` is green (51/51), `proof/red-at-base.txt` shows U7 failing alone on the base runner (the spawner is never reached), and `proof/red-memo-keeps-cut.txt` shows U7 failing alone when the memo keeps a cut read (one call reaches the spawner). Both reds are proven by runs, not by reading. | pass |
| AC-2 | With the machine under load above 11 (synthetic `yes > /dev/null` processes), `node --test plugins/openspec/hooks/merge-setup.test.mjs` passes three runs in a row; one run on the base commit under the same load is recorded beside them. | Variant "three runs on the branch": runs 1, 2 and 3 in Task checks, loads from 12.96 to 18.42 before and after every run (all above 11), each 51/51, fail 0. Variant "one run on the base": recorded, 51/51, U7 631.6 ms. The branch runs were made at head `37047d5d`, before the base merge, which did not touch `merge-setup.mjs` or its test; the post-merge `--own-files` gate is pending (Gates). | pass |
| AC-3 | No behaviour changes: `makeGh` called with three arguments returns what it returned before, and the rest of the merge-setup suite passes. | Variant "three-argument `makeGh`": the diff of task 1.4 changes only the signature default, the spawn call's callee (default `spawnSync`) and a comment; the result object, `readOnceKey` and the memo write are unchanged; `deliver-check-archive-phase.test.mjs` (a real-process timeout check through the three-argument runner) is in the `--own-files` selection. Variant "rest of the merge-setup suite passes": 51/51 in `proof/merge-setup-green.txt` and in the four load runs; the direct gate is 7 files, 543 pass, 0 fail. Variant "scope": task 2.1's file list. The post-merge `--own-files` gate row is pending. | pass |

ADR: none written or needed (the plan cites ADR 0041 decisions 1 to 3 for the seam; `release.md` carries the release).
