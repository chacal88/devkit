Verdict: approved
Commit: c5e9ff78c9f514498c8f9773e32b291752ddfd68

## Coverage analysis — refused-folder-not-staged (round 2)

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:T7-T11 / guard.mjs stagedMarkerViolation — Round 1: same-command staging then commit was unpinned; the amended rule and T7 (add+commit), T8 (folder/.claude), T9 (commit pathspec), T10 (commit -a tracked), T11 (add without commit) now pin it · fixed in 948972cc
- [nit] plugins/openspec/hooks/guard.test.mjs:T5 — Round 1: the unreadable-index branch is still reached only through a missing directory (findRoot fails first), never a failing git diff --cached in an opted-in repo; T13 adds the same missing-directory shape
- [praise] plugins/openspec/hooks/guard.test.mjs:T7-T14 — Process-level tests assert exit code, exact ASCII message and the allowed-limit cases (variables, globs, quoted text) against real git repos; each rule branch in guard.mjs has a red-going assertion

In-scope surfaces: plugins/openspec hooks (guard.mjs stagedMarkerViolation, plainQuotesKept, commandSegments third parameter).
Blocking gaps (8-10 without a plan): 0
Seams checked: guardBash chain (gitViolation ?? testBranchViolation ?? stagedMarkerViolation) -> T1/T7 (exit 2 through the hook process); commandSegments clean parameter -> T14 (quoted pathspec read, other quoted text blanked) and the plainQuotesKept unit asserts; option-value skipping in markerCallWords -> T9 (-m with marker as message passes); -a detection -> T10 (-am, -a, --all, -qam; -uall passes); per-segment directory (cd, -C) -> T1, T7; opted-in gate -> T3; bypass -> T4; shared constant -> T6; declared limits -> T12. Mutation runs: 0.

### Well covered
- Staged marker, staged-by-same-command marker, folder and .claude pathspecs, commit pathspec, tracked marker with commit -a, each with exact message and allowed siblings.
- Declared limits (variable, glob, partial quotes) pinned as allowed, so a widening is noticed.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F2; fixed: F1; refuted: none
