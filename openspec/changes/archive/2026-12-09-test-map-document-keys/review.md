# Review: test-map-document-keys, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | 2927425 |
| test-coverage-reviewer | rejected | 0 | 1 | 1 | 0 | 2927425 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — T-10 pins EXCLUDED to exactly the ten base entries (Object.keys(EXCLUDED) deepEqual REPORTED_AT_BASE minus 0022/0046) and REPORTED_AT_BASE.length to 12, so a future legitimate exclusion (a new slow-only document) fails the test and forces editing the pin, defeating the rule's purpose.
- code-quality-reviewer — [important] plugins/openspec/hooks/test-map-documents.test.mjs:252-256 — T-10 asserts map.files for ADR 0022 and 0046 equals exactly [train-head-gate.test.mjs]; adding a second fast reader to the key (or renaming the document, which also breaks reads.has in REPORTED_AT_BASE) fails the test though the rule still holds; a one-time AC-5 check lives as a permanent assertion.
- test-coverage-reviewer — [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — [5] T-10 pins the exact historical sets (12 reported, EXCLUDED keys equal to the list minus 0022/0046, exact [train-head-gate] lists); following its own failure message (add an EXCLUDED entry or a second fast reader to the key) turns it red again. Keep only keyed-or-excluded and includes checks.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: test-map-document-keys, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 16ac7a4 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 16ac7a4 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.

# Review: test-map-document-keys, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 1809ceb |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 1809ceb |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Stale-only re-review after a merge of main and the nested-limit fix 97489d5e; no finding needed verification.

## Next
Ready to ship.
