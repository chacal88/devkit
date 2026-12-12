<!-- devkit-stage proposal result=passed attempt=1 commit=fd1126fcb5a2c22725fe63f56e2af2e0507c144d -->
# Proposal

Change: `fixtures-test-map-importers` · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/coordinator.md`,
round 52; the review of `board-survives-unreadable-line`,
`openspec/changes/archive/2026-12-06-board-survives-unreadable-line/`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base:
the branch at `fd1126fc`, opened on `main` at `fdc8897b` (train 124); no fetch was made for this plan.

## Why

The map key of `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` in `scripts/test-map.json` lists
neither `roadmap-board.test.mjs` nor `roadmap-loop-conductor.test.mjs`, though both import the module,
so a change to those fixtures does not select them before the train. The same gap is wider: measured
with the runner's own closure (`sharedUses` of `scripts/test-suite.mjs`), 7 fixtures keys miss 16
importers, and the guard of `split-parts-guard-reach` checks only the split families, so nothing stops
a new gap.

## What Changes

- `scripts/test-map.json`: the 16 missing importers are added to their 7 fixtures keys, and
  `plugins/openspec/hooks/guard.test.mjs` is added to the key `scripts/test-suite.mjs`, because the
  guard test now imports and runs that script. Each entry goes in byte order; no entry is removed, and
  `slow` and `direct` are unchanged (H-1).
- `plugins/openspec/hooks/guard.test.mjs`: one import line of `scripts/test-suite.mjs`
  (`selectTests`, `sharedUses`, `suiteFiles`), two pure helpers (`fixturesModules`,
  `fixturesKeyFloor`) and four tests named `fixtures-test-map-importers AC-...` (H-2, H-3). The new
  rule is a floor: every fixtures module (a `plugins/openspec/hooks/*-fixtures.mjs` file that is no key
  of `shared`) has a key listing every suite test of its closure, and a key may list more. The exact
  rule of the split families (`split-parts-loose-ends AC-3 fixtures keys`) and its helpers stay as
  they are; the closure is the runner's, read as it is, so no second import reader is written.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: no edit of `scripts/test-suite.mjs`, of any fixtures module or of any test file but
`guard.test.mjs`; no entry removed from any key (the extra entry
`change-loop-declared-rounds.test.mjs` of the `roadmap-loop-fixtures.mjs` key stays); no `direct` or
`slow` edit; the live readers outside the split families stay a follow-up.

## Acceptance criteria

- AC-1: a change whose only own file is `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` selects `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs`.
- AC-2: every test file that imports a fixtures module, directly or through another fixtures module, is listed in that module's key.
- AC-3: the guard fails, naming the key and the test, for a fixtures module with no key or with a key that misses an importer, and passes a key that lists more than its importers.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds map entries and repository guard tests. No behaviour of a hook, skill, agent
or script changes (the selection rules of `scripts/test-suite.mjs` are used as they stand), so the
change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `scripts/test-map.json` (17 entries added in 8 keys) and
  `plugins/openspec/hooks/guard.test.mjs` (suite `guard`). No hook, skill, agent, schema, manifest or
  document changes.
- Selection after the change: an edit of `roadmap-loop-fixtures.mjs` also selects `roadmap-board`,
  `roadmap-loop-conductor`, `roadmap-loop-sessions` and `roadmap-overlaps` (`.test.mjs`), in both
  tiers. An edit of `scripts/test-suite.mjs` also selects `guard.test.mjs`. Four of the 16 added tests
  are in `slow` (`change-loop-post-merge`, `train-head`, `roadmap-loop-conductor`,
  `roadmap-loop-upfront-board`); a fixtures key is no document key, so the hub-links rule holds.
- Tests: for this change's own files, both `--own-files` tiers select seven files: `guard`,
  `test-map-documents`, `test-map-skills`, `test-suite` and the scanners `git-seam`, `test-tmp`,
  `unnumbered-adr-citations` (`.test.mjs`; computed with `selectTests` on the planned map, H-4).
- Dependencies: `board-survives-unreadable-line` (archived 2026-12-06) and `split-parts-guard-reach`
  (its helpers are on the base). Decisions cited: ADR 0026 (one process per test file), ADR 0034 (the
  release note), ADR 0036 (the map and `--own-files`), ADR 0037 decision 5 (the direct tier and the
  scanners), ADR 0041 (the fake git by default), ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the evidence gate `node scripts/test-suite.mjs --own-files` and
`python3 scripts/check.py` green, each its own `pass` row in `evidence.md`; the new tests run red
before the map edit and green after it, saved under `proof/`; `openspec validate
fixtures-test-map-importers --type change --strict` passes.
