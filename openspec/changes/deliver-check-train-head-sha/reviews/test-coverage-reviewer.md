Verdict: approved
Commit: e7237b7464239f1d75f959e0abbae37fa26cb918

## Coverage analysis — deliver-check-train-head-sha

### Findings
- [nit] plugins/openspec/hooks/train-head-gate.test.mjs (AC-4 flow page pins) — implementation-coupled: the two docs tests assert long literal sentences of docs/openspec-flow.md, so a legitimate rewording of the page turns them red.
- [praise] plugins/openspec/hooks/train-head-gate.test.mjs — The stale-head set-aside is protected at the judgedTrainHead seam by a case table (current, no commits, last reason, failing row), plus the nextStep verify hand-off and the reason text.
- [praise] plugins/openspec/hooks/delivery-train-archives.test.mjs — The archive-<id> head seams (collectState archive.branch, nextStep boarded, train.boardedSet) are tested for both heads, with negatives for an active change id starting with archive- and for another checkout branch.

In-scope surfaces: plugins/openspec hooks (deliver-check, train-loop), docs/openspec-flow.md
Blocking gaps (8-10 without a plan): 0
Seams checked: judgedTrainHead stale-head (rules passed from tasksItem) -> caught by train-head-gate cases a-d and the merge-of-base and openspec-only tests; tasksItem reason text -> caught by the NOT_CURRENT assert; archiveIdOfHead -> caught by the deliver-check-archive-summary AC-3 test (agrees with isArchiveHead and archiveHeads); boardedSet activeAt exclusion -> caught by the archive-foo test; archiveBaseFacts branch -> caught by the archive-gamma test and the other-branch test (mutation runs: 0)

### Well covered
- Stale passing train-head row set aside, with a no-commits row read as before, an unresolvable sha and a non-ancestor sha.
- Archive from archive-<id> boarded and read by its own head; a change id starting with archive- boards as a change.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
