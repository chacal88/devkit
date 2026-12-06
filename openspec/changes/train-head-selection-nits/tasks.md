<!-- devkit-stage tasks result=passed attempt=1 commit=none -->
# Tasks

Change: `train-head-selection-nits` · Script: `devkit-lite` (no `design.md`) · Plan base: `origin/main` d644faa0.

Edited: `scripts/test-map.json`, `plugins/openspec/hooks/train-head.mjs`, `plugins/openspec/hooks/train-loop.mjs`
(`pathsDetail` and the import line only), `plugins/openspec/hooks/test-suite.test.mjs`,
`plugins/openspec/hooks/train-head.test.mjs`. No test file is added or moved, so the map gets only the key edit of 1.1.
Run every test through `node scripts/test-suite.mjs` with `env TMPDIR=/var/tmp/ds`, `--concurrency=3`, as a background
command, with load under 8 and no run while `/var/tmp/devkit-suite/whole-suite.lock` exists; save each gate's output under
`openspec/changes/train-head-selection-nits/proof/` with `uptime`. Each new test's name starts `train-head-selection-nits T<n>`
with a comment naming invariant, layer and suite.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 2.1 |
| AC-2 | 1.2 |
| AC-3 | 3.1 |
| AC-4 | 2.1, 2.2, 2.3 |
| AC-5 | 4.1, 4.2 |

## 1. The map

- [ ] 1.1 In `scripts/test-map.json`, add `delivery-train-after`, `delivery-train-archives`, `delivery-train-depart`, `delivery-train-next` `.test.mjs` to `files["plugins/openspec/hooks/train-head.mjs"]`, in sorted position. Leave `direct` as is.
- [ ] 1.2 Red first, then green with 1.1: in `test-suite.test.mjs`, one case beside the repository-map case (`selective-tests-by-map-2 AC-9 AC-2 T-16`) reads the repository's map and asserts `files[release-merge.mjs]` includes `train-head.test.mjs`, and every test of `files[train-loop.mjs]` is in `files[train-head.mjs]`.

## 2. One filter of a join's paths

- [ ] 2.1 Red: in `train-head.test.mjs`, a case for `joinPaths` that expects the product paths when some are not release files, every path when all are release files, and `[]` for none. Green: export `joinPaths(conflicts)` from `train-head.mjs` (product = `!RELEASE_FILE.test(p)`; product if any, else all) and make `classifyJoin`'s conflict branch use it.
- [ ] 2.2 In `train-loop.mjs`, `pathsDetail` takes `named = joinPaths(out?.conflicts ?? [])`; import `joinPaths` from `./train-head.mjs`; drop `RELEASE_FILE` from the `deliver-check.mjs` import if no other line uses it.
- [ ] 2.3 Run `train-head`, `train-head-gate` and the four `delivery-train-*` files: the existing detail strings (H2, conflict detail cases) pass unedited.

## 3. H3 to behaviour

- [ ] 3.1 Rewrite H3 of `train-head.test.mjs`: on real git, with two changes boarded, `departIn(p)` then compare the build's head tree with the tree `joinHead` makes on the same list, and `registered(p)` equals its value before (the drop ran). Keep the case's name and invariant; no `readFileSync` of `train-loop.mjs`.

## 4. Gates

- [ ] 4.1 Phase gate: `node scripts/test-suite.mjs --own-files --direct`; its `selected` lines and `suite:` line are a `pass` row of `evidence.md`.
- [ ] 4.2 Evidence gate after the base merge: `node scripts/test-suite.mjs --own-files`, same row rule; real-run proof is the rewritten H3 on real git (`DEVKIT_SUITE_GIT=real`), its own row.
