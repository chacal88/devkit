Verdict: approved
Commit: 2f72fa2d9376a87a54a4be15223a03955e9f9c32

## Coverage analysis — merge-setup-timeout-test-load

### Findings
- [nit] plugins/openspec/hooks/merge-setup.test.mjs:533 — U7 no longer exercises a real spawnSync timeout end to end: the default `spawn = spawnSync` and Node's real ETIMEDOUT shape are trusted, not run; the mapping error.code to timedOut is covered through the fake. Accepted trade for removing the clock race.
- [praise] plugins/openspec/hooks/merge-setup.test.mjs:533-544 — U7 asserts at the seam: both calls reach the spawner with the same cwd and timeout (a memoized cut read leaves one entry and goes red), timedOut true on both, status null, deepEqual of the two results; mutation recorded in evidence fails U7 alone.

In-scope surfaces: plugins/openspec hooks (merge-setup runner makeGh)
Blocking gaps (8-10 without a plan): 0
Seams checked: makeGh to spawner with timeout option -> caught by U7 (seen deepEqual); memo not keeping a cut read -> caught by U7 (two spawner entries); error.code ETIMEDOUT to timedOut -> caught by U7 (a.timedOut, b.timedOut); default spawn param -> other merge-setup/deliver-check tests that run makeGh with real spawnSync and a fake gh on PATH (not re-run here, results given). Mutation runs: 0 by me (recorded mutation in evidence.md accepted).

### Well covered
- A read cut by its timeout is not remembered inside withReadOnceGh (U7, with U6 for non-zero exits and U8 for later success memoized).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
