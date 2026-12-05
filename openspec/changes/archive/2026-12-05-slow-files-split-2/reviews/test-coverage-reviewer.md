Verdict: approved
Commit: f698c3a7f310b7be095d0805b67e11391b98c995

## Coverage analysis — slow-files-split-2 (d71e7644..f698c3a7)

### Findings
- [nit] scripts/test-map.json:578 — [4] The three new fixtures keys (lines 578, 583, 614) are pinned by no test: drop `change-loop-compozy-record.test.mjs` from the compozy-fixtures list and, by reading `mapProblems`, nothing goes red (the part stays linked by other keys), so a later edit of the module would not select that part at a change's gates; the lists are correct today (checked against the importers) and older fixtures keys are equally unpinned; write in: plugins/openspec/hooks/test-suite.test.mjs, a repository-map case beside `fast-suite AC-8` asserting each of these keys lists every suite test that imports its module.
- [nit] openspec/config.yaml:33 — [3] No test pins that `delivery.live` names every part that reads a live document: remove `change-loop-remote-state-budget.test.mjs` (the part that reads openspec/roadmap.md) and `conductor AC-22 live-check` in guard.test.mjs stays green, since it only checks that named files exist and are in `slow`; the list is correct today (proof/live-readers.txt) and the completeness check was already absent at the base; write in: plugins/openspec/hooks/test-suite.test.mjs, assert the live command names the `CONFIG_LIVE_READERS` parts of the split files and `change-loop-remote-state-budget`.
- [praise] plugins/openspec/hooks/test-suite.test.mjs:1202 — The main wiring is protected by exact assertions: `KEPT_HUB_READERS` (exact list of change-loop.mjs and deliver-check.mjs), `DIRECT_ENTRIES` (deepEqual on the whole `direct` map) and `CONFIG_LIVE_READERS` plus the roadmap readers would go red if a part were dropped from those lists.
- [praise] openspec/changes/slow-files-split-2/proof/same-tests.txt — No test was lost: an independent reading of the logs gives equal test name and mark multisets per original file (219, 74, 243, 40), and a line comparison against the base shows only import lines changed and the per-part `fakeGitFile()` and IDENT preambles repeated.

In-scope surfaces: plugins/openspec/hooks (nine test parts, three new fixtures modules, comment edits), scripts/test-map.json, openspec/config.yaml `delivery.live`, two documents and one roadmap line.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0; no suite or test file was run):

- moved test blocks -> equal names per original file in the proof logs (recomputed from the logs); whole suite recorded at 5134 tests on base and branch, 0 fail
- per-file setup travelling with the tests (`fakeGitFile()`, the IDENT environment loop, `realGit(t)` uses) -> present in every part that needs it; the line comparison against the base lost no non-import code line
- `files` and `slow` expansion of the map -> a script comparison with the base map shows every list holds exactly the parts, except the two live-document keys, narrowed as the plan states
- narrowed `openspec/config.yaml` and `openspec/roadmap.md` keys -> the reading tests are in the listed parts; caught by `CONFIG_LIVE_READERS` and the roadmap readers of test-suite.test.mjs
- `direct` entry of change-loop.mjs -> `fast-suite AC-8 the repository's map gives each hook script its direct entry`
- change-loop.mjs and deliver-check.mjs hub lists -> `test-map-hub-links AC-3` and `AC-4` (exact lists)
- `delivery.live` files exist and are slow -> `conductor AC-22 live-check`; completeness of the list: gap F2
- new fixtures keys -> gap F1

### Well covered

See F3 and F4.

### How the files were read

The moved test files, the deleted originals (read from the base) and the long proof logs were examined through scripts (line multisets, name multisets, summary lines), greps and header views, not line by line; test bodies rest on that comparison and on proof/same-bodies.txt.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
