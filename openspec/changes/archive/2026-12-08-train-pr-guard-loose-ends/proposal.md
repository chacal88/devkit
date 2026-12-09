<!-- devkit-stage proposal result=passed attempt=1 commit=87c9eec4957b2a0e74d7874332adb6846396b4c9 -->
# Proposal

Change: `train-pr-guard-loose-ends` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `tasks.md` holds the how, `release.md`, `specs/roadmap-conductor/spec.md`). Plan
base: `87c9eec4` on `main` `04e4baff`. Script: `devkit-lite`.

## Why

The review of `train-pr-guard-several-changes` (archived 2026-12-06, retro point 1 (d)) left three
nits, none blocking: the `bash` dispatch of `plugins/openspec/hooks/guard.mjs` drops the promise
`guardBash` returns for a `train/<n>` head, so the verdict waits only because a pending import keeps
the process alive; the branch of `trainRecordProblem` where `commonDirOf` reads no `.git` has no test;
and the `roadmap-conductor` spec has no scenario for the refusal given when `deliver-check.mjs` cannot
be loaded beside `guard.mjs`. Closing them now keeps the train's pull request rule fully pinned before
the next change touches it.

## What Changes

- `plugins/openspec/hooks/guard.mjs`: the dispatch at the end of the file waits for what `guardBash`
  returns in `bash` mode and then exits explicitly, as the `ci` mode already does
  (`.then(() => process.exit(process.exitCode || 0))`). No verdict, message or exit code changes;
  `judgeTrainHeads`, `trainRecordProblem` and `commonDirOf` keep their behaviour. The comment above
  `guardBash`'s last line, which says the dispatch does not await the promise, is brought in line.
- `plugins/openspec/hooks/guard.test.mjs`: one test of the `commonDirOf` null branch: an opted-in
  project folder with no `.git` refuses `gh pr create --head train/3` with the absent-record message.
  No test file is added or moved, so `scripts/test-map.json` is not edited.
- `roadmap-conductor` spec delta: the requirement "A train's pull request outside a conducted train
  passes on its record" gains the scenario "The record reader cannot be loaded". The test that already
  pins that refusal (`guard.mjs alone, without deliver-check.mjs, refuses the train's pull request
  naming the reader`) is not edited.

Non-goals (from `requirements.md`, Out of scope): no change to the train record rules, the claim rule
or any other refusal message; `deliver-check.mjs` is not moved and `guard.mjs` gains no static import
of it (helper-conductor D-39). No ADR: nothing here is a new locked decision.

## Acceptance criteria

- AC-1: `guard.mjs bash` run on a `gh pr create --head train/<n>` input whose root is a folder outside any git repository exits 2 with the message `the pull request of train/<n> needs its train record: the branch train/<n> holds no openspec/trains/<n>.md` (test in `plugins/openspec/hooks/guard.test.mjs`, covering the `commonDirOf` null branch).
- AC-2: the dispatch of `guard.mjs` for `bash` mode waits for the promise `guardBash` returns, so the process ends by an explicit exit after the verdict; a refused train head still exits 2 with its message and an allowed one exits 0 (the existing train pull request tests stay green).
- AC-3: the `roadmap-conductor` spec has a scenario saying that, when `deliver-check.mjs` cannot be loaded beside `guard.mjs`, the hook refuses the train pull request with a message saying so.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "A train's pull request outside a conducted train passes on its
  record" gains one scenario for the record reader that cannot be loaded; its text and its other
  scenarios are unchanged. AC-1's folder with no readable `.git` falls under its existing scenario "No
  record on the train's branch" (the hook cannot read the branch, so it holds no record), and gets no
  scenario of its own.

## Impact

- `devkit-openspec` (pack): `plugins/openspec/hooks/guard.mjs` (dispatch line and one comment) and
  `plugins/openspec/hooks/guard.test.mjs` (one test). Patch release (`release.md`).
- Other packs, `docs/`, CI templates, `scripts/test-map.json`: unchanged. Consumer CI still downloads
  the same three files (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`; ADR 0048).
- Dependencies: `train-pr-guard-several-changes`, delivered (archived
  `openspec/changes/archive/2026-12-06-train-pr-guard-several-changes/`, code on `main`).
- Exit criteria: the one phase gate of `tasks.md` (`node scripts/test-suite.mjs --own-files`) and
  `openspec validate train-pr-guard-loose-ends --type change --strict`, then the evidence and the
  review bench.
- Decisions cited: ADR 0034 (release note, no version bump in the change), ADR 0036 (the change runs
  the tests its own files map to), ADR 0041 (git reached through the seam; the new test makes no git
  call on its root), ADR 0048 (the three files consumer CI downloads). Open decisions inherited: none.
