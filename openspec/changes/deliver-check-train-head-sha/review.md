# Review: deliver-check-train-head-sha, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | e7237b7 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | e7237b7 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | e7237b7 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | e7237b7 |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs judgedTrainHead (stale-head set-aside); proposal.md 'Reading of the requirements' — Sets aside a passing row while evidence.md is current; ADR 0046 decision 5 says a pass row stays current while the evidence does, and the proposal claims 'No new ADR'.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).
