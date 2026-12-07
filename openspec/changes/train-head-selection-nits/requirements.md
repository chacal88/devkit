<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> train-head-selection-nits (after: train-head-gate) — review nits of train-head-gate (2026-12-05), none blocking: the test map's key for `train-head.mjs` does not select the delivery-train tests an edit of the train's build selected; no test pins the `release-merge.mjs` to `train-head.test.mjs` link; case H3 asserts source text; `classifyJoin` and the train's `pathsDetail` filter a join's paths in two copies; its tests: the repository-map cases of `test-suite.test.mjs` for both links, and H3 of `train-head.test.mjs` rewritten to behaviour

## Assumptions

Grill: answered from the project's files by the coordinator, the owner's delegate (`openspec/roadmaps/train.md` line `train-head-selection-nits`, `scripts/test-map.json`, `plugins/openspec/hooks/train-head.mjs`, `plugins/openspec/hooks/train-loop.mjs`); no question was left for the owner.

- The "test map's key" is `files["plugins/openspec/hooks/train-head.mjs"]` of `scripts/test-map.json`. It lists `git-seam.test.mjs`, `train-head-gate.test.mjs` and `train-head.test.mjs`; the key of `train-loop.mjs`, whose `build` called the join before it moved, lists the seven `delivery-train-*` tests, `git-seam.test.mjs` and `train-head.test.mjs`. The edit adds the seven `delivery-train-*` files of the `train-loop.mjs` key (after, after-citations, after-real-run, archives, depart, depart-failures, next) to the `train-head.mjs` key. The `direct` key of `train-head.mjs` (its own two tests) stays.
- The two links are `files["plugins/openspec/hooks/release-merge.mjs"]` holding `plugins/openspec/hooks/train-head.test.mjs` (it is there today, unpinned) and `files["plugins/openspec/hooks/train-head.mjs"]` holding each test of `files["plugins/openspec/hooks/train-loop.mjs"]` that exercises the join.
- The two copies of the join's path filter are `classifyJoin` in `plugins/openspec/hooks/train-head.mjs` and `pathsDetail` in `plugins/openspec/hooks/train-loop.mjs`; one exported helper `joinPaths(conflicts)` of `train-head.mjs` replaces both, with the same result: the product paths, or every path when all are release files.
- H3 is the test `train-head-gate H3 ...` of `plugins/openspec/hooks/train-head.test.mjs`. It keeps its invariant (the train's build and drop go through `train-head.mjs`'s `joinHead` and `dropHead`, and nowhere else) and is rewritten to assert behaviour on a real-git scratch project, not text of `train-loop.mjs`.
- No behaviour of the train, `train-head.mjs` or `release-merge.mjs` changes; every output of the step stays byte for byte.
- No ADR, no spec delta (`skip_specs: true`), no version bump: `release.md` carries the release (ADR 0034).

## Acceptance criteria

- AC-1: `scripts/test-map.json` lists, under `files["plugins/openspec/hooks/train-head.mjs"]`, the `delivery-train-*` tests of the `train-loop.mjs` key (after, after-citations, after-real-run, archives, depart, depart-failures, next; the last merge of the base split three of them out); `node scripts/test-suite.mjs --own-files` on an edit of `train-head.mjs` selects them.
- AC-2: a case of `plugins/openspec/hooks/test-suite.test.mjs` reads the repository's map and fails when `files[release-merge.mjs]` lacks `train-head.test.mjs`, or when `files[train-head.mjs]` lacks a test of `files[train-loop.mjs]` (the pin names both links by key).
- AC-3: H3 of `train-head.test.mjs` runs a departure on real git and finds, by what it did (the head's tree equals `joinHead`'s of the same list; the registered worktrees are as before), that the train joins through the shared join and drops through the shared drop; it reads no source text.
- AC-4: `pathsDetail` and `classifyJoin` call one `joinPaths`; a case of `train-head.test.mjs` pins `joinPaths` for product paths, for release files only, and for none.
- AC-5: no output of the train or of `train-head.mjs` changes: the existing `train-head`, `train-head-gate` and `delivery-train-*` cases pass unedited.

## Out of scope

- The sibling lines `train-head-step-nits` and `train-head-doc-nits` (the step's code and the documents).
- Any change of `release-merge.mjs`, of the join's behaviour or of the map's `direct` tier.
- Splitting `delivery-train-*` tests (line `delivery-train-test-split`).
