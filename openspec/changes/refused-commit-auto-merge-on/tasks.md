<!-- devkit-stage tasks result=passed attempt=1 commit=2b166980e5f74133dcfe85c673e39508f0c0db08 -->
# Tasks

Change: `refused-commit-auto-merge-on` · Date: 2026-12-07 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `design.md`, `requirements.md`, `release.md`, `specs/change-delivery/spec.md`,
`specs/change-coordination/spec.md`). Plan base: the branch at `2b166980` (`origin/main` at `9d6ed0cc`).
Script: `devkit-lite`. D-n, R-n, L-n and M-n are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `refused-commit-auto-merge-on`, with absolute
  paths. The implementer makes no design choice: every name, text and test is fixed in `design.md`; a
  case it does not settle stops the task and goes to the coordinator.
- Not edited: `plugins/openspec/hooks/delivery-row.mjs`, `guard.mjs`, `merge-setup.mjs`,
  `flow-check.mjs`; in `deliver-check.mjs` every line outside R0 of `nextStep` (its `import` lines,
  `refusedCommits`, `collectState`, `prFacts`, `archiveNext` and the other `disable-auto-merge` rows
  included); in `change-loop.mjs` every line outside `buildPart`, the message tables and `ROWS`
  included; the `## Stops` section of `ship-change/SKILL.md`; every file under `.compozy/`,
  `plugins/compozy/`, `plugins/core/` and `plugins/panel/`; `scripts/test-map.json`.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers
  an ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `refused-commit-auto-merge-on <id>` (R-1 to R-8, L-1, L-2). Before
  editing push-after-refused-commit T6 or T14, read their invariant, layer and suite in `design.md`
  ("Tests that pin the old behaviour").
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never
  the whole suite. Run each gate as a background command of the tool, never with a shell `&`, with no
  other suite running on the machine, and save its output as printed under
  `openspec/changes/refused-commit-auto-merge-on/proof/`. Each selective gate part is its own `pass`
  row of `evidence.md`, its summary copying the run's `selected` lines and its `suite:` line (or naming
  the `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `disable-when-held` | 1.1, 1.2, 1.5, 2.9 |
| AC-2 | `blocked-when-off` | 1.1, 1.2, 1.5, 2.9 |
| AC-3 | `archive-pr` | 1.1, 1.5, 2.9 |
| AC-4 | `no-pr-no-step` | 1.1, 1.5, 2.9 |
| AC-5 | `next-carries-it` | 1.3, 1.4, 1.5, 2.9 |

## 1. The checker's rule and the loop's step (phase 1)

- [x] 1.1 In `plugins/openspec/hooks/deliver-check.mjs`, rewrite R0 of `nextStep` as D-1 and D-2 say (the `disable-auto-merge` branch with its reason, `number`, `why`, `sha`, `refused`; the `blocked` reason and fields unchanged), and in `plugins/openspec/hooks/refused-commit.test.mjs` add R-1 to R-5 and edit push-after-refused-commit T6 as `design.md` says (its `disable-auto-merge` case expects the new step; its `verify` and `review` cases keep `blocked`). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs` passes. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 In `plugins/openspec/hooks/refused-commit.test.mjs`, add R-6 on `mergeReady()` of `plugins/openspec/hooks/deliver-check-fixtures.mjs`: a new commit above `refs/remotes/origin/feat` with a marker, `pr-view` answering an `autoMergeRequest`, then `null`; `nextStep(collectState(...))` gives `disable-auto-merge` with `number` 12, then `blocked` with `why` `refused-commit`, and the marker holds the same bytes. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` passes. (AC-1, AC-2)
- [x] 1.3 In `plugins/openspec/hooks/change-loop.mjs`, add `refusedOff` to `buildPart` as D-3 says, and in `plugins/openspec/hooks/change-loop-next.test.mjs` add L-1 and L-2 beside push-after-refused-commit T16 to T18 (left as they are). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/change-loop-post-merge.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` passes. (AC-5)
- [x] 1.4 Edit the `disable-auto-merge` row of `plugins/openspec/skills/ship-change/SKILL.md` and, in `docs/openspec-flow.md`, the `**Attribution.**` paragraph, the merge-mode `**Steps**` bullet and one Troubleshooting row, with the exact texts of D-5; edit the pinned Attribution text of push-after-refused-commit T14 to D-5's words (the `## Stops` assertion unchanged), and add R-8, all in `plugins/openspec/hooks/refused-commit.test.mjs`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs` passes and `python3 scripts/check.py` exits 0. (AC-5)
- [x] 1.5 Run the mutations M1 to M7 of `design.md`, one at a time: apply it to `deliver-check.mjs` or `change-loop.mjs`, run the test file of the tests it names through `node scripts/test-suite.mjs`, record the red tests' names, restore the code. Save `proof/mutations.txt` with one block per mutation (the edit, the command, the failing test names). Check: every R and L test of 1.1 to 1.3 is red under at least one mutation, and `git diff` on the two code files is the one 1.1 and 1.3 left. (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1 to AC-5), output saved as `proof/gate-1.txt`.

## 2. The record and the evidence (phase 2)

- [x] 2.1 (provisional: pending the owner's word) Once the owner's own message accepts the ADR 0048 edit, edit `docs/adr/0048-push-after-refused-commit.md` as D-6 says (the `Amended by change` header line with his date and words verbatim, the dated Note under `## Context`, the mitigated bullet in place of the second known limit), and add R-7 to `plugins/openspec/hooks/refused-commit.test.mjs`. Without that message this task stays unticked and nothing else waits for it. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` passes (R-7 and refused-marker-unwritable T11 included) and `python3 scripts/check.py` exits 0.
- [x] 2.2 Run `openspec validate refused-commit-auto-merge-on --type change --strict` and `claude plugin validate .`. Check: both exit 0, their output saved as `proof/validate.txt`.
- [ ] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to AC-5). This is the evidence gate, run after the loop's merge of the base if one is due; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or
  the train's join), against `origin/main` as it is then: a sibling that took the next number first is
  read at that time, not in this plan.
- If task 2.1 does not get the owner's word before the review, the same commit that leaves it out
  drops the ADR sentence of `release.md`'s Repository line and says so in `proposal.md`.
- Archive this change after `refused-marker-unwritable` is archived (D-7): its delta of
  `change-delivery` starts from that change's text. The archive syncs both deltas into
  `openspec/specs/change-delivery/spec.md` and `openspec/specs/change-coordination/spec.md`.
- The archive's `tick-roadmap` step ticks the line `refused-commit-auto-merge-on` of
  `openspec/roadmaps/train.md`.
- Known limit to the retro: a change's pull request in `pr` mode without a train is not read for
  auto-merge, so an auto-merge the owner enabled there by hand stays on while a refused commit is held.
