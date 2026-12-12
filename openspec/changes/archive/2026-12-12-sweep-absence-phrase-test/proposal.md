<!-- devkit-stage proposal result=passed attempt=1 commit=f73419bd77346f9aa4d0a53cb7719b2496118b37 -->
# Proposal

Change: `sweep-absence-phrase-test` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/coordinator.md`, declared by the
retro of `coordination-cleanup`, 2026-12-06; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how
is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `f73419bd`, cut from `origin/main` at `5728575d`.

## Why

`coordination-cleanup` (ADR 0049) removed the old conductor, but its absence searches matched only file and export
names, so prose that still named the conductor as a live reader survived until review. No test keeps that prose out,
and one stale comment is still in `deliver-check.mjs` today.

## What Changes

- New fast test file `plugins/openspec/hooks/removed-reader-prose.test.mjs`. It reads the whole text of
  `docs/openspec-flow.md` and the comments only (full-line `//`, the lines of a `/* */` comment, a trailing `//`) of
  `plugins/openspec/hooks/deliver-check.mjs`, `release-merge.mjs` and `delivery-row.mjs`. Consecutive comment lines
  join into one block; whitespace is collapsed, letter case is ignored and `’` reads as `'`. A hit is `the conductor's`
  or `conductor reads`; `the conductor's tick` and `roadmap conductor reads` (the roadmap conductor of ADR 0044, a
  live reader) are excused. A hit fails the test, naming the file and the text around it. Synthetic cases cover a hit,
  a wrapped hit, each phrase, each excuse and a string literal that is not read.
- `plugins/openspec/hooks/deliver-check.mjs`, the comment above `planApprovalReason` (line 3253 at the plan base):
  `the loop's, the checker's and the conductor's reason` becomes `the loop's and the checker's reason`. No code
  changes.
- `scripts/test-map.json`: the new test joins the `files` entries of the four scanned paths and the `direct` entries
  of the three scripts, in sorted order, in the same commit as the test (eight lines added, one removed).
- `plugins/openspec/hooks/test-suite.test.mjs`: the `deliver-check.mjs` list of `KEPT_HUB_READERS`, which test
  `test-map-hub-links AC-4` compares with the map exactly, gains `removed-reader-prose`, and so do the three scripts'
  `DIRECT_ENTRIES` lists, which test `fast-suite AC-8 the repository's map gives each hook script its direct entry`
  compares with the map's `direct` entries exactly (found red by the first evidence gate).

Non-goals: other phrases about the removed conductor, other documents and other files (requirements.md, Out of
scope); any change of behaviour of the three scripts; the string literal `TRAIN_WAIT` in `deliver-check.mjs`, which
names the live roadmap conductor's tick.

## Acceptance criteria

- AC-1: A test fails, naming the file and the text around the hit, when `docs/openspec-flow.md` or a comment of one of the three scripts holds "the conductor's" or "conductor reads" naming a removed reader, a phrase wrapped over two lines included.
- AC-2: The same test passes on the text that names the roadmap conductor of ADR 0044.
- AC-3: The test passes on the repository's files, the stale comment of `deliver-check.mjs` corrected.
- AC-4: `scripts/test-map.json` selects the new test when any of the four scanned files changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change adds a repository test, its map entries and a comment fix; no spec-level behaviour changes
(`skip_specs: true` in `.openspec.yaml`).

## Impact

- Surfaces: `plugins/openspec` (one comment of `deliver-check.mjs`, the new test file, the pin lists of
  `test-suite.test.mjs`) and `scripts/test-map.json`. No agent, skill, schema, generated file or document changes.
- Release: the comment is in a pack file, so [release.md](release.md) carries `devkit-openspec: patch`; no task bumps
  a version.
- Every later change that edits one of the four scanned files runs one more fast test; a change on one of the three
  scripts runs it at its `--direct` phase gates too.
- Dependencies: `coordination-cleanup` (archived 2026-12-06, ADR 0049). Decisions cited: ADR 0044 (the roadmap
  conductor, the live reader the excuses keep), ADR 0049 (the removal), ADR 0036 (the selective gate), ADR 0037
  decision 5 (the `direct` tier), ADR 0034 (the release note), ADR 0052 (the short script's plan approval).
- Open decisions inherited: none. No new ADR.

Exit criteria: the gates of [tasks.md](tasks.md) (`node scripts/test-suite.mjs --own-files`, then
`python3 scripts/check.py`) green and saved under `proof/`; the red run, the three scratch mutations and the map check
saved under `proof/`; `openspec validate sweep-absence-phrase-test --type change --strict` passes.
