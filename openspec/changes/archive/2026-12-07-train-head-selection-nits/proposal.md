<!-- devkit-stage proposal result=passed attempt=1 commit=none -->
# Proposal

## Why

The review of `train-head-gate` (2026-12-05) left four non-blocking nits in how the train's join is pinned and shared: an edit of `train-head.mjs` does not select the `delivery-train-*` tests that exercise the join through the train's `build`; no test holds the `release-merge.mjs` to `train-head.test.mjs` link; H3 asserts source text of `train-loop.mjs`; and a join's paths are filtered in two copies.

## What Changes

- `scripts/test-map.json`: `files["plugins/openspec/hooks/train-head.mjs"]` gains the `delivery-train-*` tests of the `train-loop.mjs` key (after, after-citations, after-real-run, archives, depart, depart-failures, next; the last merge of the base split three of them out).
- `plugins/openspec/hooks/train-head.mjs`: new exported `joinPaths(conflicts)`; `classifyJoin` calls it.
- `plugins/openspec/hooks/train-loop.mjs`: `pathsDetail` calls `joinPaths`; the `RELEASE_FILE` import goes if nothing else uses it.
- `plugins/openspec/hooks/test-suite.test.mjs`: one case pins both map links of the repository.
- `plugins/openspec/hooks/train-head.test.mjs`: H3 rewritten to behaviour; one case for `joinPaths`.

## Acceptance criteria

- AC-1: the map's `train-head.mjs` key lists the seven `delivery-train-*` tests of the `train-loop.mjs` key.
- AC-2: a `test-suite.test.mjs` case pins `files[release-merge.mjs]` ⊇ `train-head.test.mjs` and `files[train-head.mjs]` ⊇ `files[train-loop.mjs]`.
- AC-3: H3 asserts behaviour on real git, no source text.
- AC-4: one `joinPaths` serves `classifyJoin` and `pathsDetail`, pinned for product, release-only and empty input.
- AC-5: no output of the train or the step changes; existing cases pass unedited.

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

Tests and one internal helper; no behaviour, no spec, no ADR. Files: the five above.
