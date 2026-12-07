# Release note

packs:
- devkit-openspec: patch

## one filter of a join's paths, and the train's join pinned by behaviour

- **devkit-openspec**: the paths a conflicted join is reported by (the product paths, or every path when all
  are release files) come from one helper, `joinPaths` of `train-head.mjs`, which `classifyJoin` and the
  train's conflict detail both call, where each had its own copy. The train and the head step print the
  same text as before.
- Repository: `scripts/test-map.json` selects the seven `delivery-train-*` tests when `train-head.mjs`
  changes, a `test-suite.test.mjs` case pins that link and the one from `release-merge.mjs` to
  `train-head.test.mjs`, and case H3 of `train-head.test.mjs` asserts what a departure does (the build's
  tree and merges equal the shared join's, no scratch worktree is left) instead of the text of
  `train-loop.mjs`.
