<!-- devkit-stage tasks result=passed attempt=1 commit=fea36ea5efdf16350bcdb1b377d0d6453711f90b -->
# Tasks

Change: `refused-commit-auto-merge-budget` · Date: 2026-12-08 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `requirements.md`, `release.md`, `specs/change-coordination/spec.md`). Plan
base: the branch at `fea36ea5` (`origin/main` at `3784d582`). Script: `devkit-lite`. D-n, B-n and M-n
are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-budget`, with absolute
  paths. The implementer makes no design choice: every name, text and test is fixed in `design.md`; a
  case it does not settle stops the task and goes to the coordinator.
- Not edited: `plugins/openspec/hooks/deliver-check.mjs`, `delivery-row.mjs`, `guard.mjs`; in
  `change-loop.mjs` every line outside `passesBudgetHold` (new, after `detailOf`) and `hold` with its
  comment, `buildPart` (`refusedOff`), `sessionAction`, `ROWS` and the message tables included;
  `plugins/openspec/skills/ship-change/SKILL.md`; in `docs/openspec-flow.md` every line but the
  `**The token budget.**` paragraph; in `change-loop-next.test.mjs` every test but L-3's setup (moved
  into `refusedShip()`, its assertions unchanged); every file under `.compozy/`, `plugins/compozy/`,
  `plugins/core/` and `plugins/panel/`; `scripts/test-map.json`; `docs/adr/`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers
  an ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-budget <id>` (B-1 to B-8). Before moving L-3's
  setup, read its invariant, layer and suite in `design.md` ("Tests").
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never
  the whole suite. Run each gate as a background command of the tool, never with a shell `&`, with no
  other suite running on the machine (check `pgrep -fa "[s]cripts/test-suite.mjs"` first). A machine
  whose `/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`); a
  command below is written without that prefix. Save each run's output as printed under
  `openspec/changes/refused-commit-auto-merge-budget/proof/`, with every home path replaced by `$HOME`.
  Each selective gate part is its own `pass` row of `evidence.md`, its summary copying the run's
  `selected` lines and its `suite:` line (or naming the `proof/` file that holds them); a run that
  selected nothing reads `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `step-before-wait` | 1.1, 1.2, 1.4, 1.9, 2.9 |
| AC-2 | `other-rows-held` | 1.1, 1.2, 1.4, 1.9, 2.9 |
| AC-3 | `blocked-after` | 1.1, 1.2, 1.9, 2.9 |
| AC-4 | `under-cap-same` | 1.1, 1.2, 1.9, 2.9 |

## 1. The budget exception (phase 1)

- [x] 1.1 Tests first. In `plugins/openspec/hooks/change-loop-next.test.mjs`, right after refused-commit-auto-merge-on L-3, add the helpers of `design.md` ("Tests": `CAP_FILE`, `budgetAt`, `offRow`, `atBudget`, `handed`), move L-3's setup into `refusedShip()` as `design.md` says (L-3's assertions unchanged), and add B-1 to B-7; in `plugins/openspec/hooks/refused-commit.test.mjs`, right after refused-commit-auto-merge-on R-8, add B-8. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/refused-commit.test.mjs` fails with exactly B-1, B-4, B-7 and B-8 failing (each named in the output) and every other test of both files passing, L-3 included; output saved as `proof/red.txt` (its evidence row reads "pass: red on the base as the plan expects"). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 In `plugins/openspec/hooks/change-loop.mjs`, add `passesBudgetHold` after `detailOf` and its term and comment line in `hold`, as D-1 and D-2 say. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` passes, and `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` passes. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 In `docs/openspec-flow.md`, add the D-3 sentence to the `**The token budget.**` paragraph, right after "where `budget` is raised; the turn can then end.". Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/stage-models-spend.test.mjs` passes (B-8, change-budget AC-10, coordinator-loop-fixes AC-19 T139 and the paragraph order included) and `python3 scripts/check.py` exits 0.
- [x] 1.4 Run the mutations M1 to M4 of `design.md`, one at a time: apply it to `plugins/openspec/hooks/change-loop.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs`, record the failing tests' names, restore the code. Save `proof/mutations.txt` with one block per mutation (the edit, the command, the failing test names). Check: M1 turns B-1 and B-7 red, M2 turns B-2 and B-4 red, M3 turns B-3 and B-4 red, M4 turns B-4 red, and `git diff --stat` afterwards lists only the files of 1.1 to 1.3. (AC-1, AC-2)
- [x] 1.5 Tick the line `refused-commit-auto-merge-budget` of `openspec/roadmaps/train.md` (`- [ ]` becomes `- [x]`, nothing else on the line). Check: `grep -c '^- \[x\] refused-commit-auto-merge-budget ' openspec/roadmaps/train.md` prints 1 and `git diff openspec/roadmaps/train.md` shows one changed line.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1 to AC-4), output saved as `proof/gate-1.txt`.

## 2. Validation and evidence (phase 2)

- [x] 2.1 Run `openspec validate refused-commit-auto-merge-budget --type change --strict`, `claude plugin validate .` and `python3 scripts/gen-catalog.py --check`. Check: all three exit 0, their output saved as `proof/validate.txt`.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to AC-4). This is the evidence gate, run after the loop's merge of the base if one is due; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or
  the train's join), against `origin/main` as it is then: a sibling that took the next number first is
  read at that time, not in this plan.
- The archive syncs the delta into `openspec/specs/change-coordination/spec.md` (both modified
  requirements); the archive's `tick-roadmap` step finds the line already ticked by task 1.5.
