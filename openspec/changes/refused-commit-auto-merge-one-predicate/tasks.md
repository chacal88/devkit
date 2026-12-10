<!-- devkit-stage tasks result=passed attempt=1 commit=c6e21a64bc48ba0cc54699285adb22296dab1f1d -->
# Tasks

Change: `refused-commit-auto-merge-one-predicate` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: the branch at `c6e21a64` (`origin/main` at `fa134c42`). Script: `devkit-lite`. D-n, P-n and M-n are
the ids of `design.md`.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-one-predicate`, with absolute
  paths. The implementer makes no design choice: every name, line and test is fixed in `design.md`; a case it
  does not settle stops the task and goes to the coordinator.
- Edited: in `plugins/openspec/hooks/change-loop.mjs` only D-1's four new lines and the two lines D-2 and D-3
  replace; in `plugins/openspec/hooks/change-loop-next.test.mjs` only the new P block, added after B-7; one
  character of `openspec/roadmaps/train.md`. Not edited: every other line of `change-loop.mjs` (`hold`,
  `ROWS`, the message tables, `refusedStep` and the comments of lines 1164-1166 and 1545 included), every
  existing test (B-1 to B-7, L-1 to L-4, T16 to T18 included), `deliver-check.mjs`, `delivery-row.mjs`,
  `scripts/test-map.json`, `docs/`, `openspec/specs/`, and every file under `.compozy/`, `plugins/compozy/`,
  `plugins/core/` and `plugins/panel/`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an
  ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-one-predicate <id>` (P-1, P-2).
- A task whose check runs a test file starts with `Conductor:`: the conducting session runs it under the
  machine's slot, never the implementer. Run test files through `node scripts/test-suite.mjs <file> ...`,
  never bare `node --test`, and never the whole suite. Before any run, and again after it, check that
  `/var/tmp/devkit-suite/whole-suite.lock` does not exist and that `pgrep -fa "[s]cripts/test-suite.mjs"`
  prints nothing; while either holds, run no suite file at all. Run each gate as a background command of the
  tool, never with a shell `&`. A machine whose `/tmp` is short of room, or whose `TMPDIR` is too long for a
  socket path, runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`); a command below is written
  without that prefix.
- A file saved under `openspec/changes/refused-commit-auto-merge-one-predicate/proof/` keeps the extracted
  lines only: the run's `selected` lines, its `suite:` line, its exit line, and for a test-file run the names
  of the failing tests; never the raw log, and no home path (`grep -rlF "$HOME" openspec/changes/refused-commit-auto-merge-one-predicate/proof/`
  prints nothing). Each selective gate part is its own `pass` row of `evidence.md`, its command column the
  gate's literal command, its summary copying the run's `selected` lines and its `suite:` line (or naming the
  `proof/` file that holds them); a run that selected nothing reads `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `one-predicate` | 1.1, 1.2, 1.3, 1.4, 1.5, 2.9 |
| AC-2 | `both-sites-use-it` | 1.1, 1.2, 1.3, 1.4, 1.5, 2.9 |
| AC-3 | `no-behaviour-change` | 1.3, 1.4, 2.9 |

## 1. The predicate and its pin (phase 1)

- [x] 1.1 Tests first. In `plugins/openspec/hooks/change-loop-next.test.mjs`, right after the closing line of refused-commit-auto-merge-budget B-7 and before the merge-refused-commit-in-progress block comment, add the block of `design.md` ("Tests": the block comment, `OFF_CASES`, P-1, P-2) exactly as written there, with no new import. Check: `grep -c "^test('refused-commit-auto-merge-one-predicate P-" plugins/openspec/hooks/change-loop-next.test.mjs` prints 2 (the change's own P-1 and P-2, the only expected hits); `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop-next.test.mjs` shows 0 deleted lines; `node --check plugins/openspec/hooks/change-loop-next.test.mjs` exits 0 (a syntax check that runs no test). (AC-1, AC-2)
- [x] 1.2 Conductor: the red run. With the tests of 1.1 in place and `plugins/openspec/hooks/change-loop.mjs` as on the plan base (before 1.3; or, when 1.3 is already done, with its edit set aside: copy the file to the session's scratchpad, write the base's file with `git show c6e21a64:plugins/openspec/hooks/change-loop.mjs > plugins/openspec/hooks/change-loop.mjs`, run, copy the saved file back, and check that `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` reads `6	2` again), run `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs`. Check: it fails with exactly P-1 and P-2 failing (each named in the output) and every other test of the file passing, B-4, L-1 and L-2 included; the failing names, the `selected` line, the `suite:` line and the exit line saved as `proof/red.txt` (its evidence row reads "pass: red on the base as the plan expects"). (AC-1, AC-2)
- [x] 1.3 In `plugins/openspec/hooks/change-loop.mjs`, insert D-1's four lines after the end of `detailOf` and before `passesBudgetHold`'s comment, and replace the `passesBudgetHold` line (D-2) and the `refusedOff` line (D-3) with the lines `design.md` gives. Check: `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` reads `6	2`; `grep -n "'disable-auto-merge'" plugins/openspec/hooks/change-loop.mjs | grep "'refused-commit'"` prints one line, the `export const isRefusedCommitOff = ` line; `grep -c "isRefusedCommitOff(" plugins/openspec/hooks/change-loop.mjs` prints 2 (the two call sites; the definition line reads `isRefusedCommitOff = (`); `node --input-type=module -e "import('./plugins/openspec/hooks/change-loop.mjs').then((m) => console.log(m.isRefusedCommitOff('disable-auto-merge', 'refused-commit'), m.isRefusedCommitOff('disable-auto-merge', 'contract')))"` prints `true false` (an import, no test run). (AC-1, AC-2, AC-3)
- [x] 1.4 Conductor: the green run, after 1.3. Run `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`. Check: it exits 0, P-1, P-2, B-1 to B-7, L-1 to L-4 and T16 to T18 passing among the rest; its `selected` lines, `suite:` line and exit line saved as `proof/green.txt`. (AC-1, AC-2, AC-3)
- [x] 1.5 Conductor: the mutations M1, M2 and M3 of `design.md`, one at a time: apply it to `plugins/openspec/hooks/change-loop.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs`, record the failing tests' names, restore the code. Check: M1 turns exactly P-1, P-2, L-1, L-3, L-4, B-1, B-4 and B-7 red; M2 turns exactly P-2 red; M3 turns exactly P-2 red; after the last restore `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` reads `6	2` and `git status --short` lists no file but `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`, `openspec/roadmaps/train.md` and the change folder. Saved as `proof/mutations.txt`, one block per mutation (the edited line, the command, the failing test names, the exit line). (AC-1, AC-2)
- [x] 1.6 Tick the line `refused-commit-auto-merge-one-predicate` of `openspec/roadmaps/train.md` (`- [ ]` becomes `- [x]`, nothing else on the line). Check: `grep -c '^- \[x\] refused-commit-auto-merge-one-predicate ' openspec/roadmaps/train.md` prints 1 and `git diff --numstat origin/main -- openspec/roadmaps/train.md` reads `1	1`.

## 2. Validation and the evidence gate (phase 2)

- [x] 2.1 Run `openspec validate refused-commit-auto-merge-one-predicate --type change --strict`, `claude plugin validate .` and `python3 scripts/gen-catalog.py --check`. Check: all three exit 0; each command and its result line saved as `proof/validate.txt`.
- [x] 2.2 Run `python3 scripts/check.py`. Check: it prints `all checks passed` and exits 0; its own row in `evidence.md`.
- [x] 2.3 Conductor: right before the evidence gate, merge `origin/main` when it moved since the plan base, correcting `proposal.md`, `design.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to `change-loop.mjs` or `change-loop-next.test.mjs`, run the checks of 1.3 and 1.4 again. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3). This is the evidence gate, run after 2.3; its `selected` lines, `suite:` line and exit line saved as `proof/gate-2-own-files.txt`, its own `pass` row in `evidence.md`; `grep -rlF "$HOME" openspec/changes/refused-commit-auto-merge-one-predicate/proof/` prints nothing.

## Workflow follow-up

- No spec delta: `.openspec.yaml` sets `skip_specs: true`, so the archive syncs nothing into
  `openspec/specs/`; the archive's `tick-roadmap` step finds the line already ticked by task 1.6.
- No real run of a stage agent: the change alters no text an agent writes and no plan rule reacts to an
  agent's failure (CLAUDE.md's real-run rules do not apply).
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or the
  train's join), against `origin/main` as it is then.
- Archive the change after the review bench approves and the train merges it.
