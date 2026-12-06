Verdict: approved
Commit: a732f670063b8dc87a90d684a1f2099ba759e17f

## Coverage analysis: roadmapOnlyHead in guard.mjs (train-pr-typed-and-roadmap-line)

### Findings
- [nit] plugins/openspec/hooks/guard.mjs:1112 — -z / NUL split has no test with a path git would quote (space or non-ASCII); breaking it leaves the nine tests green.
- [praise] plugins/openspec/hooks/guard.test.mjs (roadmap line pr tests) — One test per condition with negatives asserting the exact old refusal messages; each seam (call-site bypass, every vs some, length>0, merge base, no-renames, head fallback, head forms, unreadable comparison) is caught by a named test.

In-scope surfaces: the gh pr create hook in plugins/openspec/hooks/guard.mjs and its tests in guard.test.mjs.
Blocking gaps (8-10 without a plan): 0
Seams checked (mutation runs: 0): call-site bypass -> test 1 (two, one, no active change); every vs some -> mixed-file test; length>0 -> empty-diff test; lookalike paths -> lookalike test; three-dot merge base -> main-moved-on test; --no-renames -> rename test; head fallback -> no --head test; -H/--head/owner:branch -> forms test; unreadable comparison -> no-origin and no-such-head test. Ran the nine `roadmap line pr` tests here: 9 pass, 0 fail. Stale-only re-review after the base merge: the merge changed no line of roadmapOnlyHead or its tests.

### Well covered
- Every condition of the rule has its own test, negatives included, so the old judgement is proven to survive for mixed heads.
- Active-change counts zero, one and two are iterated.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
