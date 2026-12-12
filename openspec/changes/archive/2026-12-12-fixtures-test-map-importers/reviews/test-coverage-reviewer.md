Verdict: approved
Commit: 573b24faa23d79362d5e0912c845e7a9a2424703

## Coverage analysis — fixtures-test-map-importers (origin/main...HEAD)

### Findings
- [nit] scripts/test-map.json:2114 — [3] The 17th entry (guard.test.mjs under the key scripts/test-suite.mjs) is pinned by no test: remove it and the 4 new tests and mapProblems stay green, so an --own-files run for an edit of the runner no longer selects the guard that runs sharedUses and selectTests (test-suite.test.mjs is still selected); write in: plugins/openspec/hooks/guard.test.mjs, one assert.ok on map.files['scripts/test-suite.mjs'] in the fixtures-test-map-importers block, as split-parts-guard-reach AC-1 does for the scripts/test-map.json key.
- [nit] plugins/openspec/hooks/guard.test.mjs:2916 — [3] The floor reads only the flat plugins/openspec/hooks/ folder, while the runner follows a -fixtures.mjs module under all four suite folders and their subfolders: a module added outside hooks with a key that misses an importer keeps the guard green and --own-files skips that test (a module with no key falls to the whole suite); no such file exists today and the requirements define the scope as hooks only; write in: guard.test.mjs, derive the modules from a walk of the suite folders if that scope is widened.
- [praise] plugins/openspec/hooks/guard.test.mjs:2877 — The four tests guard the seam on the live data: the real map, the runner's own selectTests and sharedUses, no mock; the red run on the base map names all 16 missing importers, the closure through another fixtures module is asserted, and six recorded mutations each turn two tests red.

In-scope surfaces: scripts/test-map.json (data), plugins/openspec/hooks/guard.test.mjs (suite guard).
Blocking gaps (8-10 without a plan): 0
Seams checked (mutation runs by this review: 0; no test was run, the measured results and proof/ were read):
- 16 added importers in 7 fixtures keys -> caught by `fixtures-test-map-importers AC-2 AC-3 fixtures keys` (`assert.deepEqual(fixturesKeyFloor(map.files, users), [])`); two of them also by the AC-1 selection test.
- AC-1 selection of roadmap-board and roadmap-loop-conductor, full and direct tier -> caught by `fixtures-test-map-importers AC-1` (the `selected.includes` assert per tier).
- closure through another fixtures module -> caught by the same live-map test (`delivery-row.test.mjs` is a user of `deliver-check-fixtures.mjs` without importing it).
- guard.test.mjs under the key scripts/test-suite.mjs -> gap (F1, nit).

### Well covered
- A missing key, a short key and a wider key: `fixtures-test-map-importers AC-3 fixturesKeyFloor` asserts the exact strings, and the live-map test repeats the three cases as mutants of the real map.
- The shared-helper exclusion and the name filter: `fixtures-test-map-importers AC-2 fixturesModules`, with negative names and both `shared` values.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
