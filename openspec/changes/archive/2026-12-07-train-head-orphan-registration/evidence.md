<!-- devkit-stage evidence result=passed attempt=1 commit=81ac9f6d478cd26bf98f0735349590b3c90a652c -->
Commit: 81ac9f6d478cd26bf98f0735349590b3c90a652c

# Evidence: train-head-orphan-registration

Verified at HEAD `0c9aaadc` (clean tree before this file; `git merge-base --is-ancestor origin/main HEAD` exits 0). The two
gate runs were taken from `proof/` (not re-run, as instructed); the real-git run, `check.py` and `openspec validate` were run in this
verification. `grep -n "'prune'" plugins/openspec/hooks/train-head.mjs` finds nothing (exit 1): no prune was added.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: 6 selected files (`git-seam`, `guard`, `test-suite`, `test-tmp` by `train-head.test.mjs`; `train-head-gate` by `train-head.mjs`; `train-head` by `train-head.mjs, train-head.test.mjs`; the `selected` lines are at the top of `proof/gate-direct.txt`), every file `pass`; `suite: 6 files, 561 tests, 561 pass, 0 fail, 70.7s, concurrency 3` (`proof/gate-direct.txt`) |
| 2.9 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: 13 selected files (`delivery-train-after-citations`, `-after-real-run`, `-after`, `-archives`, `-depart-failures`, `-depart`, `-next` by `train-head.mjs`; `git-seam`, `guard`, `test-suite`, `test-tmp`, `train-head-gate`, `train-head`; the `selected` lines are at lines 1 to 13 of `proof/gate-own-files.txt`), every file `pass`, none `FAIL` or `LEFT`; `suite: 13 files, 844 tests, 844 pass, 0 fail, 222.4s, concurrency 3` (`proof/gate-own-files.txt`) |
| 2.9 real git | `DEVKIT_SUITE_GIT=real TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: exit 0, `pass` for `train-head-gate.test.mjs` (10.6s) and `train-head.test.mjs` (35.6s); H20 to H25 each `✔`; `suite: 2 files, 124 tests, 124 pass, 0 fail, 35.6s, concurrency 3` (`proof/real-git.txt`) |
| 1.9 phase gate, after base merge and the H25 fix | `node scripts/test-suite.mjs --own-files --direct` | pass: 7 selected files (`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations` by `train-head.test.mjs`; `train-head-gate` by `train-head.mjs`; `train-head` by both; the `selected` lines are in `proof/gate-direct-after-merge.txt`); `suite: 7 files, 577 tests, 577 pass, 0 fail, 79.5s, concurrency 3` |
| 2.9 evidence gate, after base merge and the H25 fix | `node scripts/test-suite.mjs --own-files` | pass: 14 selected files (`selected` lines in `proof/gate-own-files-after-merge.txt`); `suite: 14 files, 867 tests, 867 pass, 0 fail, 243.6s, concurrency 3` |
| 2.9 real git, after the H25 fix | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head.test.mjs` | pass: `suite: 1 files, 46 tests, 46 pass, 0 fail, 37.9s, concurrency 3` (`proof/real-git-after-merge.txt`) |
| H25 fix | trigger: on macOS at `374d212a` the same file on real git gave `suite: 1 files, 46 tests, 45 pass, 1 fail`, H25 got `ENOTEMPTY, Directory not empty` instead of `EACCES\|EPERM` | pass: invariant (a head whose folder cannot be deleted keeps its registration and administrative folder, whatever code the platform reports) is owned by `dropHead`, which does not read the code, so the fix is test-only: H25 accepts `/EACCES\|EPERM\|ENOTEMPTY/`; Linux run above is green; the Mac re-run is the coordinator's `MAC-CHECK` |
| 1.9 / 2.9 check | `python3 scripts/check.py` | train: proven by the train record |
| 2.9 validate | `openspec validate train-head-orphan-registration --strict` | pass: `Change 'train-head-orphan-registration' is valid`, exit 0 (run in this verification) |

`python3 scripts/check.py` was also run in this verification: `all checks passed`, exit 0 (the row above is the train's, because
`devkit.delivery.train` holds this part). Both saved gate outputs also end with `all checks passed`, `check exit 0`.

### Acceptance criteria

All cases are in `plugins/openspec/hooks/train-head.test.mjs`, on real git; each shows `✔` in `proof/real-git.txt` (lines 123 to 128).

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | After a failed `git worktree remove` of the step's head and a deleted folder, no `devkit-train-head-` worktree stays registered | H20: `joinOne` into a scratch head, `git worktree lock` it, `dropHead` (git refuses the removal): returns `null`, the folder is gone, `registered(p)` no longer names the head. H21 through the step: the declared command `git worktree lock "$PWD"`; the step answers `[0, 'passed']`, `headWorktrees(p)` names only another run's registration, the scratch folder is gone. Both green (real-git.txt) | pass |
| AC-2 | The same for a dead run's worktree removed by `sweepHeads` when its removal fails | H22: `deadRunLeft(p)`, lock its head; `sweepHeads` returns `[join(left, 'head')]`, the folder is gone and `registered(p)` no longer names it. Green | pass |
| AC-3 | A live owner's registration with a gone folder stays; no `git worktree prune` | H20, H21 and H22 each plant such a registration (`liveOwnerGone`) and assert it is still in `registered(p)` after the drop; H17 (existing, unedited) is green in the same run; `grep "'prune'"` of `train-head.mjs` finds nothing | pass |
| AC-4 | When `git worktree remove` succeeds, `dropHead` behaves as before | H1, H3, H10, H11, H15 and H17 (existing, bodies unedited, `git diff` of the test file only adds H20 to H25) are `pass` in `proof/real-git.txt`, `proof/gate-direct.txt` and `proof/gate-own-files.txt` (all `fail 0`) | pass |
| AC-5 | `dropHead` deletes an administrative folder only when it is a real folder directly inside `<common>/worktrees/` and its `gitdir` points at the removed head; otherwise it leaves it and reports why | H20: a real entry whose `gitdir` names the head is deleted (deleting side). H23: the `gitdir` rewritten to another path: the entry and its `gitdir` content unchanged, other path still registered, `dropHead` returns `null`. H24 (a): the admin folder moved outside and a link left behind: `dropHead` returns a line matching `/resolves outside/`, the outside folder and the link stay, the head stays registered; (b) through the step: stderr holds `train-head: kept the registration of <head>: `, answer `[0, 'passed']`. All green | pass |
| AC-6 | The cleanup runs only after the head folder is really gone; a failed deletion deletes no administrative folder | H25: locked head holding a `chmod 500` folder with a file; `dropHead` throws, the head folder is still there, `registered(p)` still names it and its administrative folder still exists. Green | pass |

### Hand demonstration: lock plus a deleted folder

Run once on a scratch repo under `/var/tmp/ds/orphan-demo` (outside the worktree, git 2.53.0, removed afterwards). Two worktrees
`h1` and `h2` were added and both locked:

```
== before
/var/tmp/ds/orphan-demo/r  26601a6 [master]
/var/tmp/ds/orphan-demo/h1 26601a6 [b1] locked
/var/tmp/ds/orphan-demo/h2 26601a6 [b2] locked
$ git worktree remove ../h1
fatal: cannot remove a locked working tree;   (exit 128)
$ rm -rf ../h1 ; git worktree list      # the folder is gone, nothing pruned
... h1 [b1] locked   (still listed: the orphan registration)
.git/worktrees/h1/gitdir -> /var/tmp/ds/orphan-demo/h1/.git
$ rm -rf .git/worktrees/h1              # what dropHead's helper does (gitdir points at the removed head)
$ git worktree list
/var/tmp/ds/orphan-demo/r  26601a6 [master]
/var/tmp/ds/orphan-demo/h2 26601a6 [b2] locked
```

After the cleanup `git worktree list` holds no entry for the dropped head; `h2` (another registration) is untouched.

Known limit, observed in the same scratch repo: on an unlocked worktree holding a read-only folder with a file, `git worktree remove --force`
fails with `error: failed to delete '.../h2': Permission denied` (exit 255), yet git 2.53 itself already dropped the registration
(`git worktree list` then held only `r`) and the folder stays on disk. That is git's behaviour, not this change's: the helper only acts after
the folder is really gone (AC-6), so a folder that cannot be emptied is left as it is.

Outcome: verified — every gate row passes, AC-1 to AC-6 have a green test on real git, and the hand demonstration shows no orphan registration after a lock plus a deleted folder.
