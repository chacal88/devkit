Verdict: rejected
Commit: 4d9742fc87ce2af9bbe46ecae9845716ec72af89

## Coverage analysis — train-head-selection-nits (origin/main..HEAD)

### Findings
- [important] plugins/openspec/hooks/train-head.test.mjs:105-125 (H3) — [6] H3 compares only the built tree and the leftover worktrees, so a train-loop.mjs that inlines its own merge (or a second 'release-merge --merge' call) yields the same tree and no scratch and stays green; the invariant 'joins nowhere else' that the old text test pinned is no longer caught; the drop half is caught only through noScratch/registered leaks, not by dropHead being the one used. Write in: train-head.test.mjs H3, e.g. spy through the git-fake log or the env-injected spawn for how many release-merge/--merge calls the departure made, or accept and name the weakened invariant in the test comment.
- [important] plugins/openspec/hooks/train-loop.mjs:626 (pathsDetail -> joinPaths seam) — [5] AC-4 says pathsDetail and classifyJoin both call joinPaths, but only classifyJoin has a mixed/release-only conflict test (train-head-gate T15, 804-805) and the joinPaths unit test T-4; every departure test that reads a left entry's detail (delivery-train-depart.test.mjs:243,264; after-real-run:305) conflicts on product paths only, so pathsDetail reverting to raw out.conflicts (or to a release-only filter) leaves all of them green. Write in: delivery-train-depart.test.mjs next to :243, a departure whose conflicting join also conflicts on CHANGELOG.md and asserts detail names only the product path, plus a release-only case asserting the files are named. · refuted: mutating pathsDetail to raw out.conflicts makes delivery-train-depart.test.mjs:264 (AC-8 mixed conflict) fail: expected the product path only, got CHANGELOG.md too / with pathsDetail reverted in a scratch copy, delivery-train-depart.test.mjs AC-8 fails (mixed case covered at :284/:286)
- [nit] plugins/openspec/hooks/test-suite.test.mjs:1300-1307 (T-2) — Not tautological (it reads the repository's real map, so deleting the release-merge link or any train-loop test from the train-head key goes red; a missing key throws), but a train-loop.mjs key that became empty would pass vacuously, and it pins the map's lists, not that the selection reaches the tests; the existing AC-1 own-files selection run is the evidence for that.
- [nit] plugins/openspec/hooks/train-head.test.mjs:129-131 (T-4) — joinPaths pins cover product-only filter, release-only fallback and empty; it kills a mutation of the helper's core but not the seam (see F2). It would not catch a mutation that returns the product list when the product list is empty and conflicts are non-release, since no such input exists by construction.
- [praise] plugins/openspec/hooks/train-head.test.mjs:105 (H3) — Rewrite drops source-text regexes for a real-git departure: tree equality with joinHead on the same list plus registered-worktree comparison and noScratch would go red if build stopped joining the boarded list or if a scratch worktree leaked.

In-scope surfaces: plugins/openspec/hooks (train-head, train-loop), scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: build -> joinHead (tree equality, caught by H3 for wrong list or missing joins; a re-inlined equivalent join is not caught, F1); removeWorktree -> dropHead (caught by H3 noScratch/registered, not by identity); pathsDetail -> joinPaths (gap, F2); classifyJoin -> joinPaths (caught by train-head-gate T15 803-805); release-merge.mjs and train-head.mjs map links (caught by test-suite T-2) (mutation runs: 0, no test run: reading only).

### Well covered
- classifyJoin product/release filtering: train-head-gate T15 asserts mixed and release-only inputs.
- Map links for AC-1/AC-2: test-suite T-2 reads the real map.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F1, F3, F4; fixed: none; refuted: F2
