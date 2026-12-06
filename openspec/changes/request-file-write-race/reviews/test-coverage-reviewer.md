Verdict: approved
Commit: 6f9db46baabbfaeb08152d2f952b143388bfbcf2

## Coverage analysis — request-file-write-race (origin/main..HEAD)

### Findings
- [nit] plugins/openspec/hooks/request-file.test.mjs: race tests — Barrier-synchronised race tests pass on a serial run, so they are probabilistic against broken code (never falsely red under load); deterministic EEXIST mocks cover each branch and before-fix.txt shows them red on the old module.
- [nit] plugins/openspec/hooks/request-file.test.mjs: withWrite — The mock patches fs.writeFileSync, coupled to the wx writeFileSync implementation; a switch to openSync would break the mocks without a contract change. The real-process race tests still guard the contract.
- [praise] request-file.test.mjs AC-3..AC-6 tests — Each AC has a named deterministic test; removing the claim step turns the EEXIST-on-claim test red.

In-scope surfaces: plugins/openspec/hooks (request-file.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: claim create + request wx with EEXIST retry -> caught by the two EEXIST tests; non-EEXIST errors thrown -> caught by the two EIO tests; nextNumber reads claims -> caught by the table test; orphan claim -> caught by the orphan-claim test; readers ignore claims -> caught by the readers test; cross-process race same gate and different gates -> caught by the two race tests (15 rounds each, barrier-synchronised). Mutation runs: 0.

Race tests under load: each child drops a ready file and spins until it sees the other's, so the overlap does not depend on process start speed. Load can only make a race test falsely green against broken code, never falsely red against the fix. before-fix.txt shows the new tests red on the unfixed module (pass 19, fail 9).

scripts/test-map.json already lists request-file.test.mjs for request-file.mjs; no script or test was added or moved.

### Well covered
- AC-3 to AC-6 each have a named deterministic test; removing the claim step turns the EEXIST-on-claim test red.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
