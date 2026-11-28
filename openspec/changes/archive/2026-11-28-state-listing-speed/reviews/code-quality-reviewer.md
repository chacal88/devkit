Verdict: approved
Commit: 48eb3e3502f1b9e07edbdccf5fa03e855b5c51a3

## Quality review: state-listing-speed (round 3)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:3463 — r === null branch in the stateListing entry loop is unreachable by construction; if reached, r.id would throw a TypeError. Document the invariant or guard it (unchanged).
- [praise] plugins/openspec/hooks/change-state-listing.test.mjs:26 — standIn() uses the shared tmpFolder helper, and the now-unused raw mkdtempSync and tmpdir imports are removed. The fix is minimal and meets the test-tmp rule.
- [praise] plugins/openspec/hooks/change-state-listing.test.mjs:209 — Table-driven test covers every way a read gives no entry and asserts the exact error text and no changes key (round-2 praise).
- [praise] plugins/openspec/hooks/change-state-listing.test.mjs:234 — Test pins that the first failure in id order is the one named when two reads fail (round-2 praise).

### Summary
- 4 findings (0 blocking, 0 important, 1 nit) + 3 praise.
- Own diff since bf3ac71: one change, in change-state-listing.test.mjs. standIn() now builds its folder with tmpFolder('devkit-listing-standin-') from ./test-tmp.mjs. The unused mkdtempSync, tmpdir and join(tmpdir(), ...) imports are gone, and no raw mkdtempSync or tmpdir reference is left in the file.
- tmpFolder(prefix) is exported from test-tmp.mjs, so the import resolves.
- I ran node scripts/test-suite.mjs --concurrency=2 plugins/openspec/hooks/change-state-listing.test.mjs once, with the load average at about 1: 29 of 29 tests pass (43.0s). That file is the only test file the diff touches.
- I did not run --own-files or the whole suite, and I did not re-check the merges of origin/main beyond the commit log.
- The only open finding is the round-2 nit on the unreachable null branch, which is unchanged.
