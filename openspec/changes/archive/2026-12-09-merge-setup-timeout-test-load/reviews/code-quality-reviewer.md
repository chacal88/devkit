Verdict: approved
Commit: 2f72fa2d9376a87a54a4be15223a03955e9f9c32

## Quality review — merge-setup-timeout-test-load (round 1)

### Findings
- [praise] plugins/openspec/hooks/merge-setup.mjs:36 — Optional 4th arg `spawn = spawnSync` is a minimal, backward-compatible seam; all existing makeGh callers (3-arg) are untouched, and the test replaces a clock race with a deterministic ETIMEDOUT.
- [nit] plugins/openspec/hooks/merge-setup.test.mjs:536 — The fake spawner has no result for status 0, so only the cut path is pinned here; the remembered-on-success path is already U8, so this is fine; optional: none required.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
