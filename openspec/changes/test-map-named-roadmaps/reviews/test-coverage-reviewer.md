Verdict: approved
Commit: 072a2968fca3c532a9d90be6a8fe049f14338119

## Coverage analysis — test-map-named-roadmaps (5cd90fd8..HEAD)

### Findings
- [nit] plugins/openspec/hooks/test-suite.test.mjs: READS_TEMPLATE — The reader scan matches only a literal path or a joined 'templates','config.yaml' in a test file; a test that reaches the template through a helper or a built path would not be found, and the four-reader list would go stale with the suite green.
- [nit] plugins/openspec/hooks/test-suite.test.mjs: ROADMAP_NAMED_SECONDS — The AC-3 pin compares a hard-coded 172.8 with 120, so it pins the placement against a recorded constant. It goes red only if someone edits the map or the constant, not if the real time changes; that is the design, and the measure sits in proof/.
- [praise] plugins/openspec/hooks/test-suite.test.mjs: AC-1 AC-4 test — The seam is covered: selectTests and sharedUses run over the real map and the real file listing, for both tiers. They assert kind files with the exact four readers and rule out kind whole. The test failed before the map edit (red-1) and passes now, and a scan checks the reader list against the files on disk.

In-scope surfaces: scripts/test-map.json (data), plugins/openspec/hooks/test-suite.test.mjs (tests)
Blocking gaps (8-10 without a plan): 0
Seams checked: template path -> selectTests (full and direct tier) -> four readers: caught by the AC-1 AC-4 test (red-1 before the map edit, green after); map `direct` entries -> AC-8 deepEqual extended with OTHER_DIRECT_ENTRIES; roadmap-named tier placement -> caught by the AC-3 pin (STAY branch: it asserts slow membership, no direct entry names it, and the S3 helper does not select it); mutation runs: 0.

Ran plugins/openspec/hooks/test-suite.test.mjs through test-suite.mjs: 143 tests, 143 pass, 0 fail.

### Well covered
- The template's files and direct entries: the test asserts both lists equal the four readers, so removing a key or a reader turns it red.
- Dropping the template key would fall back to rule S7 (whole suite); the kind check catches it.
- The AC-3 pin has a MOVE branch (moved is true when the time is 120 s or under) that runs only if the constant changes, so a later move is also pinned.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
