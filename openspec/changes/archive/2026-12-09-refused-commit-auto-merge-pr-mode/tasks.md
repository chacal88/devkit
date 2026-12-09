<!-- devkit-stage tasks result=passed attempt=1 commit=cd68dc4a5c333b2345cd1fd9c071fd1f79c56215 -->
# Tasks

Change: `refused-commit-auto-merge-pr-mode` · Date: 2026-12-09 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `requirements.md`, `release.md`, `specs/change-delivery/spec.md`). Plan base:
the branch at `cd68dc4a` (`origin/main` at `68a56f0f`). Script: `devkit-lite`. D-n, P-n, L-n and M-n are
the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-pr-mode`, with absolute
  paths. The implementer makes no design choice: every name, text and test is fixed in `design.md`; a
  case it does not settle stops the task and goes to the coordinator.
- Not edited: in `plugins/openspec/hooks/deliver-check.mjs` every line outside the three places of
  `collectState` that D-1 names (its `import` lines, `nextStep` and its R0, `digestPlan`, the
  train-number read of a record file name, `refusedCommits`, `deliveryOf`, `findChangePr`, `fetchPr`,
  `buildReport` and `archiveReport` included); `change-loop.mjs`, `delivery-row.mjs`, `guard.mjs`,
  `merge-setup.mjs`; `docs/openspec-flow.md` and `plugins/openspec/skills/ship-change/SKILL.md` (design
  D-3); `docs/adr/` (design D-4); in `refused-commit.test.mjs` every existing test but the one label of
  refused-commit-auto-merge-on R-3 (two import lines gain names); in `change-loop-next.test.mjs` every
  existing test; every file under `.compozy/`, `plugins/compozy/`, `plugins/core/` and `plugins/panel/`;
  `scripts/test-map.json`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers
  an ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-pr-mode <id>` (P-1 to P-7, L-4). Their
  invariant, layer and suite are in `design.md` ("Tests").
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never
  the whole suite. Run the gate as a background command of the tool, never with a shell `&`, with no
  other suite running on the machine (check `pgrep -fa "[s]cripts/test-suite.mjs"` first). A machine
  whose `/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`); a
  command below is written without that prefix. Save each run's output under
  `openspec/changes/refused-commit-auto-merge-pr-mode/proof/` as extracted lines only (CONTRIBUTING.md):
  a first line `# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and
  `suite:` lines and a last line `# exit <code>`, with the home folder written `~`. The selective gate is
  its own `pass` row of `evidence.md`, its summary copying the run's `selected` lines and its `suite:`
  line (or naming the `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `pr-mode-disabled` | 1.1, 1.2, 1.3, 2.9 |
| AC-2 | `pr-mode-off-blocked` | 1.1, 1.2, 1.3, 2.9 |
| AC-3 | `pr-mode-no-refused-same` | 1.1, 1.2, 1.3, 2.9 |
| AC-4 | `merge-and-train-same` | 1.1, 1.2, 1.3, 2.9 |

## 1. The pr-mode read (phase 1)

- [x] 1.1 Tests first. In `plugins/openspec/hooks/refused-commit.test.mjs`, add `shipRepo` and `archiving` to the import line of `./test-fixtures.mjs` and `driveToReady`, `PR_FIELDS` and `MERGE_FIELDS` to the import line of `./deliver-check-fixtures.mjs`; reword the label `'no autoMerge key (pr mode)'` of refused-commit-auto-merge-on R-3 to `'no autoMerge key (an auto-merge not read)'` (nothing else of R-3 changes); then, after refused-commit-auto-merge-on R-8 at the end of the file, add the helpers of `design.md` ("Tests": `ON`, `viewFields`, `changeReads`, `prModeChange`) and P-1 to P-7 as its table says (P-4 and P-5 take `(t)` and call `realGit(t)` first). In `plugins/openspec/hooks/change-loop-next.test.mjs`, right after refused-commit-auto-merge-on L-3, add L-4 as the table says. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs` fails with exactly P-1, P-2, P-4 and L-4 failing (each named in the output) and every other test of the two files passing, P-3, P-5, P-6, P-7, R-1 to R-8 and L-1 to L-3 included; output saved as `proof/red.txt` (its evidence row reads "pass: red on the base as the plan expects"). (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 In `plugins/openspec/hooks/deliver-check.mjs`, make the three edits of D-1 in `collectState`: the comment, `refusedEarly` and `readAutoMerge` after `const merge = ship === 'merge';`; `mergeFields: readAutoMerge(refusedEarly)` in the `deliveryOf` call; `const refused = two && postMerge && refusedEarly.length ? refusedCommits(root, ['HEAD']) : refusedEarly;` with its comment kept, and `readAutoMerge(refused)` as the condition of `prFacts`'s spread. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/delivery-models-support.test.mjs` passes, and `git diff --stat` lists only `deliver-check.mjs`, `refused-commit.test.mjs`, `change-loop-next.test.mjs` and the change's own folder, with `git diff plugins/openspec/hooks/deliver-check.mjs` inside `collectState` only. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Run the mutations M1 to M8 of `design.md`, one at a time: apply it to `collectState` in `plugins/openspec/hooks/deliver-check.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs` (for M8, `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs`), record the failing tests' names, restore the code. Save `proof/mutations.txt` with one block per mutation (the edit, the command, the failing test names). Check: M1 turns P-1, P-2 and P-4 red; M2 turns P-1, P-2, P-4 and L-4 red; M3 turns P-6 red; M4 turns P-4 red; M5 turns P-5 red; M6 turns P-3 and P-5 red; M7 turns P-7 and refused-commit-auto-merge-on R-6 red; M8 turns "delivery-train P3 fields: with the key a trunk project asks the merge fields and can see auto-merge on; without it, today's" red; and `git diff` on `deliver-check.mjs` afterwards is the one 1.2 left. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.4 Tick the line `refused-commit-auto-merge-pr-mode` of `openspec/roadmaps/train.md` (`- [ ]` becomes `- [x]`, nothing else on the line). Check: `grep -c '^- \[x\] refused-commit-auto-merge-pr-mode ' openspec/roadmaps/train.md` prints 1 and `git diff openspec/roadmaps/train.md` shows one changed line.

## 2. Validation and evidence (phase 2)

- [x] 2.1 Run `openspec validate refused-commit-auto-merge-pr-mode --type change --strict`, `claude plugin validate .` and `python3 scripts/gen-catalog.py --check`. Check: all three exit 0, their output saved as `proof/validate.txt`.
- [x] 2.2 Run `python3 scripts/check.py`. Check: it prints `all checks passed` and exits 0.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-4). This is the evidence gate, the one selective gate of this change, run after the loop's merge of the base; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- The base is merged before the evidence gate (2.9). PR 515 (`refused-commit-auto-merge-test-archive-pr`)
  edits R0 of `nextStep` and modifies the same requirement "A commit the commit agent refused holds the
  delivery checker"; this change touches no line of R0. At that merge the delta
  `specs/change-delivery/spec.md` is re-copied from the requirement as the base then holds it: from
  `openspec/specs/change-delivery/spec.md` when PR 515's archive has synced it, else from PR 515's own
  delta `openspec/changes/refused-commit-auto-merge-test-archive-pr/specs/change-delivery/spec.md` when
  that change is merged and not yet archived; this change's edits (the sentence on the `pr`-mode read,
  the example of "A pull request that is not open, or an auto-merge not read" and the four scenarios of
  design D-5) are applied again on that text. The re-copy is a plan revision (the planner, readiness and
  the owner's approval), and the same commit corrects every line number `proposal.md`, `design.md` and
  `tasks.md` state that the merge moved (CLAUDE.md).
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or
  the train's join), against `origin/main` as it is then.
- The archive syncs the delta into `openspec/specs/change-delivery/spec.md`. The archive's
  `tick-roadmap` step finds the line already ticked by task 1.4.
- ADR 0048's Consequences example "a change's in `pr` mode without a train" becomes historical (design
  D-4); an amendment, if the owner asks one, is a plan revision, not a task here.
