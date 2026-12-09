Verdict: approved
Commit: 8e013350de5f543bd6bcf85def789380ab3594f0

## Coverage analysis — refused-commit-auto-merge-test-archive-pr

### Findings
- [praise] plugins/openspec/hooks/refused-commit.test.mjs:573-640 — Q-1..Q-4 pin order, state, autoMerge and absent-key cases of the judged list; C-1 covers the collected seam on the simulator; five recorded mutations die and red was shown on the base.
- [nit] plugins/openspec/hooks/refused-commit.test.mjs:Q-4 — Q-4 uses a hand-built autoMerge key on the pre-merge test PR; harmless, it only asserts the test PR is not judged before the merge.

## Coverage analysis — refused-commit-auto-merge-test-archive-pr

In-scope surfaces: plugins/openspec hooks (deliver-check nextStep).
Blocking gaps (8-10 without a plan): 0
Seams checked: nextStep judged-list order -> Q-2 and M2 mutation; state filter -> Q-3 and M3/M4; archive.testPr collection (archivePrFacts carries autoMerge) -> C-1; pre-merge scope -> Q-4; testPr absent key -> Q-3. (mutation runs: 5 recorded by the author, not re-run)

### Well covered
- Default-first ordering, test-branch-only case, both-off blocked, merged/closed/unread/null/absent no-ops, and the collected simulator flow with the marker bytes unchanged.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
