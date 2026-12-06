# Review: board-survives-unreadable-line, round 1

Path: agents · range `8dd395784dd6124c38160da27708e6c2d7beef27..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 3b125ef |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 3b125ef |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 3b125ef |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 3b125ef |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 3b125ef |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] openspec/changes/board-survives-unreadable-line/requirements.md AC-5 vs specs/roadmap-coordination/spec.md 'A run with such a line' — AC-5 claims no behaviour changes in run/tick, but collectRoadmap now catches the usage errors for every caller, so next/stop lock go from exit 3 to exit 0 with a blocked line; the spec delta states the new behaviour. Plan claim contradicts the diff.

## Refuted by verification
None.

## Notes
- Agents path: the turn was not typed by the owner. Bench widened to five reviewers at the coordinator's request.

## Next
Fix the open findings, then run review-change again (round 2).
