<!-- devkit-stage tasks result=passed attempt=1 commit=bfcb01abf5261d86a0466f39f34453aa6a0bd0d4 -->
# Tasks

Change: `refused-commit-auto-merge-test-archive-pr` · Date: 2026-12-08 · Owner: the owner · PRD / tech
spec: n/a (`proposal.md`, `design.md`, `requirements.md`, `release.md`, `specs/change-delivery/spec.md`).
Plan base: the branch at `bfcb01ab` (`origin/main` at `68a56f0f`). Script: `devkit-lite`. D-n, Q-n,
C-n and M-n are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-test-archive-pr`, with
  absolute paths. The implementer makes no design choice: every name, text and test is fixed in
  `design.md`; a case it does not settle stops the task and goes to the coordinator.
- Not edited: in `plugins/openspec/hooks/deliver-check.mjs` every line outside R0 of `nextStep` (its
  `import` lines, `digestPlan`, the train-number read of a record file name, `refusedCommits`,
  `collectState`, `archiveFacts`, `testArchiveFacts`, `archivePrFacts`, `archiveNext` and the other
  `disable-auto-merge` rows included); `change-loop.mjs`, `delivery-row.mjs`, `guard.mjs`,
  `merge-setup.mjs`; `docs/openspec-flow.md` and `plugins/openspec/skills/ship-change/SKILL.md`
  (design D-3); in `refused-commit.test.mjs` every existing test (only two import lines gain a name);
  every file under `.compozy/`, `plugins/compozy/`, `plugins/core/` and `plugins/panel/`;
  `scripts/test-map.json`; `docs/adr/`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers
  an ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-test-archive-pr <id>` (Q-1 to Q-4, C-1).
  Their invariant, layer and suite are in `design.md` ("Tests").
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never
  the whole suite. Run each gate as a background command of the tool, never with a shell `&`, with no
  other suite running on the machine (check `pgrep -fa "[s]cripts/test-suite.mjs"` first). A machine
  whose `/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`); a
  command below is written without that prefix. Save each run's output as printed under
  `openspec/changes/refused-commit-auto-merge-test-archive-pr/proof/`, with every home path replaced
  by `$HOME`. Each selective gate part is its own `pass` row of `evidence.md`, its summary copying the
  run's `selected` lines and its `suite:` line (or naming the `proof/` file that holds them); a run that
  selected nothing reads `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `test-archive-disabled` | 1.1, 1.2, 1.3, 2.9 |
| AC-2 | `default-first` | 1.1, 1.2, 1.3, 2.9 |
| AC-3 | `test-archive-not-read` | 1.1, 1.2, 1.3, 2.9 |
| AC-4 | `no-archive-same` | 1.1, 1.2, 2.9 |

## 1. The test-branch archive pull request (phase 1)

- [x] 1.1 Tests first. In `plugins/openspec/hooks/refused-commit.test.mjs`, add `archiving` to the import line of `./test-fixtures.mjs` and `TEST_PR` to the import line of `./delivery-models-fixtures.mjs`, then, right after refused-commit-auto-merge-on R-5 and before R-6, add the helpers of `design.md` ("Tests": `DEFAULT_ON`, `DEFAULT_OFF`, `TEST_ON`, `twoArchiveOf`) and Q-1 to Q-4 and C-1 as its table says. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` fails with exactly Q-1, Q-2 and C-1 failing (each named in the output) and every other test of the file passing, Q-3, Q-4 and R-1 to R-8 included; output saved as `proof/red.txt` (its evidence row reads "pass: red on the base as the plan expects"). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 In `plugins/openspec/hooks/deliver-check.mjs`, replace the two lines of R0 of `nextStep` that pick and test one pull request with the comment, `judged` and `open` of D-1 (the `disable-auto-merge` reason and fields and the `blocked` step unchanged). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs plugins/openspec/hooks/delivery-models-archive.test.mjs` passes, and `git diff --stat` lists only `deliver-check.mjs`, `refused-commit.test.mjs` and the change's own folder. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Run the mutations M1 to M5 of `design.md`, one at a time: apply it to R0 of `plugins/openspec/hooks/deliver-check.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`, record the failing tests' names, restore the code. Save `proof/mutations.txt` with one block per mutation (the edit, the command, the failing test names). Check: M1 turns Q-1, Q-2 and C-1 red, M2 turns Q-2 and C-1 red, M3 turns Q-3 and refused-commit-auto-merge-on R-3 red, M4 turns Q-3 and R-3 red, M5 turns Q-1 and Q-2 red, and `git diff` on `deliver-check.mjs` afterwards is the one 1.2 left. (AC-1, AC-2, AC-3)
- [x] 1.4 Tick the line `refused-commit-auto-merge-test-archive-pr` of `openspec/roadmaps/train.md` (`- [ ]` becomes `- [x]`, nothing else on the line). Check: `grep -c '^- \[x\] refused-commit-auto-merge-test-archive-pr ' openspec/roadmaps/train.md` prints 1 and `git diff openspec/roadmaps/train.md` shows one changed line.

## 2. Validation and evidence (phase 2)

- [x] 2.1 Run `openspec validate refused-commit-auto-merge-test-archive-pr --type change --strict`, `claude plugin validate .` and `python3 scripts/gen-catalog.py --check`. Check: all three exit 0, their output saved as `proof/validate.txt`.
- [x] 2.2 Run `python3 scripts/check.py`. Check: it prints `all checks passed` and exits 0.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-4). This is the evidence gate, the one selective gate of this change, run after the loop's merge of the base if one is due; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or
  the train's join), against `origin/main` as it is then: a sibling that took the next number first is
  read at that time, not in this plan.
- The archive syncs the delta into `openspec/specs/change-delivery/spec.md`; if
  `refused-commit-auto-merge-pr-mode` modifies the same requirement, the change archived later starts
  its delta from the text the earlier one synced (its merge of the base corrects it). The archive's
  `tick-roadmap` step finds the line already ticked by task 1.4.
