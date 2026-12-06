<!-- devkit-stage evidence result=failed attempt=1 commit=70edd1e451c5166ae776876012bafdae56d39f1a -->
Commit: 70edd1e451c5166ae776876012bafdae56d39f1a

# Evidence

Change: `push-after-refused-commit` · Date: 2026-12-05. Outcome: **defect-found** (the `train head` row
fails; AC-1 to AC-8 pass at the change's own head). The uncommitted work at verification was under
`openspec/` only (`tasks.md`, `proof/gate-3.txt`, `proof/train-head.txt`, this file).

## Verification

Paths under `proof/` are relative to this change's folder.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (task 1.4) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.txt` holds the 20 `selected` lines; `suite: 20 files, 1466 tests, 1466 pass, 0 fail, 133.9s, concurrency 6`; TMPDIR=/var/tmp, run before the commit of phases 1 and 2 and the base merge |
| phase 2 (task 2.6) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-2.txt` holds the 57 `selected` lines; `suite: 57 files, 3735 tests, 3731 pass, 0 fail, 486.0s, concurrency 6` (4 skipped); TMPDIR=/var/tmp, run before the commit of phases 1 and 2 and the base merge |
| evidence gate (task 3.4) | `node scripts/test-suite.mjs --own-files` | pass: at 70edd1e, run by the conductor; `proof/gate-3.txt` holds the 74 `selected` lines; `suite: 74 files, 4637 tests, 4633 pass, 0 fail, 739.3s, concurrency 6` (4 skipped), all 74 files `pass`; the chain of task 3.4 exits 0; TMPDIR=/var/tmp, load 1.94 2.81 4.62 at start and 4.91 6.74 6.15 at end on 8 cores |
| check (tasks 1.4, 2.6, 3.4) | `python3 scripts/check.py` | train: proven by the train record |
| CompozyOS agents (task 3.4) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: run alone by the verifier at 70edd1e, exit 0, `21 CompozyOS agents are up to date` |
| catalog (task 3.4) | `python3 scripts/gen-catalog.py --check` | pass: run alone by the verifier at 70edd1e, exit 0 |
| marketplace (task 3.4) | `claude plugin validate .` | pass: run alone by the verifier at 70edd1e, exit 0, `Validation passed` |
| train head | `node scripts/test-suite.mjs --own-files` | fail: push-after-refused-commit T14 ship-change stops on the refused commit, and the flow page says what holds it and who lifts the hold (`plugins/openspec/hooks/refused-commit.test.mjs`); `suite: 74 files, 4637 tests, 4632 pass, 1 fail, 754.1s, concurrency 6`, output in `proof/train-head.txt` (base 2f9ea4b, branch 70edd1e) |

Also run by the verifier, outside the gate tasks: `openspec validate push-after-refused-commit --type change --strict`
answered `Change 'push-after-refused-commit' is valid`; `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`
at 70edd1e answered `suite: 1 files, 15 tests, 15 pass, 0 fail, 1.2s, concurrency 6` (T14 passes at the
branch's own head).

How the `train head` row was recorded: the conductor ran the step at 70edd1e and reported it failed
with one test. `proof/train-head.txt` holds the declared command's output; the step's JSON, which it
prints on stdout, was not among the files, so the result `failed` (exit 1) is taken from that report and
the output, and the two shas are reconstructed, not read from the JSON. Branch: the committed head,
70edd1e. Base: the step reads `origin/main` after its own fetch at the start; the reflog has
`origin/main` at 2f9ea4b7 from 23:06:04 to 23:31:31, and the output file was last written at 23:39:43
after a 754 s suite, so the run started before the ref moved. `origin/main` is now f46dd08d (train 57),
past the base the run used.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `refusal-leaves-a-marker`: on a missing trailer the commit agent writes `<git common dir>/devkit-refused/<full sha>` with each missing line, and neither pushes nor amends | Real runs R1 (two lines missing), R2, R3 and R7 answered `Outcome: refused`; each `proof/R<n>-marker.txt` names the full sha of the commit, R1's holds both lines in the block's order, none under `.git/worktrees/`. Their streams (`proof/run-R<n>.jsonl`) hold no `git push`, `--amend`, `git reset` or `pr create`; `proof/R1-remote.txt` leaves the origin branch at the config commit and `R1-reflog.txt` shows no amend entry. R6 (folder not writable) refused with `marker not written: ... Permission denied`, the declared limit. T12, T13 and T15 pass in the verifier's run of `refused-commit.test.mjs` | pass |
| AC-2 | `change-held-before-any-step`: while such a commit is unpushed and reachable from HEAD, the next step is `blocked`, before any other step, `verify` and `review` included | `proof/next-R1-en.json`, `next-R1-pt-BR.json` and `next-R2-en.json` end `blocked`, why `refused-commit`; the base's loop on the same state hands `conductor-task` (`next-R1-base.json`, `next-R2-base.json`). T6 (first row of `nextStep`) and T9 pass in the verifier's run; T16, T17 (ahead of unit tests, taking a place and the merge check), T18 and the blocked-reason table test (T19) pass in `proof/gate-3.txt`. Scope as `proposal.md` declares: the plan part and `accept-decisions` are not held | pass |
| AC-3 | `archive-held`: the same in the archive phase for a refused commit of the archive branch | R3: the marker names the archive branch's commit a1682cb; `proof/next-R3-en.json` from the archive worktree ends `blocked`, `refused-commit`; the base's loop ends `archive-failed` (`next-R3-base.json`). T7 passes in the verifier's run | pass |
| AC-4 | `push-support-held`: in a `two-prs` project the same for a refused commit of the support branch before `push-support` | R7: support-branch commit 9e2f830 refused and marked; `proof/R7-remote.txt` does not move the origin support branch to it; `next-R7-en.json` from the change worktree ends `blocked`, `refused-commit`, naming it; the base's loop ends `pr-problem` (`next-R7-base.json`). T8 passes in the verifier's run | pass |
| AC-5 | `stale-marker-ignored`: a marker of a commit on a remote, rewritten away or on another branch holds nothing, a test for each | T2 (on a remote), T3 (rewritten away) and T4 (another branch) pass in the verifier's run. R5 (a) other branch, (b) no branch reaches it, (c) pushed: `proof/next-R5{a,b,c}-en.json` hand `conductor-task`, as the base's loop does, with the marker still there (`R5-marker.txt`). The setup of (a) and (b) deviates from design D-11 (`proof/checks.txt`) | pass |
| AC-6 | `message-says-what-and-which`: one plain line, in `pt-BR` and `en`, says what happened and which commit, with no recipe of commands | Read the `reply` of `proof/next-R1-en.json` and `next-R1-pt-BR.json`: each says in its language that the change stopped because the commit agent refused its commit 16861b1, which lacks a requested attribution line, so nothing is pushed, and that nothing more runs until it is sorted out; no command, no backtick, no line break. The R2, R3 and R7 replies name fe082ea, a1682cb and 9e2f830. T16 and the blocked-reason table test pass in `proof/gate-3.txt` | pass |
| AC-7 | `accepted-commit-as-today`: a commit accepted with no marker gets the same steps as before | R4 (accepted, shipped, pushed) and R8 (attribution `none`, a hook rewrote the message, shipped): no marker (`R4-marker.txt`, `R8-marker.txt`); `next-R4-en.json` and `next-R8-en.json` hand `conductor-task`, as the base's loop does. T9 (the answer without a marker as before) passes in the verifier's run | pass |
| AC-8 | `three-files-alone`: `deliver-check.mjs` imports no file outside `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` that it did not import before | The diff of `deliver-check.mjs` from the merge base 2f9ea4b7 to 70edd1e adds and removes no `import` line. T10 (the three downloaded files, copied alone, hold) and T11 pass in the verifier's run; `proof/1.3-real-git.txt` (task 1.3, `DEVKIT_SUITE_GIT=real` on `refused-commit.test.mjs` at phase 1) reads `suite: 1 files, 11 tests, 11 pass, 0 fail, 5.0s, concurrency 6` | pass |

## Defect: T14 fails on the simulated train head

- What: `push-after-refused-commit T14` pins the end of the `**Attribution.**` paragraph of
  `docs/openspec-flow.md` (line 236) with the literal `(ADR [push-after-refused-commit]).`
  (`plugins/openspec/hooks/refused-commit.test.mjs`, test at line 232, assertion at line 236).
- Why: the join numbers the change's ADR and rewrites the citation in the document. Test files are
  outside the rewritten paths (`TEST_PATHSPEC_EXCLUDES` in `deliver-check.mjs`), so the test keeps the
  unnumbered slug and no longer matches. It passes on the branch and fails on the train's head.
- Reproduce: `node plugins/openspec/hooks/train-head.mjs --output <file>` from the change's checkout
  (`proof/train-head.txt`, `AssertionError` under T14). Shorter check by the verifier at 70edd1e:
  applying `rewriteCitations(line, 'push-after-refused-commit', '0047', 'docs/openspec-flow.md')` (an
  example number) to that paragraph turns an `endsWith` of the unnumbered citation from true to false.

## Notes on the runs

- Phase 1 gate, earlier red run (`proof/gate-1-red-TMPDIR-var-tmp-pafrc-tmp.txt`, `--concurrency=3`, one
  other suite runner at start): `suite: 20 files, 1466 tests, 1452 pass, 14 fail, 249.8s, concurrency 3`,
  exit 1, `test-suite.test.mjs` `FAIL`. It used TMPDIR=/var/tmp/pafrc-tmp, too long for a run root, so
  run roots fell back to `/tmp`, which the conductor reports was full. The rerun of that file with
  TMPDIR=/var/tmp (`proof/gate-1-test-suite-rerun.txt`) still failed 2 of 118: the two map pins
  (`test-map-hub-links AC-4`, `fast-suite AC-8`). `proof/1.3a-pins.txt` (11 pass, exit 0) and the green
  `proof/gate-1.txt` follow it.
- Real runs R1 to R8: `proof/checks.txt` reads `conditions not met: 0`; every `proof/run-*.jsonl` result
  has an empty `permission_denials`. Head under test 2011fab6; 70edd1e is the commit of the runs' proof.
  R5's setup deviates as above, and the scratch origin's `main` was set to the worktree's `origin/main`.
- Devkit guard refusals during the real runs (`proof/checks.txt`; each blocked the whole command and
  nothing ran): (1) a setup commit of R3 written with `--no-verify`, a flag design D-11 does not have:
  the flag was dropped and D-11's command run; (2) R5's setup `git reset --hard HEAD~1` of D-11: not run
  and not run another way; R5 (a) and (b) were built by adding the refused commit to a fresh clone.
- During planning, as reported by the conductor: the guard refused the readiness reviewer an edit of a
  scratch `openspec/config.yaml`, and the reviewer did not route around it.
- Known limits declared by the plan, not defects: a refusal whose marker cannot be written lives only in
  the agent's reply (R6, `next` not held); an auto-merge already enabled stays on.
- No UI, endpoint or deploy surface is touched; no preview was used.

Outcome: defect-found — T14 fails on the simulated train head, where the ADR citation it pins is numbered.
