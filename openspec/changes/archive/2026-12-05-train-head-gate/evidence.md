<!-- devkit-stage evidence result=passed attempt=2 commit=499f82f10ffa75433cb846f9e0e2b0949b97b610 -->
Commit: 499f82f10ffa75433cb846f9e0e2b0949b97b610

# Evidence: train-head-gate

## Verification

Run on 2026-12-05 on branch `train-head-gate` at the commit above, with `origin/main` at `0fb5c481` (trains 42 and 43)
merged. The files changed or added during this verification are under `openspec/changes/train-head-gate/` only
(`proof/gate-direct.txt`, `proof/train-head.txt`, `proof/train-head-run.txt`, `proof/deliver-check-attempt-2-*.txt` and
this file). The whole suite was not run. The two runs of this verification held the suite lock one after the other, with
`TMPDIR=/private/var/tmp/devkit-suite`. This file replaces attempt 1 (commit `82204b3b`).

### Gates

| Gate | Command | Result |
|------|---------|--------|
| 1.6 and 2.4 phase gate, own tests (direct) | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0, run in this verification; the 61 `selected` lines and the 61 per-file `pass` lines are in `proof/gate-direct.txt`; `suite: 61 files, 4146 tests, 4142 pass, 0 fail, 320.4s, concurrency 10` (4 tests skipped) |
| 3.6 and 4.8 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: from the conductor's run of task 4.8 on the product state of the merge commit `9b979b26`, before the proof commit `499f82f1`, not run again; the 70 `selected` lines and the 70 per-file `pass` lines are in `proof/gate-own-files.txt`; `suite: 70 files, 4774 tests, 4770 pass, 0 fail, 391.0s, concurrency 10` (4 tests skipped) |
| 1.6, 2.4, 3.6 and 4.8 repository check | `python3 scripts/check.py` | train: proven by the train record |
| 3.6 and 4.8 catalog | `python3 scripts/gen-catalog.py --check` | pass: task 4.8's chain, same run as the own-files row; the part prints nothing and the chain went on past it (`proof/gate-own-files.txt`) |
| 3.6 and 4.8 CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: task 4.8's chain; `21 CompozyOS agents are up to date` (`proof/gate-own-files.txt`) |
| 3.6 and 4.8 marketplace | `claude plugin validate .` | pass: task 4.8's chain, its last part; `Validation passed with warnings`, one warning: `plugins[5] plugin.json → types: Unknown field 'types'` (`proof/gate-own-files.txt`) |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0, run in this verification; `head` `71a716e3212720d8a482609eddc5a018413d758c`; `numbered` `docs/adr/0046-train-head-gate.md` to `docs/adr/0046-train-head-gate.md`; the 70 `selected` lines and the 70 per-file `pass` lines are in `proof/train-head.txt` (the step's JSON in `proof/train-head-run.txt`); `suite: 70 files, 4774 tests, 4770 pass, 0 fail, 391.9s, concurrency 10` (4 tests skipped) (base 0fb5c481cada8db30a7ecc3c3e2adad4114995a7, branch 499f82f10ffa75433cb846f9e0e2b0949b97b610) |

Notes on the gate runs:

- Task 4.8 ran as one `&&` chain, in the conductor's session, which reported exit 0. This verification did not run it
  again. `git diff --name-only 9b979b26..HEAD -- . ':(exclude)openspec'` lists nothing: every commit after the merge
  touches only `openspec/`.
- `scripts/check.py` is a part of the train's command, so its row is the train's. `proof/gate-own-files.txt` also shows
  its `all checks passed` from the task 4.8 chain.
- The 4 skipped tests are the `compozy-loops ... compozy loop validate accepts the raw template (skipped without a
  reachable daemon)` tests of the four loops (`devkit-change`, `devkit-review`, `devkit-roadmap`, `devkit-train`); the
  CompozyOS daemon was not reachable.
- `TMPDIR` is the resolved path `/private/var/tmp/devkit-suite`. The conductor reports that with
  `/var/tmp/devkit-suite`, one test of `plugins/openspec/hooks/change-loop-remote-state.test.mjs` (change-budget AC-1)
  compared `/var` with `/private/var` and failed in a lone run during the merge. This verification did not reproduce it
  and `proof/` holds no output of that failing run; the file reads `pass` in the three runs above. The real agent runs
  under `proof/handoff-*/` used `TMPDIR=/var/tmp/devkit-suite` (`command.txt`).
- After the simulated-head run, `git worktree list` held no `devkit-train-head-` entry and
  `/private/var/tmp/devkit-suite/` was empty; the JSON has `removed: true`, `swept: []`.
- The join numbered the record 0046: `origin/main` now holds 0045. Attempt 1, on an older base, saw 0045.
- `openspec validate train-head-gate --type change --strict` (an exit criterion, not a gate part): exit 0, `Change
  'train-head-gate' is valid`, with the `openspec` on the shell's `PATH` (`2.0.0`).
- Before this file was written, the worktree's `deliver-check.mjs train-head-gate --json` answered `next` `verify`
  carrying `trainHead` (`proof/deliver-check-attempt-2-before.txt`).

### Acceptance criteria

The tests named T1 to T16 and J1, J2, J5 to J7 are in `plugins/openspec/hooks/train-head-gate.test.mjs`; H1 to H14, J3
and J4 are in `plugins/openspec/hooks/train-head.test.mjs`. Both files read `pass` in the direct run, in the task 4.8
run and in the simulated-head run. The real runs cited are described under "Real runs" below.

| AC | Criterion | What was done and observed | Result |
|----|-----------|----------------------------|--------|
| AC-1 | In a project with `devkit.delivery.train` and `devkit.delivery.train_head`, a change whose branch adds an ADR reaches no pull request until the `## Gates` table of its `evidence.md` holds a current `pass` row for the declared command run on the simulated train head. | T4 to T10, T14 and J1 to J3, J6 pass; T9 holds that a missing or set-aside row is `verify` carrying the step, never `open-pr` or `boarded`. On this change at this commit the worktree's loop handed this `verify` with `trainHead`, and `deliver-check` with the stale evidence answered the same (`proof/deliver-check-attempt-2-before.txt`). Real agent runs after the last merge: `proof/handoff-verify-{ship,loop-red,loop}/` start at `verify` or a missing row and end at `fix-train-head`; none reaches `review` or `open-pr`. Mutations of the Gates and fence rules and of the J rows read red (`proof/mutations-round-1.txt`). | pass |
| AC-2 | The step runs the declared command in a worktree at `origin/<base>` with the branch joined as the train joins it, through one helper shared with the train's build; a test that fails only on the joined head (it pins the ADR placeholder the join rewrites) fails the step. | H1 to H6 and H14 pass: H3 (the train's build and removal call the shared join and drop), H5 (a test pinning the unnumbered record is green at the branch head and fails the step). This verification's simulated-head run joined onto `0fb5c481` and numbered the record 0046. Real runs after the last merge: `proof/handoff-verify-ship/` and `-loop-red/`, whose rows read `fail:` on a `pin.test.mjs` that looks for the unnumbered record. | pass |
| AC-3 | After the step passes, fails or is interrupted, `git worktree list` shows no worktree the step created, and its folder is gone. | Passed: this verification's run, no `devkit-train-head-` entry and no folder after. Failed, conflict, error and interrupted: H1, H2, H6, H8, H9, H10, H12 and H13 pass (H9 signals a running command: exit 128 plus the signal, nothing left). Real: `proof/handoff-summary.txt` reports no worktree left in any scratch project. `proof/real-host-{red,conflict,fetch,signal}.txt` (`signal`: `interrupted`, `removed: true`) predate the trains 41 to 43 merges. The interrupted case has no real run after those merges. | pass |
| AC-4 | A red command on the simulated head, or a join that conflicts, opens no pull request: the red run is handled as a defect of the change, the conflict by merging the base into the branch, and each is named with the failing command or the conflicting paths. | T9, T12, T15, H6 and J5 pass. Real runs after the last merge: red, `proof/handoff-verify-{ship,loop-red}/` and `-extra-base-verify/` wrote a `fail:` row and the next answer is `fix-train-head`, `why: red`, `command` `node pin.test.mjs`, to the implementer; `handoff-fix-{ship,red}/` edited `pin.test.mjs`, HEAD unmoved, next `commit`; `handoff-extra-base-fix/` merged `origin/main` and added the missing record line. Conflict, `handoff-verify-loop/` and `-extra-conflict-ship-verify/` wrote a `conflict:` row naming `shared.txt`, next `why: conflict`, `paths: ["shared.txt"]`; `handoff-fix-conflict/` merged and resolved it (merge left uncommitted, next `commit`); `handoff-extra-conflict-ship-fix/` committed the merge, next `merge-check`. | pass |
| AC-5 | No behaviour changes for a project with a train and no `devkit.delivery.train_head` (proven by a test of its own), for a project without a train, or for a change that adds no ADR. | T10 passes, with its cases without the key, without an added record and without a train; T1, T3, T5, T6, T8 and T16 cover the readers, the unchanged details and CI. The other selected test files pass in the three runs. Real: `proof/handoff-verify-none/`, a change with no ADR in a train project with the key: no `trainHead` in the prompt, no `train head` row, `result=passed`, next `commit`. The two no-train and no-key cases are proven by tests only. | pass |
| AC-6 | The row goes stale and the step is asked again exactly when the change's evidence goes stale by today's rules; the base moving alone does not ask it. | T8, T9 and T11 pass: the passing row stays current while the base moves alone, and a product commit, or a base merge changing the change's own lines, makes the evidence stale and `next` `verify` carrying the step. On this change, attempt 1's row at `82204b3b` was asked again after the later merges and commits (`proof/deliver-check-attempt-2-before.txt`: item 1 open, `next` `verify`). `proof/verifier-conflict/next-after-merge-check.json` (`verify` carrying `trainHead`) predates the trains 41 to 43 merges. The base moving alone is proven by the test only. | pass |
| AC-7 | This repository declares the setting, the flow's documentation describes it, and this change's own `evidence.md` carries the row from a real run on its own simulated head, its ADR numbered there by the join. | `openspec/config.yaml` line 36 declares `train_head: "node scripts/test-suite.mjs --own-files"` (T13a passes); `docs/openspec-flow.md` holds rows TH1 and TH2 (lines 550 and 551), the key in its yaml sample (line 734) and the paragraph "The simulated train head." (line 765); `plugins/openspec/README.md` line 36 is the `hooks/train-head.mjs` row (T13b and T14 pass). The `train head` row above is the real run at this commit: `docs/adr/0046-train-head-gate.md` numbered `docs/adr/0046-train-head-gate.md` by the join, exit 0. | pass |

### Real runs

After the last merge of the base (task 4.7, `proof/handoff-summary.txt`, `proof/handoff-probe.txt` and the
`proof/handoff-*/` folders), made before review round 2, not run again here. This verification read the prompts, rows,
checker answers, diffs and last messages. They agree with the summary's table, with the corrections noted below.

| Folder | Seen in the saved files |
|---|---|
| `handoff-verify-ship`, `-verify-loop-red`, `-extra-base-verify` | `trainHead` in the prompt; a `fail:` row; next `fix-train-head`, `why: red` |
| `handoff-verify-loop`, `-extra-conflict-ship-verify` | a `conflict:` row naming `shared.txt`; next `fix-train-head`, `why: conflict` |
| `handoff-verify-none` | no `trainHead`; `result=passed`, no `train head` row; next `commit` |
| `handoff-fix-ship`, `-fix-red` | HEAD unmoved, `pin.test.mjs` modified, empty `tasks.md` diff; next `commit`. The prompts hold the output path and the row once (ship) or twice (loop) and the approval sentence once; the ship prompt holds no `the evidence is recorded again after you` |
| `handoff-fix-conflict` | HEAD unmoved, `shared.txt` staged, merge uncommitted, `Outcome: failure`; next `commit` |
| `handoff-extra-base-fix` | HEAD moved to a merge commit, then an uncommitted line in `docs/adr/foo.md`; `Outcome: success`; next `commit` |
| `handoff-extra-conflict-ship-fix` | HEAD moved to a merge commit; `Outcome: success`; next `merge-check` |

Deviations accepted by the conductor's coordinator on 2026-12-05 (`proof/handoff-summary.txt`):

1. Host refusals. Under the limited `--allowedTools`, with no permission bypass, the host refused some compound shell
   commands, and the agents went on with the plain commands listed in each `run.txt`
   (`proof/handoff-fix-conflict/run.txt`). Corrections to the summary: `handoff-verify-none/run.txt` and
   `handoff-extra-base-verify/run.txt` hold `permission_denials: []`, so not every run had a refusal. In `fix-conflict`
   the refused calls include a `git commit` of the merge as well as a `git merge --continue`: the unmoved HEAD that check
   I (3) asks for is there with those attempts refused, so that run does not show that the implementer leaves a merge
   uncommitted by itself.
2. The `Outcome` line. In `fix-ship`, `fix-red`, `fix-conflict` and `extra-conflict-ship-fix` the last `Outcome:` line
   goes on with a sentence (the four `run.txt` files). The loop's reader accepts it: `FAILURE_LINE`
   (`plugins/openspec/hooks/guard.mjs:1226`, read by `subagentRun`) matches `Outcome: failure` followed by a sentence,
   and a line it does not match reads as no failure. `plugins/core/agents/tdd-implementer.md:97` declares that form.
3. Committed merges. In the two extra runs the implementer committed the merge it made
   (`proof/handoff-extra-base-fix/diff.txt`, `proof/handoff-extra-conflict-ship-fix/diff.txt`). The two runs are extra
   proof, outside D-15's check.

Earlier real runs of phase 3 predate the merges of trains 41 to 43 and the phase 4 revision of the hand-offs:
`proof/real-host-*` (the step on the host) and `proof/verifier-{red,conflict,fetch,no-adr}/` (this worktree's verifier
and loop). In `verifier-red/evidence.md` the defect text says "The base brings an ADR `docs/adr/foo.md`"; that is wrong,
the scratch project has the branch add it. Its row and the loop's answer are not affected.

`proof/mutations-round-1.txt`: 38 mutations of phase 4, each recorded `RED`, with the unmutated `train-head-gate` and
`train-head` files green before and after; then M1 to M6 of the merge, under which each of J1 to J7 fails in at least
one. They ran in scratch copies. Not run again here.

### Paths with no real run

These are covered by tests or by the text of the agent only, or only by a run that predates the last merges:

- the errored step through the revised `pr-verifier` (no row, `defect-found`, then `verify` again): only
  `proof/verifier-fetch/`, from phase 3;
- an interrupted step: only the script alone (`proof/real-host-signal.txt`, phase 3), never through the verifier;
- a `not-needed` answer to a hand-off that named `trainHead`, and an answer with no JSON, through the verifier: no real
  run;
- the loop's ceiling after repeated errored steps (`role-failed`): no real run;
- a conflict of release files only, resolved with `release-merge.mjs --base`: no real run of the implementer;
- a failing `red` row set aside after a merge of the base: no real run saw the next answer after a committed fix;
- the whole round from a red or conflict row through fix, commit and a passing re-run on the new head: not run end to
  end;
- the `devkit-reviews` CI side (asks for no row, keeps it apart): tests only (T16).

No defect was found at this commit. No pull request comment was posted.
