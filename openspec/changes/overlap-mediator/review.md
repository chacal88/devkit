# Review: overlap-mediator, round 1

Path: agents · range `60df7b2bcfcfe369b86c3e1b797badbcaac7ebf6..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 1 | 0 | 1 | 0 | cd53eeb |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | cd53eeb |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | cd53eeb |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | cd53eeb |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | cd53eeb |
| security-reviewer | approved | 0 | 0 | 0 | 0 | cd53eeb |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [blocking] plugins/openspec/hooks/run-file.mjs (field `overlaps`); openspec/changes/overlap-mediator/proposal.md Decisions 3 — The change adds a run-file field `overlaps` beyond the closed field list of ADR 0044 decision 8 and ADR 0013 decision 4 ("and nothing else", amended only by ADR 0044) with no ADR or amendment; the owed record (`overlap-mediator-adr`) is acknowledged but not delivered, so the locked field list is contradicted.
- spec-reviewer — [important] proposal.md Decisions 3; plugins/openspec/hooks/roadmap-loop-followups.test.mjs:617 — New run-file field `overlaps` extends the field list of ADR 0044 decision 8 / ADR 0013 decision 4 with no record; the followups AC-3 guard carries an OWED exemption. Stated openly and the coordinator ruled no ADR here, so it does not block; the record is owed (roadmap line overlap-mediator-adr) and the exemption must go when it lands.
- code-quality-reviewer — [important] plugins/openspec/hooks/run-file.mjs:26; plugins/openspec/hooks/roadmap-loop-followups.test.mjs:616 — New run-file field `overlaps` extends ADR 0044 decision 8 / ADR 0013 decision 4 with no record, and the AC-3 guard is bypassed by an `OWED = ['overlaps']` exemption; owner/coordinator ruled no ADR here, so the deviation is tracked only by the planned roadmap line `overlap-mediator-adr`. Needs an evidence-backed contest (the coordinator's ruling) to stand.

## Refuted by verification
None.

## Notes
- Workflow tool not used: the round ran on the agents path (the turn was not an owner-typed one). The suite result was given to every reviewer; no reviewer re-ran a suite.
- The three verifiers per blocking or important finding did not refute any (adr-reviewer F1, spec-reviewer F1, code-quality-reviewer F1: all the run-file field `overlaps` outside the closed field list of ADR 0044 decision 8 / ADR 0013 decision 4).
- Fix in progress by the coordinator's ruling: the map leaves the run file for a file of its own beside it, read and written by the same command; the run file returns to the closed field list.

## Next
Fix the open findings, then run review-change again (round 2).
