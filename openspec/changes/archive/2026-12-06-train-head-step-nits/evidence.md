<!-- devkit-stage evidence result=passed attempt=1 commit=0341fe60405b96c11f889bd385097880c1a9fe83 -->
Commit: 0341fe60405b96c11f889bd385097880c1a9fe83

# Evidence

## Verification

Change `train-head-step-nits`, verified at `0341fe60` (the only uncommitted file was `openspec/changes/train-head-step-nits/proof/real-git.txt`, under `openspec/`). No test suite was re-run in this verification: the gate rows below read the saved outputs under `openspec/changes/train-head-step-nits/proof/`, each of which ends with `exit 0` and lists every test file with the status `pass` (no `FAIL` or `LEFT` file). Re-run here: `python3 scripts/check.py` (`all checks passed`), `openspec validate train-head-step-nits --type change --strict` (valid), `grep -n "'prune'" plugins/openspec/hooks/train-head.mjs` (no line, exit 1) and `git diff --name-only origin/main...HEAD` (outside the change folder only `docs/openspec-flow.md`, `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/train-head-gate.test.mjs`, `plugins/openspec/hooks/train-head.mjs` and `plugins/openspec/hooks/train-head.test.mjs`, the scope of task 2.5).

`devkit.delivery.train` on `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, and this change does not touch the key: the gate part `python3 scripts/check.py` is proven by the train record (it also passed in both gate outputs and in this verification). This change adds no decision record, so no `train head` row is owed and the hand-off named no `trainHead`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: `openspec/changes/train-head-step-nits/proof/gate-1.txt` holds the `tier: direct` line and the 6 `selected` lines (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` by `train-head.test.mjs`; `train-head-gate.test.mjs` by `train-head.mjs`; `train-head.test.mjs` by `train-head.mjs, train-head.test.mjs`), each file `pass`; `suite: 6 files, 521 tests, 521 pass, 0 fail, 94.0s, concurrency 3` |
| 1.8 | `python3 scripts/check.py` | train: proven by the train record |
| 2.6 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: `openspec/changes/train-head-step-nits/proof/gate-2.txt` holds the 64 `selected` lines (by `docs/openspec-flow.md`, `deliver-check.mjs`, `train-head.mjs` and the two test files), each of the 64 files `pass`; `suite: 64 files, 4482 tests, 4482 pass, 0 fail, 1425.4s, concurrency 3` |
| 2.6 | `python3 scripts/check.py` | train: proven by the train record |
| real git, the step's two test files | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: `openspec/changes/train-head-step-nits/proof/real-git.txt` (files named, so no `selected` lines), `train-head-gate.test.mjs` and `train-head.test.mjs` both `pass`; `suite: 2 files, 113 tests, 113 pass, 0 fail, 45.3s, concurrency 3`; run with concurrency 3 as the output records |

Red before green (tasks 1.1 and 2.1):

- `openspec/changes/train-head-step-nits/proof/red-1.txt`: `train-head.test.mjs` before the fix fails exactly H8's dirty case and H15 to H19; `suite: 1 files, 39 tests, 33 pass, 6 fail, 68.6s, concurrency 3`.
- `openspec/changes/train-head-step-nits/proof/red-2.txt`: `train-head-gate.test.mjs` before the fix fails exactly AC-4 T1 and AC-7 T14 (T2 and T3 pin today's behaviour and pass); `suite: 1 files, 74 tests, 72 pass, 2 fail, 3.2s, concurrency 3`.

H15 to H19 are the real-process tests of the step's failure paths: each runs the real `plugins/openspec/hooks/train-head.mjs` as a child process on a real git repository (`realGit(t)`), sends it real signals where the case calls for them, and checks the exit, the JSON and that no worktree is left.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A run refused by the dirty check or the fetch still removes the worktree of a dead run (`swept` lists it). | `train-head-gate H15 a run refused by the dirty check or the fetch still sweeps a dead run's worktree` (real process, real git): red in `proof/red-1.txt`, pass in `proof/gate-1.txt`, `proof/gate-2.txt` and `proof/real-git.txt`. Both `H8` cases (the dirty refusal's JSON now with `swept: []`, and the fetch refusal) pass in the same three runs. | pass |
| AC-2 | A signal during the join ends the run `interrupted` with exit 128 + n, whatever the join answered, and leaves no worktree. | `train-head-gate H16 a signal during a join that conflicts, errs or cannot add its worktree ends the run interrupted` (real process, SIGTERM sent through a `post-checkout` hook): red in `proof/red-1.txt`, pass in `proof/gate-1.txt`, `proof/gate-2.txt` and `proof/real-git.txt`. | pass |
| AC-3 | The cleanup removes the run's own worktree and runs no repository-wide `git worktree prune`: another live run's registered worktree stays. | `train-head-gate H17 the cleanup keeps another run's registered worktree whose folder is gone` (real process, real git): red in `proof/red-1.txt`, pass in `proof/gate-1.txt`, `proof/gate-2.txt` and `proof/real-git.txt`. `grep -n "'prune'" plugins/openspec/hooks/train-head.mjs` prints nothing at `0341fe60`. | pass |
| AC-4 | A failing `train head` row is set aside as missing when the diff since its recorded `branchHead` touches only `openspec/`, and kept when it touches any other path or nothing changed; one test per side. | `train-head-step-nits AC-4 T1 a failing row is set aside when the branch changed only openspec/ since the run` (red in `proof/red-2.txt`, then pass), `train-head-step-nits AC-4 T2 a failing row is read as written when the branch also changed a path outside openspec/` and `train-head-step-nits AC-4 T3 a failing row is read as written when nothing but the run's own evidence changed`: all three pass in `proof/gate-2.txt` (fake git) and `proof/real-git.txt` (real git); the T8 and T9 cases pinning `setAside: 'merged-base'` pass in the same runs. | pass |
| AC-5 | A command that traps SIGTERM is killed after a grace period and the run ends `interrupted`, nothing left. | `train-head-gate H18 a command that traps SIGTERM is killed after the grace period` (real process; the fixture `trap.mjs` ignores SIGTERM, grace 200 ms through `DEVKIT_TRAIN_HEAD_KILL_GRACE_MS`): red in `proof/red-1.txt` (it ran 31.1 s, the 30-second bound), pass in `proof/gate-1.txt`, `proof/gate-2.txt` and `proof/real-git.txt` (1.2 s to 1.6 s). | pass |
| AC-6 | A command ended by a signal the step did not receive is recorded `error` (exit 3) naming the signal, not `failed`. | `train-head-gate H19 a command ended by a signal the step did not receive is an error naming the signal` (real process; the commands `kill -KILL $$` and `kill -TERM $$`): red in `proof/red-1.txt`, pass in `proof/gate-1.txt`, `proof/gate-2.txt` and `proof/real-git.txt`. | pass |
| AC-7 | A `train head` row whose summary holds `\|` reads by its last cell (`pass`, `red`, `conflict`), not as missing. | `train-head-step-nits AC-7 T14 a train head row whose summary holds an escaped pipe reads by its last cell` (`trainHeadRow` on `pass`, `fail` and `conflict` rows holding `\|`, and an unterminated row): red in `proof/red-2.txt`, pass in `proof/gate-2.txt` and `proof/real-git.txt`. | pass |
