<!-- devkit-stage evidence result=passed attempt=2 commit=3f860d0223598902ef89fb725b97b3faa95d1eba -->
Commit: 3f860d0223598902ef89fb725b97b3faa95d1eba

# Evidence

Change: `push-after-refused-commit` · Date: 2026-12-06. Outcome: **verified**. Attempt 1 (at 70edd1e)
read `defect-found`: the `train head` row failed on T14. The fix is in the branch (commit 0ad28ace); the
step passed after it. The uncommitted work at verification is under `openspec/` only (the plan files, the
`proof/` files of the runs below and this file). The product files at this head (3f860d02) equal those of
0ad28ace, where the conductor ran the long gates: `git diff 0ad28ace HEAD -- . ':!openspec'` is empty;
the two commits between are merges of `origin/main` that changed only `openspec/` files and plan text.

## Verification

Paths under `proof/` are relative to this change's folder.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (task 1.4) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.txt` holds the 20 `selected` lines; `suite: 20 files, 1466 tests, 1466 pass, 0 fail, 133.9s, concurrency 6`; TMPDIR=/var/tmp, load 4.06 6.35 8.39 at start on 8 cores, 0 other suite runners |
| phase 2 (task 2.6) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-2.txt` holds the 57 `selected` lines; `suite: 57 files, 3735 tests, 3731 pass, 0 fail, 486.0s, concurrency 6` (4 skipped); TMPDIR=/var/tmp |
| evidence gate (task 3.4) | `node scripts/test-suite.mjs --own-files` | pass: run by the conductor at 0ad28ace (after the fix), the chain of task 3.4 exit 0; `proof/gate-3-after-fix.txt` holds the 75 `selected` lines, every file `pass` (none `FAIL` or `LEFT`); `suite: 75 files, 4740 tests, 4736 pass, 0 fail, 790.9s, concurrency 6`; TMPDIR=/var/tmp, load 0.94 1.18 3.08 at start and 5.91 7.04 5.86 at end on 8 cores. The earlier run at 70edd1e (`proof/gate-3.txt`, 74 `selected` lines, `suite: 74 files, 4637 tests, 4633 pass, 0 fail, 739.3s`) is history |
| check (tasks 1.4, 2.6, 3.4) | `python3 scripts/check.py` | train: proven by the train record |
| CompozyOS agents (task 3.4) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: in the chain of `proof/gate-3-after-fix.txt` at 0ad28ace; run again by the verifier at 3f860d02, exit 0, `21 CompozyOS agents are up to date` |
| catalog (task 3.4) | `python3 scripts/gen-catalog.py --check` | pass: in the chain of `proof/gate-3-after-fix.txt` at 0ad28ace; run again by the verifier at 3f860d02, exit 0 |
| marketplace (task 3.4) | `claude plugin validate .` | pass: `proof/gate-3-after-fix.txt` ends `Validation passed`, `exit 0`, at 0ad28ace |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt` (also `proof/train-head-after-fix.txt`) holds the 75 `selected` lines and `suite: 75 files, 4740 tests, 4736 pass, 0 fail, 760.8s, concurrency 6`; `proof/train-head-after-fix.json` reads `result` passed, exit 0, `head` 754e7d84, `numbered` `docs/adr/0048-push-after-refused-commit.md` to `docs/adr/0048-push-after-refused-commit.md`, no conflicts (base aef6857e, branch 0ad28ace) |

Also run by the verifier, outside the gate tasks, at 3f860d02: `openspec validate push-after-refused-commit --type change --strict`
answered `Change 'push-after-refused-commit' is valid` (exit 0); `python3 scripts/check.py` answered
`all checks passed` (exit 0); `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`
answered `suite: 1 files, 15 tests, 15 pass, 0 fail, 1.3s, concurrency 6`. The T-21 test alone
(`node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`, task 3.3a, run by the
conductor at 0ad28ace): `proof/roadmap-board.txt`, `suite: 1 files, 89 tests, 89 pass, 0 fail, 108.1s, concurrency 6`.

History of the `train head` step: its first run (at 70edd1e, base 2f9ea4b) failed, `suite: 74 files, 4637 tests, 4632 pass, 1 fail, 754.1s`,
on T14 of `refused-commit.test.mjs` ("ship-change stops on the refused commit, and the flow page says what holds it and who lifts the hold"):
on the simulated head the flow page's closing citation is numbered, and the test held only the slug form. Its output was in
`proof/train-head.txt` until the passing run replaced it; it is in git at commit 0ad28ace
(`git show 0ad28ace:openspec/changes/push-after-refused-commit/proof/train-head.txt`). Task 3.3a fixed it
(T14 holds the citation in both forms) and also T-21 of `roadmap-board.test.mjs`, which took a later record's
`Amended by` line below the 0042 and 0044 lines. The second run passed.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `refusal-leaves-a-marker`: on a missing trailer the commit agent writes `<git common dir>/devkit-refused/<full sha>` with each missing line, and neither pushes nor amends | Real runs R1 (two lines missing), R2, R3 and R7 answered `Outcome: refused`; each `proof/R<n>-marker.txt` names the full sha of the commit, R1's holds both lines in the block's order, none under `.git/worktrees/`. Their streams (`proof/run-R<n>.jsonl`) hold no `git push`, `--amend`, `git reset` or `pr create`; `proof/R1-remote.txt` leaves the origin branch at the config commit and `R1-reflog.txt` shows no amend entry. R6 (folder not writable) refused with `marker not written: ... Permission denied`, the declared limit. T12, T13 and T15 pass in the verifier's run at 3f860d02 of `refused-commit.test.mjs` | pass |
| AC-2 | `change-held-before-any-step`: while such a commit is unpushed and reachable from HEAD, the next step is `blocked`, before any other step, `verify` and `review` included | `proof/next-R1-en.json`, `next-R1-pt-BR.json` and `next-R2-en.json` end `blocked`, why `refused-commit`; the base's loop on the same state hands `conductor-task` (`next-R1-base.json`, `next-R2-base.json`). T6 (first row of `nextStep`) and T9 pass in the verifier's run at 3f860d02; T16, T17 (ahead of unit tests, taking a place and the merge check), T18 and the blocked-reason table test (T19) pass in `proof/gate-3-after-fix.txt`. Scope as `proposal.md` declares: the plan part and `accept-decisions` are not held | pass |
| AC-3 | `archive-held`: the same in the archive phase for a refused commit of the archive branch | R3: the marker names the archive branch's commit a1682cb; `proof/next-R3-en.json` from the archive worktree ends `blocked`, `refused-commit`; the base's loop ends `archive-failed` (`next-R3-base.json`). T7 passes in the verifier's run at 3f860d02 | pass |
| AC-4 | `push-support-held`: in a `two-prs` project the same for a refused commit of the support branch before `push-support` | R7: support-branch commit 9e2f830 refused and marked; `proof/R7-remote.txt` does not move the origin support branch to it; `next-R7-en.json` from the change worktree ends `blocked`, `refused-commit`, naming it; the base's loop ends `pr-problem` (`next-R7-base.json`). T8 passes in the verifier's run at 3f860d02 | pass |
| AC-5 | `stale-marker-ignored`: a marker of a commit on a remote, rewritten away or on another branch holds nothing, a test for each | T2 (on a remote), T3 (rewritten away) and T4 (another branch) pass in the verifier's run at 3f860d02. R5 (a) other branch, (b) no branch reaches it, (c) pushed: `proof/next-R5{a,b,c}-en.json` hand `conductor-task`, as the base's loop does, with the marker still there (`R5-marker.txt`). The setup of (a) and (b) deviates from design D-11 (`proof/checks.txt`) | pass |
| AC-6 | `message-says-what-and-which`: one plain line, in `pt-BR` and `en`, says what happened and which commit, with no recipe of commands | Read the `reply` of `proof/next-R1-en.json` and `next-R1-pt-BR.json`: each says in its language that the change stopped because the commit agent refused its commit 16861b1, which lacks a requested attribution line, so nothing is pushed, and that nothing more runs until it is sorted out; no command, no backtick, no line break. The R2, R3 and R7 replies name fe082ea, a1682cb and 9e2f830. T16 and the blocked-reason table test pass in `proof/gate-3-after-fix.txt` | pass |
| AC-7 | `accepted-commit-as-today`: a commit accepted with no marker gets the same steps as before | R4 (accepted, shipped, pushed) and R8 (attribution `none`, a hook rewrote the message, shipped): no marker (`R4-marker.txt`, `R8-marker.txt`); `next-R4-en.json` and `next-R8-en.json` hand `conductor-task`, as the base's loop does. T9 (the answer without a marker as before) passes in the verifier's run at 3f860d02 | pass |
| AC-8 | `three-files-alone`: `deliver-check.mjs` imports no file outside `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` that it did not import before | The diff of `deliver-check.mjs` from origin/main (aef6857e) to 3f860d02 adds and removes no `import` line. T10 (the three downloaded files, copied alone, hold) and T11 pass in the verifier's run at 3f860d02; `proof/1.3-real-git.txt` (task 1.3, `DEVKIT_SUITE_GIT=real` on `refused-commit.test.mjs` at phase 1) reads `suite: 1 files, 11 tests, 11 pass, 0 fail, 5.0s, concurrency 6` | pass |

## Notes on the runs

- Phase 1 gate, earlier red run (`proof/gate-1-red-TMPDIR-var-tmp-pafrc-tmp.txt`, `--concurrency=3`):
  `suite: 20 files, 1466 tests, 1452 pass, 14 fail, 249.8s, concurrency 3`, exit 1, `test-suite.test.mjs`
  `FAIL`. It used TMPDIR=/var/tmp/pafrc-tmp, too long for a run root, so run roots fell back to a full
  `/tmp`. The rerun of that file with TMPDIR=/var/tmp (`proof/gate-1-test-suite-rerun.txt`) still failed 2
  of 118 (the two map pins, `test-map-hub-links AC-4` and `fast-suite AC-8`); `proof/1.3a-pins.txt`
  (11 pass, exit 0) and the green `proof/gate-1.txt` follow it.
- Real runs R1 to R8: `proof/checks.txt` reads `conditions not met: 0`; every `proof/run-*.jsonl` result
  has an empty `permission_denials`. R5's setup deviates from design D-11, as the R5 row says.
- Devkit guard refusals during the real runs (`proof/checks.txt`; each blocked the whole command and
  nothing ran): (1) a setup commit of R3 written with `--no-verify`: the flag was dropped and D-11's
  command run; (2) R5's setup `git reset --hard HEAD~1`: not run and not run another way.
- During planning the guard refused the readiness reviewer an edit of a scratch `openspec/config.yaml`;
  the reviewer did not route around it.
- Known limits declared by the plan, not defects: a refusal whose marker cannot be written lives only in
  the agent's reply (R6, `next` not held); an auto-merge already enabled stays on.
- Not rerun by the verifier (the conductor's runs, 13 minutes each): the evidence gate and the train head
  step; their rows above rest on the files named.
- No UI, endpoint or deploy surface is touched; no preview was used.

Outcome: verified — every gate row passes (the check row by the train record), the train head step passed after the T14 fix, and AC-1 to AC-8 have proof.
