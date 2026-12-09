<!-- devkit-stage tasks result=passed attempt=1 commit=a35bfd12e4d79b254c7763a0e2e4e41d52a2ff15 -->
# Tasks

Change: `train-join-passes-train-number` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md),
[specs/delivery-train/spec.md](specs/delivery-train/spec.md)). Plan base: the branch at `a35bfd12` (`main` at
`9b2e752c`). Script: `devkit-lite`. D-n, R1 to R4, P1 to P3, T30, D1, S1 to S7 and R-n are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `train-join-passes-train-number`, with absolute paths.
  The implementer makes no design choice: every name, text and test is fixed in `design.md`; a case it does
  not settle stops the task and goes to the coordinator.
- Edited, and in each file only the parts named: `plugins/openspec/hooks/release-merge.mjs` (the header
  comment, `USAGE`, `parseArgs`, `numberRelease`'s options and its `train` read with the comment above it, and
  the `numberRelease` call of `main` that joins, `merging: true`); `plugins/openspec/hooks/train-head.mjs`
  (`joinHead` and its comment); `plugins/openspec/hooks/train-loop.mjs` (`build`, its comment, and `make` in
  `departTrain`); `plugins/openspec/hooks/release-merge.test.mjs` (a new section at the end);
  `plugins/openspec/hooks/train-head.test.mjs` (a new section at the end);
  `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (T30 and its comment, D1 right after it);
  `docs/openspec-flow.md` (line 297).
- Not edited: `plugins/openspec/hooks/deliver-check.mjs` (another session edits `digestPlan` and the
  refused-commit auto-merge rule; its `Number(null)` read is the next change's), the `written.id !== id` guard
  of `release-merge.mjs` (the next change's), `onHead`, `dropHead` and `sweepHeads` of `train-head.mjs`
  (another session edits the last two, design.md R-1), and `scripts/test-map.json`: no test file is added or
  moved, and every edited test file is already mapped (`release-merge.mjs` to `release-merge.test.mjs`,
  `train-head.mjs` and `train-loop.mjs` to `train-head.test.mjs`, `train-loop.mjs` to
  `delivery-train-after-citations.test.mjs`, all `direct`), so the map needs no edit.
- No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries
  the release (ADR 0034).
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never the
  whole suite. Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine. Save the raw output outside the repository; a file under
  `openspec/changes/train-join-passes-train-number/proof/` holds extracted lines only: a first line
  `# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and `suite:` lines and a last
  line `# exit <code>`, with the home folder written `~`, and no host name, user name or other project's name.
- Each selective gate part is its own `pass` row of `evidence.md`, its summary copying the run's `selected`
  lines and its `suite:` line, or naming the `proof/` file that holds them; a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 2.1, 2.3, 2.6, 2.7, 3.3 |
| AC-2 | 1.1, 1.2, 1.3, 1.4, 2.4, 3.3 |
| AC-3 | 2.1, 2.2, 2.5, 2.7, 3.3 |
| AC-4 | 2.1, 2.3, 2.7, 3.3 |
| AC-5 | 2.1, 2.5, 3.3 |

## 1. The join's option (phase 1)

- [ ] 1.1 Red: in `plugins/openspec/hooks/release-merge.test.mjs`, add the section "train-join-passes-train-number: the join's --train (R1 to R4)" at the file's end, after T21, with its invariant comment, the `trainRun` helper and R1, R2, R3 and R4, as design.md "The join's option" says. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-merge.test.mjs` fails, and its failing tests are exactly R1, R2, R3 and R4 (T10 to T13 and every other test pass); the failing names and the `suite:` line saved as `proof/red-1.txt`. (AC-2)
- [ ] 1.2 In `plugins/openspec/hooks/release-merge.mjs`, add `--train` to `parseArgs` and `USAGE` (D-1), the `train` option of `numberRelease`, its new `train` read and comment, and `train: opts.train` in the join's call of `main` (D-2), and the header lines of D-2. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/release-merge.test.mjs` passes, `train-join-number-item T10`, `T11`, `T12` and `T13` among the passing tests unchanged (no `--train`: the branch read as before, no environment variable read). (AC-2)
- [ ] 1.3 Scratch-edit red runs S1, S2, S3 and S4 of design.md, one at a time: apply the edit to `release-merge.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/release-merge.test.mjs`, record the failing names, restore the file. Save `proof/red-seams.txt` with one block per seam (the edit in one line, the command, the failing names, the `suite:` line). Check: each seam reddens at least the tests design.md names for it, and `git diff --stat -- plugins/openspec/hooks/release-merge.mjs` is the one 1.2 left. (AC-2)
- [ ] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-2); its `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt`, its own `pass` row in `evidence.md`.

## 2. The departure and the shared join (phase 2)

- [ ] 2.1 Red: in `plugins/openspec/hooks/train-head.test.mjs`, add the section "P1 to P3: the train's number reaches the join" at the file's end, after S1, with its invariant comment, `NONE_ADR`, P1, P2 and P3; in `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`, rewrite T30's name, comment and item assertion and add D1 right after it, as design.md "`joinHead` and the simulated head" and "The departure" say. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs` fails, and its failing tests are exactly P1, T30 and D1 (P2, P3 and every other test pass: no join gets `--train` yet); the failing names and the `suite:` line saved as `proof/red-2.txt`. (AC-1, AC-3, AC-4, AC-5)
- [ ] 2.2 In `plugins/openspec/hooks/train-head.mjs`, give `joinHead` its `train` option, the `--train` spread and the comment of D-3; `onHead` stays as it is. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` passes, P1, P2 and P3 among the passing tests. (AC-3)
- [ ] 2.3 In `plugins/openspec/hooks/train-loop.mjs`, give `build` its `train` parameter and comment, and have `make` pass `n` (D-4); the base check's `build` call keeps its four arguments. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs plugins/openspec/hooks/train-head.test.mjs` passes, T30, D1 and `train-head-gate H3` among the passing tests. (AC-1, AC-4)
- [ ] 2.4 Write D-7 in `docs/openspec-flow.md` line 297. No test pins the replaced words: `grep -rn "joins detached\|writes none\|--merge <rev> \[--json\]" --include=*.test.mjs plugins scripts` prints nothing; `plugins/openspec/hooks/delivery-train-after.test.mjs` line 522 pins `` `release-merge\.mjs --merge <rev>` `` in the delivery-train section, which is not edited. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` passes; `python3 scripts/check.py` exits 0. (AC-2)
- [ ] 2.5 Scratch-edit red runs S5, S6 and S7 of design.md, one at a time, as 1.3: S5 in `train-head.mjs` (`joinHead`), S6 in `train-loop.mjs` (`make` passes no `n`: the proof of AC-5), S7 in `train-head.mjs` (`onHead`'s call given `train: 1`), each run with `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/delivery-train-after-citations.test.mjs`, the file restored after each. Append the three blocks to `proof/red-seams.txt`. Check: S5 reddens P1, T30 and D1; S6 reddens T30 and D1; S7 reddens P3; `git diff --stat -- plugins/openspec/hooks/train-head.mjs plugins/openspec/hooks/train-loop.mjs` is the one 2.2 and 2.3 left. (AC-3, AC-5)
- [ ] 2.6 The scope check (R-1). Check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside the seven files of the working rules and `openspec/changes/train-join-passes-train-number/`; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/deliver-check.mjs` exits 0; `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.mjs` shows hunks only inside `joinHead` and its comment (none in `onHead`, `dropHead`, `forgetOwnWorktree` or `sweepHeads`); `git diff -U0 origin/main -- plugins/openspec/hooks/release-merge.mjs` shows hunks only in the header comment, `USAGE`, `parseArgs`, `numberRelease`'s signature and `train` read, and the join's call in `main` (none at the `written.id !== id` guard); `git diff -U0 origin/main -- plugins/openspec/hooks/train-loop.mjs` shows hunks only in `build`, its comment and `make`. (AC-1)
- [ ] 2.7 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1, AC-3, AC-4); its `selected` and `suite:` lines saved as `proof/gate-2-own-files-direct.txt`, its own `pass` row in `evidence.md`.

## 3. Validation and the evidence gate (phase 3)

- [ ] 3.1 Run `openspec validate train-join-passes-train-number --type change --strict` and `claude plugin validate .`. Check: both exit 0, their output (extracted lines) saved as `proof/validate.txt`.
- [ ] 3.2 Conductor: right before the evidence gate, merge `origin/main` into the branch when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to an own file (the parallel session's edits of `train-head.mjs` or `deliver-check.mjs`, R-1), run the checks of 1.2, 2.2, 2.3 and 2.6 again, and when it joined a rule of the branch with one of the base into one condition, add a test for each side before the review. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 3.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-join-passes-train-number --type change --strict` green (AC-1, AC-2, AC-3, AC-4, AC-5). This is the evidence gate, run after 3.2; the selective part's `selected` and `suite:` lines saved as `proof/gate-3-own-files.txt`, its own `pass` row in `evidence.md`; `grep -rlF "$HOME" openspec/changes/train-join-passes-train-number/proof/` prints nothing.

## Workflow follow-up

- No `train head` row: the branch adds no decision record, so `deliver-check` asks for no simulated-head run
  (ADR 0046 decision 1).
- No real run outside the suite: the change alters what a script writes, not what an agent writes, and no plan
  rule reacts to an agent's failure. The requirement's "real departure on a sample repository" is T30 and D1,
  `train.depart` on a scratch project on real git, then `devkit-reviews --ci` on its worktree.
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or the
  train's join), against `origin/main` as it is then.
- Archive the change after the review bench approves and the train merges it.
