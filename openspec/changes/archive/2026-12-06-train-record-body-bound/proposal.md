<!-- devkit-stage proposal result=passed attempt=1 commit=c720a58d081a6af225d6904deaa0132b6f47e678 -->
# Proposal

Change: `train-record-body-bound` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, attempt 2; the roadmap line in `openspec/roadmaps/train.md`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-6). Plan base: `c720a58d`
(on `origin/main` `bae38cbf`).

## Why

A train record's limits (ADR 0047 decision 5) bound the failing-test text per record but the two name
lists per owner, so a red train with three leavers of some 1,500 failing files each writes a record of
about 67,582 characters. `open-train-pr` hands that whole file to `gh pr create --body-file`, and GitHub
refuses a body over 65,536 characters, so that train's pull request cannot be opened.

## What Changes

- `plugins/openspec/hooks/train-loop.mjs`: a constant `BODY_CHARS = 65000` and an exported function
  `bodyOf(text, n)`. A record of at most `BODY_CHARS` characters is its own body, unchanged. A longer
  one is cut at a `## ` heading outside every fence (`fencedLines`, already imported from
  `deliver-check.mjs`): the record's lines before the last such heading at which the body still fits,
  then a blank line and one note line, exactly
  `` > devkit-train: this body is cut to fit GitHub's limit of 65,536 characters; the last <k> characters of the record are left out. The whole record is `openspec/trains/<n>.md` on the branch `train/<n>`. ``
  (`<k>` the record's length minus the length of the lines kept). When even the lines before the first
  `## ` heading do not fit with the note, the body is the line `# Train <n>`, a blank line and the note.
- The same file, `nextAction`, step `open-train-pr`: it reads the record, and when `bodyOf` cuts it,
  writes the body to `devkit-train-body.md` in the train worktree's git directory
  (`git rev-parse --absolute-git-dir` run in the worktree, the folder made when missing) and passes
  that path as `--body-file`. An uncut record gives exactly today's command, `--body-file` the record.
  The record file, the branch and the worktree's status do not change.
- `docs/openspec-flow.md`: the `open-train-pr` clause of "The departure" says a body over 65,000
  characters is cut at a section and points at the whole record.
- Not changed: `NAMES_LIST_CHARS` and every other limit of the record, `writeTrainRecord`, ADR 0047,
  the `delivery-train` requirement "The lists of names the record holds are bounded" and the tests
  that pin the 4,000 characters (`delivery-train-archives.test.mjs` D-5 tests). `depart --update`
  edits no pull request body today and still does not.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `delivery-train`: one ADDED requirement, "The train's pull request body fits GitHub's limit". It
  modifies no existing requirement: the scenario "A pushed train with no pull request" (its body is
  the train record) still holds for every record of at most 65,000 characters.

## Acceptance criteria

- AC-1: A record of three leavers, each with some 1,500 TAP files not kept and reports not read, is over 65,536 characters (about 67,582); the body `open-train-pr` hands `gh` for it is at most 65,000 characters, starts with the record's own text, ends with the note naming `openspec/trains/<n>.md` on `train/<n>` and the count of characters left out, and the record on the branch is unchanged.
- AC-2: A record of at most 65,000 characters gives the same `open-train-pr` command as before, `--body-file` the record itself, and writes no body file.
- AC-3: A cut never falls inside a fenced block: a `## ` line inside a failure's fenced tail is no cut point; when the first section alone does not fit, the body is the lines before the first `## ` heading and the note.
- AC-4: The body file leaves the train worktree's `git status` empty and is gone once `clean-train` removes the worktree.

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/train-loop.mjs`): one constant, one function, one step's
  command. Patch release (`release.md`).
- Tests: `delivery-train-archives.test.mjs` (unit, `bodyOf`) and `delivery-train-next.test.mjs`
  (`next`, step `open-train-pr` and `clean-train`). Both are mapped to `train-loop.mjs` in
  `scripts/test-map.json` (`files` and `direct`); no test file is added or moved, so the map is not
  edited.
- Docs: `docs/openspec-flow.md`, one clause.
- Decisions cited: ADR 0047 (decision 5, unchanged: the body bound is a fallback below its limits,
  not a new limit of the record); ADR 0022 (decision 5, the record is the train's durable record);
  ADR 0041 (decision 4, the train runs on real git).
- Dependencies: `train-failure-record` (delivered). Order: after `delivery-train-test-split` on the
  roadmap, which splits `delivery-train-depart.test.mjs` and `delivery-train-after.test.mjs`; this
  change adds no test to either, so the split moves none of its tests (H-6).
