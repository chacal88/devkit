# Review: change-state-time, round 1

Path: agents · range `5cd90fd80310e7dffa28f77b5cfc852bac15586e..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 277fece |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 277fece |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 277fece |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 277fece |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 277fece |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] openspec/changes/change-state-time/decisions.md:4; plugins/openspec/hooks/change-loop.mjs (changeState/stateEntryOf, new `since` key) — ADR 0042 decision 1 says what the state command prints is not changed, and ADR 0017 records each extension of the state as a dated note; the change adds a key to `state --json` and the board's rows and states 'no record needed' without a note on either ADR or a reconciling line.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: change-state-time, round 2

Path: agents · range `5cd90fd80310e7dffa28f77b5cfc852bac15586e..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 5ba38ff |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
