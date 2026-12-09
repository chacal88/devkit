Verdict: rejected
Commit: 2927425dc69076dba6474f0ab3847a57f717fa52

## Quality review — test-map-document-keys (round 1)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — T-10 pins EXCLUDED to exactly the ten base entries (Object.keys(EXCLUDED) deepEqual REPORTED_AT_BASE minus 0022/0046) and REPORTED_AT_BASE.length to 12, so a future legitimate exclusion (a new slow-only document) fails the test and forces editing the pin, defeating the rule's purpose.
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:252-256 — T-10 asserts map.files for ADR 0022 and 0046 equals exactly [train-head-gate.test.mjs]; adding a second fast reader to the key (or renaming the document, which also breaks reads.has in REPORTED_AT_BASE) fails the test though the rule still holds; a one-time AC-5 check lives as a permanent assertion.
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:91 — Reads are found by plain substring of the document path, so a path in a comment or prose, or as the tail of a longer path, counts as a read; the header states literal-string limits but not this over-match.
- [praise] plugins/openspec/hooks/test-map-documents.test.mjs:102-121 — documentKeyProblems is a pure function fed by synthetic roots, with one test per condition including negatives (empty list, folder key, stale keyed/unread/fast, outside-suite reader), and red runs recorded in proof/.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
