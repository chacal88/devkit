<!-- devkit-stage tasks result=passed attempt=1 commit=aa6d6b0b1fefc1ff132e4abd9d027a4445f98e1d -->
# Tasks

Change: `train-head-output-extracted-lines` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md),
[specs/delivery-train/spec.md](specs/delivery-train/spec.md)). Plan base: the branch at `aa6d6b0b` (`main` at
`3784d582`). Script: `devkit-lite`. D-n, H11a to H11c, O1 to O7, M1 to M5 and R-n are the ids of `design.md`.

## Working rules

- Work only in this change's own worktree, on branch `train-head-output-extracted-lines`, with absolute paths.
  The implementer makes no design choice: every name, text and test is fixed in `design.md`; a case it does
  not settle stops the task and goes to the coordinator.
- Edited: `plugins/openspec/hooks/train-head.mjs` (only its header comment, its constants, the two new helpers
  before `runDeclared`, `runDeclared` and the lines of `onHead` after `runDeclared`'s call, plus `appendFileSync`
  in its `node:fs` import), `plugins/openspec/hooks/train-head.test.mjs` (only the import from
  `./train-head.mjs`, H11a, H11b, the H11 block comment, H11c and the new O section) and one sentence of
  `docs/openspec-flow.md`, and (round-1 review fix, D-5) the one sentence of the `fix-train-head` hand-off in
  `plugins/openspec/skills/ship-change/SKILL.md` (line 102), `plugins/openspec/hooks/change-loop.mjs` (the `record`
  constant of `trainHeadBrief`, line 1148) and its two pins in `plugins/openspec/hooks/train-head-gate.test.mjs`
  (T12 and the `FIX_ROW` constant). Not edited: `dropHead`, `forgetOwnWorktree`, `sweepHeads`, `keepAnswer`, `main`
  and every other H case (another session works there, design.md R-1); `scripts/test-suite.mjs` and `scripts/test-map.json` (no test file is added or moved, so the map needs
  no edit).
- No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries
  the release (ADR 0034).
- Run test files through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, and never the
  whole suite. Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine, and save its output under `openspec/changes/train-head-output-extracted-lines/proof/`
  with the home folder written `~`. Each selective gate part is its own `pass` row of `evidence.md`, its summary
  copying the run's `selected` lines and its `suite:` line (or naming the `proof/` file that holds them).
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.4, 1.5, 1.9, 2.9 |
| AC-2 | 1.1, 1.2, 1.5, 1.9, 2.9 |
| AC-3 | 1.1, 1.2, 1.3, 1.5, 1.9, 2.9 |
| AC-4 | 1.2, 1.6, 1.9, 2.9 |

## 1. The extraction and its tests (phase 1)

- [x] 1.1 Red: in `plugins/openspec/hooks/train-head.test.mjs`, rewrite H11a (line 397), H11b (line 410), the H11 block comment (lines 757-758) and H11c (line 806) as design.md "Tests that pin the old behaviour" says, and add the new O section with O1, O2, O3, O5, O6 and O7 (not O4 yet: its import of `summaryLines` would stop the whole file from loading) and the `LOG` and `CHUNKS` constants, as design.md "New tests" says. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` fails, and its failing tests are exactly H11a, H11b, H11c, O1, O2, O3, O5, O6 and O7 (every other test passes); the run's failing names and `suite:` line saved as `proof/red-1.txt`. (AC-1, AC-2, AC-3)
- [x] 1.2 In `plugins/openspec/hooks/train-head.mjs`, add `KEPT_LINE`, `summaryLines` and `keepResult`, and change `runDeclared` and the end of `onHead`, as D-1, D-2 and D-3 say. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` passes, the H11 cases of a command that never started (lines 762-804 and 824-833 at the plan base) unchanged and green. (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Add O4 to the O section and `summaryLines` to the import from `./train-head.mjs` in `plugins/openspec/hooks/train-head.test.mjs`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` passes with O4 in its output. (AC-3)
- [x] 1.4 Write the texts of D-6: the header comment and `runDeclared`'s comment in `plugins/openspec/hooks/train-head.mjs`, and the sentence of `docs/openspec-flow.md` (line 720). No test asserts the replaced words: `grep -rn "whole output\|gets the command" --include=*.test.mjs plugins scripts` finds only `train-head.test.mjs`, which 1.1 already rewrote; `train-head-gate T14` in `plugins/openspec/hooks/train-head-gate.test.mjs` pins other words of the section. Check: `grep -rn "whole output" plugins/openspec/hooks/train-head.mjs plugins/openspec/hooks/train-head.test.mjs docs/openspec-flow.md` prints nothing; `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs` passes; `python3 scripts/check.py` exits 0. (AC-1)
- [x] 1.5 Run the mutations M1 to M5 of design.md, one at a time: apply it to `train-head.mjs`, run `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs`, record the red tests' names, restore the code. Save `proof/mutations.txt` with one block per mutation (the edit, the command, the failing test names). Check: each mutation reddens at least the tests design.md names for it, and `git diff origin/main -- plugins/openspec/hooks/train-head.mjs` is the one 1.2 and 1.4 left. (AC-1, AC-2, AC-3)
- [x] 1.6 The scope check (R-1, AC-4). Check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/train-head.mjs`, `plugins/openspec/hooks/train-head.test.mjs`, `docs/openspec-flow.md`, `plugins/openspec/skills/ship-change/SKILL.md`, `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/train-head-gate.test.mjs` and `openspec/changes/train-head-output-extracted-lines/`; `git diff --quiet origin/main -- scripts/test-map.json` exits 0, and the three `fix-train-head` copies carry the same sentence (D-5); `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.mjs` shows no hunk inside `dropHead`, `forgetOwnWorktree`, `sweepHeads`, `keepAnswer` or `main`, and the one of `train-head.test.mjs` none inside an H case other than H11a, H11b and H11c.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1, AC-2, AC-3, AC-4); its `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt`, its own `pass` row in `evidence.md`.

## 2. Validation and the evidence gate (phase 2)

- [x] 2.1 Run `openspec validate train-head-output-extracted-lines --type change --strict` and `claude plugin validate .`. Check: both exit 0, their output saved as `proof/validate.txt`.
- [x] 2.2 Conductor: right before the evidence gate, merge `origin/main` when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to an own file (the other session's edits of `train-head.mjs` or `train-head.test.mjs`, R-1), run the checks of 1.2, 1.3 and 1.6 again. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-head-output-extracted-lines --type change --strict` green (AC-1, AC-2, AC-3, AC-4). This is the evidence gate, run after 2.2; the selective part's `selected` and `suite:` lines saved as `proof/gate-2-own-files.txt`, its own `pass` row in `evidence.md`; `grep -rlF "$HOME" openspec/changes/train-head-output-extracted-lines/proof/` prints nothing.

## Workflow follow-up

- No `train head` row: the branch adds no decision record, so `deliver-check` asks for no simulated-head run
  (ADR 0046 decision 1).
- No real run of a stage agent: the change alters what a script writes, not what an agent writes, and no plan
  rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply). The requirement's "a run on a
  sample change" is O1, the step run as a process on a scratch project with a change.
- The delivery numbers the devkit-openspec patch from `release.md` at the merge (`assign-release`, or the
  train's join), against `origin/main` as it is then.
- Archive the change after the review bench approves and the train merges it.
