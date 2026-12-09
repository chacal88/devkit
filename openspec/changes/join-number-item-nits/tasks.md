<!-- devkit-stage tasks result=passed attempt=1 commit=d11a3186184542dc1d28259eef7e748c04310c93 -->
# Tasks

Change: `join-number-item-nits` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: the branch at `d11a3186` (`main` at `9b2e752c`, `train-join-passes-train-number` merged in at
`64efce55`). Script: `devkit-lite`. D-n, N1, N2, S1 to S3 and R-n are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `join-number-item-nits`, with absolute paths. The
  implementer makes no design choice: every name, text and test is fixed in `design.md`; a case it does not
  settle stops the task and goes to the coordinator.
- Edited, and in each file only the parts named: `plugins/openspec/hooks/deliver-check.mjs` (`itemGivenBack`'s
  train comparison line and the comment above the function, D-2); `plugins/openspec/hooks/release-merge.test.mjs`
  (a new section at the end, after R4); `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (a new
  section at the end, after T38).
- Not edited: `plugins/openspec/hooks/release-merge.mjs` (N1 pins its guard as it is), `digestPlan` and the
  refused-commit auto-merge rule of `deliver-check.mjs` and `dropHead` and `sweepHeads` of
  `plugins/openspec/hooks/train-head.mjs` (other sessions edit them, design.md R-1), every line the stacked
  change `train-join-passes-train-number` brought, and `scripts/test-map.json`: no test file is added or moved,
  and both edited test files are already mapped (`release-merge.test.mjs` as the `direct` entry of
  `release-merge.mjs`, `delivery-train-after-citations.test.mjs` in the `files` entry of `deliver-check.mjs`),
  so the map needs no edit.
- No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the
  release (ADR 0034).
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never the whole
  suite. Run each gate as a background command of the tool, never with a shell `&`, with no other suite running
  on the machine. Save the raw output outside the repository; a file under
  `openspec/changes/join-number-item-nits/proof/` holds extracted lines only: a first line
  `# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and `suite:` lines and a last line
  `# exit <code>`, with the home folder written `~`, and no host name, user name or other project's name.
- Each selective gate part is its own `pass` row of `evidence.md`, its summary copying the run's `selected` lines
  and its `suite:` line, or naming the `proof/` file that holds them; a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 3.3 |
| AC-2 | 2.1, 2.2, 2.3, 2.5, 3.3 |
| AC-3 | 1.1, 2.2, 2.4, 3.2, 3.3 |

## 1. The join's guard (phase 1)

- [ ] 1.1 In `plugins/openspec/hooks/release-merge.test.mjs`, add the section "join-number-item-nits: the give-back leaves another change's item (N1)" at the file's end, after R4, with its invariant comment, `OTHER_ITEM` and N1, exactly as design.md "N1" gives them. N1 pins today's behaviour, so it is green on arrival; its red half is 1.2. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-merge.test.mjs` passes, N1, T18 to T21 and R1 to R4 among the passing tests; the `suite:` line saved as `proof/green-1.txt`. (AC-1, AC-3)
- [ ] 1.2 Scratch-edit red run S1 of design.md: drop ` || written.id !== id` from line 528 of `plugins/openspec/hooks/release-merge.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/release-merge.test.mjs`, record the failing names, restore the file. Save `proof/red-seams.txt` with one block for S1 (the edit in one line, the command, the failing names, the `suite:` line). Check: the failing tests are exactly N1 (T18 to T21 pass), and `git status --short -- plugins/openspec/hooks/release-merge.mjs` prints nothing. (AC-1)
- [ ] 1.3 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1); its `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt`, its own `pass` row in `evidence.md`.

## 2. The null check of the own-commit rule (phase 2)

- [ ] 2.1 Red: in `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`, add the section "join-number-item-nits: a train record with no number has no train (N2)" at the file's end, after T38, with its invariant comment, `NO_DIGITS_RECORD`, `acceptingItems` and N2, exactly as design.md "N2" gives them. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs` fails, and its failing tests are exactly N2, on its first assertion `an item that names a train` (T30 to T38 and D1 pass); the failing name and the `suite:` line saved as `proof/red-2.txt`. (AC-2)
- [ ] 2.2 In `plugins/openspec/hooks/deliver-check.mjs`, replace line 2818 of `itemGivenBack` and the comment above the function by the texts of D-2, nothing else. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs plugins/openspec/hooks/release-merge.test.mjs` passes, N2, T30 to T38, D1, N1 and T18 to T21 among the passing tests. (AC-2, AC-3)
- [ ] 2.3 Scratch-edit red runs S2 and S3 of design.md, one at a time, as 1.2: S2 restores line 2818 to its `Number(null)` form, S3 drops `item.train !== null && ` from the D-2 line, each run with `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs`, the file restored after each. Append the two blocks to `proof/red-seams.txt`. Check: S2 reddens exactly N2; S3 reddens N2, T31, T33 and T38; `git diff --stat -- plugins/openspec/hooks/deliver-check.mjs` is the one 2.2 left. (AC-2)
- [ ] 2.4 The scope check (R-1). Check: `git diff --name-only d11a3186` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/release-merge.test.mjs`, `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` and `openspec/changes/join-number-item-nits/`; `git diff --quiet d11a3186 -- plugins/openspec/hooks/release-merge.mjs plugins/openspec/hooks/train-head.mjs plugins/openspec/hooks/train-loop.mjs scripts/test-map.json docs/openspec-flow.md` exits 0; `git diff -U0 d11a3186 -- plugins/openspec/hooks/deliver-check.mjs` shows hunks only inside lines 2809-2818 of the plan base (the comment of `itemGivenBack` and its train line; none in `digestPlan`, in the refused-commit auto-merge rule or in `trainOwnAccepts`); `git diff -U0 d11a3186 -- plugins/openspec/hooks/release-merge.test.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs` shows only added lines after the last line of each file at the plan base (1788 and 1135). (AC-3)
- [ ] 2.5 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-2, AC-3); its `selected` and `suite:` lines saved as `proof/gate-2-own-files-direct.txt`, its own `pass` row in `evidence.md`.

## 3. Validation and the evidence gate (phase 3)

- [ ] 3.1 Run `openspec validate join-number-item-nits --type change --strict` and `claude plugin validate .`. Check: both exit 0, their output (extracted lines) saved as `proof/validate.txt`.
- [ ] 3.2 Conductor: right before the evidence gate, merge `origin/main` into the branch when it moved since the plan base. The stack: once `train-join-passes-train-number` has landed on `origin/main`, its commits are already in this branch and the merge is clean; if it has not landed, the merge brings only the base's other commits. Correct `proposal.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to an own file (a parallel session's edit of `deliver-check.mjs`, R-1), run the checks of 2.2 and 2.4 again (2.4 against `origin/main` in place of `d11a3186` once the stack has landed), and when it joined a rule of the branch with one of the base into one condition, add a test for each side before the review. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0. (AC-3)
- [ ] 3.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate join-number-item-nits --type change --strict` green (AC-1, AC-2, AC-3). This is the evidence gate, run after 3.2; the selective part's `selected` and `suite:` lines saved as `proof/gate-3-own-files.txt`, its own `pass` row in `evidence.md`; `grep -rlF "$HOME" openspec/changes/join-number-item-nits/proof/` prints nothing.

## Workflow follow-up

- No `train head` row: the branch adds no decision record, so `deliver-check` asks for no simulated-head run
  (ADR 0046 decision 1).
- No real run outside the suite: the change alters no agent's output and no plan rule reacts to an agent's
  failure; N1 runs the join as a process on a real repository and N2 the own-commit rule on a real train
  worktree.
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or the
  train's join), against `origin/main` as it is then.
- Archive the change after the review bench approves and the train merges it.
