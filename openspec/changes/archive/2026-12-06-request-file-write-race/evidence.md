<!-- devkit-stage evidence result=passed attempt=1 commit=c1c552695b8da77732fa4dab150f7713b329da03 -->
Commit: c1c552695b8da77732fa4dab150f7713b329da03

# Evidence

Change: `request-file-write-race` · Date: 2026-12-06. Outcome: **verified**. The verified head is
c1c55269, the merge of `origin/main` into the branch after the fix commit dd67a708. The only uncommitted
files are under `openspec/` (this file and the `proof/` files of the runs below); no product file is
uncommitted.

## Verification

Paths under `proof/` are relative to this change's folder.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (task 1.5) | `node scripts/test-suite.mjs --own-files` | pass: run at c1c55269 as `env TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` (fake git), `proof/gate-own-files-after-merge.txt`, exit 0. It holds 6 `selected` lines: `git-seam.test.mjs`, `guard.test.mjs`, `request-file.test.mjs`, `roadmap-loop-conductor.test.mjs`, `test-suite.test.mjs` and `test-tmp.test.mjs` (all under `plugins/openspec/hooks/`), each file `pass` (none `FAIL` or `LEFT`); `suite: 6 files, 549 tests, 549 pass, 0 fail, 125.0s, concurrency 10`. Disk 275Gi free, no whole-suite lock at the start (an earlier lock of the train was waited out), load 3.95 at the end. The run before the base merge is `proof/gate-own-files.txt` (history) |
| check (task 1.5) | `python3 scripts/check.py` | pass: run at c1c55269, exit 0, printed `all checks passed` |
| request-file tests alone (task 1.4) | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/request-file.test.mjs` | pass: `proof/after-merge-request-file.txt`, exit 0, `tests 28`, `pass 28`, `fail 0` at c1c55269 |
| conductor tests alone (task 1.4) | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` | pass: `proof/after-fix-conductor.txt` (run at 746cd213 with the fix in the tree), `tests 160`, `pass 160`, `fail 0`, `# exit 0`; the same file also passes inside the gate above at c1c55269 (`pass 125.0s`) |

### Acceptance criteria

The red run is `proof/before-fix.txt` (the new tests against the unfixed module: `tests 28`, `pass 19`,
`fail 9`, `# exit 1`); the green runs are `proof/after-fix.txt` (`tests 28`, `pass 28`, `# exit 0`) and
`proof/after-merge-request-file.txt` (the same at c1c55269). The names below are the tests of
`plugins/openspec/hooks/request-file.test.mjs`.

| AC | Criterion | What was run and seen | Result |
| --- | --- | --- | --- |
| AC-1 | Two processes writing a request of the same gate at once leave two request files with different numbers; neither draft is lost | `request write race: two processes writing a request of the same gate at once keep both, numbered 1 and 2` (15 rounds of two children at a barrier) fails in `before-fix.txt` and passes in `after-fix.txt` and `after-merge-request-file.txt`; the `EEXIST` on the request test passes too. Real run, `proof/race-8-processes.txt`: 8 processes of the real `writeRequest` on one scratch folder, started at a barrier, printed `1 2 3 4 5 6 7 8` (8 distinct) and the folder lists `1-merge.md`, `2-merge.md`, `7-merge.md`, `8-merge.md` among its eight request files, none lost | pass |
| AC-2 | Two processes writing requests of different gates at once never share a number | `request write race: two processes writing requests of different gates at once never share a number` fails before the fix, passes after. The real 8-process run mixed `merge`, `grill` and `decision`: numbers 1 to 8 with one file each (`3-grill.md`, `4-decision.md`, `5-decision.md`, `6-grill.md` beside the `merge` ones) and no repeat | pass |
| AC-3 | `listRequests` and `writeAnswer` ignore claim files | `request write race: the readers ignore a claim file` (a hand-made `.7.claim` beside two requests) passes before and after the fix (as planned: the readers did not change) and at c1c55269. The real run's folder holds `.1.claim` to `.8.claim` and its files read as requests 1 to 8 only | pass |
| AC-4 | A claim left without a request only skips that number and breaks no reader | `request write race: a claim left without a request only skips its number` (a folder with only `.1.claim`; the next write gets 2, then the answer and the listing work) fails before the fix and passes after; `an error other than EEXIST on the request is thrown, leaves its claim, and the next write skips it` passes after | pass |
| AC-5 | The next number is taken above both the requests and the claims | `request write race: the next number is above both the requests and the claims, and other entries count for nothing` (`1-grill.md` + `.4.claim` gives 5; `.2.claim` + `6-merge.md` gives 7; `.DS_Store` and `.x.claim` count for nothing) and the edited `request AC-14 write: n counts from 1 in the folder and the slug is the gate id` fail before the fix and pass after | pass |
| AC-6 | An error other than `EEXIST` is thrown as before | `request write race: an error other than EEXIST on the claim is thrown as it is` (EIO on `.1.claim`) and `... on the request is thrown, leaves its claim, and the next write skips it` fail before the fix and pass after. The refusals of a bad draft (`a missing heading is refused ...`, `13 non-blank lines are refused ...`) still pass and write nothing | pass |

## Notes on the runs

- The scratch script of the real run lives in the session scratchpad, not in the repository; it imports
  `plugins/openspec/hooks/request-file.mjs` from this worktree, spawns 8 node processes that each write a
  ready file and spin until all 8 exist, then call `writeRequest` at once. Its output is
  `proof/race-8-processes.txt`; it ran twice more with the same result (8 distinct numbers).
- `proof/after-fix.txt` and `proof/after-fix-conductor.txt` are headed with 746cd213 (the plan base, with
  the fix in the working tree then). The fix commit is dd67a708; the same files were rerun at c1c55269
  (rows above), so the recorded runs cover the code the pull request merges.
- No `train head` row: the hand-off named no `trainHead`. `devkit.delivery.train` was not read (no fetch,
  per the caller); every gate part of task 1.5 was run, none left to the train.
- Another suite runner (`roadmap-board.test.mjs`, one file, started by another session) was alive at the
  start of the gate; the train's whole-suite lock had been released by then.
- No defect found.
