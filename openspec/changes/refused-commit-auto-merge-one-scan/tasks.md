<!-- devkit-stage tasks result=passed attempt=1 commit=a70b223f64c73b6250afa51241d5257d8c7c6f9e -->
# Tasks

Change: `refused-commit-auto-merge-one-scan` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: the branch at `a70b223f` (`origin/main` at `fa134c42`). Script: `devkit-lite`. D-n, O-n and M-n are
the ids of `design.md`.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-one-scan`, with absolute
  paths. The implementer makes no design choice: every name, line and test is fixed in `design.md`; a case it
  does not settle stops the task and goes to the coordinator.
- Edited: in `plugins/openspec/hooks/deliver-check.mjs` only D-1's ten new lines and D-2's comment line and
  the line it replaces; in `plugins/openspec/hooks/refused-commit.test.mjs` only the new O block, appended
  at the end of the file; one character of `openspec/roadmaps/train.md`. Not edited: every other line of
  `deliver-check.mjs` (`refusedCommits`, the early read, `readAutoMerge`, `deliveryOf`, `prFacts`,
  `nextStep` and the comments of lines 3798-3800 and 3814-3815 included), every existing test (T1 to T15,
  refused-marker-unwritable T1 to T8, R-1 to R-8, Q-1 to Q-4, C-1, P-1 to P-7 and B-8 included),
  `change-loop.mjs`, `scripts/test-map.json`, `docs/`, `openspec/specs/`, and every file under `.compozy/`,
  `plugins/compozy/`, `plugins/core/` and `plugins/panel/`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an
  ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-one-scan <id>` (O-1 to O-4).
- A task whose check runs a test file starts with `Conductor:`: the conducting session runs it under the
  machine's slot, never the implementer. Run test files through `node scripts/test-suite.mjs <file> ...`,
  never bare `node --test`, and never the whole suite. Before any run, and again after it, check that
  `/var/tmp/devkit-suite/whole-suite.lock` does not exist and that `pgrep -fa "[s]cripts/test-suite.mjs"`
  prints nothing; while either holds, run no suite file at all. Run each gate as a background command of the
  tool, never with a shell `&`. A machine whose `/tmp` is short of room, or whose `TMPDIR` is too long for a
  socket path, runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`); a command below is written
  without that prefix.
- A file saved under `openspec/changes/refused-commit-auto-merge-one-scan/proof/` keeps the extracted lines
  only: the run's `selected` lines, its `suite:` line, its exit line, and for a test-file run the names of
  the failing tests; never the raw log, and no home path (`grep -rlF "$HOME" openspec/changes/refused-commit-auto-merge-one-scan/proof/`
  prints nothing). Each selective gate part is its own `pass` row of `evidence.md`, its command column the
  gate's literal command, its summary copying the run's `selected` lines and its `suite:` line (or naming the
  `proof/` file that holds them); a run that selected nothing reads `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `one-scan-per-run` | 1.1, 1.2, 1.3, 1.4, 1.5, 2.9 |
| AC-2 | `same-narrowing` | 1.1, 1.3, 1.4, 1.5, 2.9 |
| AC-3 | `no-narrowing-scans-once` | 1.1, 1.4, 2.9 |
| AC-4 | `no-behaviour-change` | 1.3, 1.4, 1.5, 2.9 |

## 1. One scan per run (phase 1)

- [x] 1.1 Tests first. At the end of `plugins/openspec/hooks/refused-commit.test.mjs`, after the closing line of refused-commit-auto-merge-budget B-8, append the block of `design.md` ("Tests": the leading blank line, the block comment, `SCAN`, `counted`, O-1 to O-4) exactly as written there, with no new import. Check: `grep -c "^test('refused-commit-auto-merge-one-scan O-" plugins/openspec/hooks/refused-commit.test.mjs` prints 4 (the change's own O-1 to O-4, the only expected hits); `git diff --numstat origin/main -- plugins/openspec/hooks/refused-commit.test.mjs` reads `96	0`; `node --check plugins/openspec/hooks/refused-commit.test.mjs` exits 0 (a syntax check that runs no test). (AC-1, AC-2, AC-3)
- [x] 1.2 Conductor: the red run. With the block of 1.1 in place and `plugins/openspec/hooks/deliver-check.mjs` as on the plan base (before 1.3; or, when 1.3 is already done, with its edit set aside: copy the file to the session's scratchpad, write the base's file with `git show a70b223f:plugins/openspec/hooks/deliver-check.mjs > plugins/openspec/hooks/deliver-check.mjs`, run, copy the saved file back, and check that `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check.mjs` reads `12	1` again), run `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`. Check: it fails with exactly O-1 and O-4 failing (each named in the output; O-1's message shows `scans` 2 against 1, O-4's that `heldOnHead` is not a function) and every other test of the file passing, O-2, O-3, P-4 and P-5 included (O-2 and O-3 are green at the base by design); the failing names, the `selected` line, the `suite:` line and the exit line saved as `proof/red.txt` (its evidence row reads "pass: red on the base as the plan expects"). (AC-1)
- [x] 1.3 In `plugins/openspec/hooks/deliver-check.mjs`, insert D-1's ten lines after the blank line that follows `refusedCommits`' closing brace and before the comment of `ownDiffPaths`, and replace the narrowing line of `collectState` with D-2's two lines. Check: `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check.mjs` reads `12	1`; `grep -c "refusedCommits(root" plugins/openspec/hooks/deliver-check.mjs` prints 2 (the definition and the early read; 3 at the base); `grep -c "heldOnHead(" plugins/openspec/hooks/deliver-check.mjs` prints 2 (the definition and the narrowing line); `node --input-type=module -e "import('./plugins/openspec/hooks/deliver-check.mjs').then((m) => console.log(typeof m.heldOnHead, m.heldOnHead('.', [], null).length))"` prints `function 0` (an import, no test run). (AC-1, AC-2, AC-4)
- [x] 1.4 Conductor: the green runs, after 1.3. Run `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`, then the same file on real git with `env DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` (one command, a plain redirect if its output is kept). Check: both exit 0, O-1 to O-4, P-1 to P-7, C-1 and every T test passing among the rest; each run's `selected` line, `suite:` line and exit line saved as `proof/green.txt`, one block per run, the second marked real git. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.5 Conductor: the mutations M1 to M4 of `design.md`, one at a time: apply it to `plugins/openspec/hooks/deliver-check.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`, record the failing tests' names, restore the code. Check: M1 turns exactly O-1 red; M2 turns exactly O-2 and refused-commit-auto-merge-pr-mode P-5 red; M3 turns exactly O-4 red; M4 turns exactly O-4 red; after the last restore `git diff --numstat origin/main -- plugins/openspec/hooks/deliver-check.mjs` reads `12	1` and `git status --short` lists no file but `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/refused-commit.test.mjs`, `openspec/roadmaps/train.md` and the change folder. Saved as `proof/mutations.txt`, one block per mutation (the edited line, the command, the failing test names, the exit line). (AC-1, AC-2, AC-4)
- [x] 1.6 Tick the line `refused-commit-auto-merge-one-scan` of `openspec/roadmaps/train.md` (`- [ ]` becomes `- [x]`, nothing else on the line). Check: `grep -c '^- \[x\] refused-commit-auto-merge-one-scan ' openspec/roadmaps/train.md` prints 1 and `git diff --numstat origin/main -- openspec/roadmaps/train.md` reads `1	1`.

## 2. Validation and the evidence gate (phase 2)

- [ ] 2.1 Run `openspec validate refused-commit-auto-merge-one-scan --type change --strict`, `claude plugin validate .` and `python3 scripts/gen-catalog.py --check`. Check: all three exit 0; each command and its result line saved as `proof/validate.txt`.
- [ ] 2.2 Run `python3 scripts/check.py`. Check: it prints `all checks passed` and exits 0; its own row in `evidence.md`.
- [ ] 2.3 Conductor: right before the evidence gate, merge `origin/main` when it moved since the plan base, correcting `proposal.md`, `design.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to `deliver-check.mjs` or `refused-commit.test.mjs`, run the checks of 1.3 and 1.4 again. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3, AC-4). This is the evidence gate, run after 2.3; its `selected` lines, `suite:` line and exit line saved as `proof/gate-2-own-files.txt`, its own `pass` row in `evidence.md`; `grep -rlF "$HOME" openspec/changes/refused-commit-auto-merge-one-scan/proof/` prints nothing.

## Workflow follow-up

- No spec delta: `.openspec.yaml` sets `skip_specs: true`, so the archive syncs nothing into
  `openspec/specs/`; the archive's `tick-roadmap` step finds the line already ticked by task 1.6.
- No real run of a stage agent: the change alters no text an agent writes, no `nextStep` or `decide` step,
  and no plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or the
  train's join), against `origin/main` as it is then.
- Archive the change after the review bench approves and the train merges it.
