# Review: train-pr-guard-several-changes, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | c32bb16 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | c32bb16 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | c32bb16 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | c32bb16 |
| security-reviewer | approved | 0 | 0 | 0 | 0 | c32bb16 |

Consensus: FAIL (round 1/2)

## Open findings
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.mjs:1850-1866 (trainHeads deferral, judgeTrainHeads) — [6] The deferral seam (train head judged after the loop so other segments block synchronously first) has no unit test: a command such as a train gh pr create with a valid record followed by git push --force origin main is proven only by the real run in proof/real-run-async-refusals.txt; if judgeTrainHeads ran inline or returned before a later sync block, no guard.test.mjs test goes red. Write in plugins/openspec/hooks/guard.test.mjs with prAs/bash on a project with a valid train record: assert exit 2 with the force push message for both a valid and a missing record.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-pr-guard-several-changes, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | c0bfe15 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | c0bfe15 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
