Verdict: approved
Commit: 1809ceb4f4f136dce2a5159ab1a4ee22dc9653f7

## Quality review — test-map-document-keys (round 1 of 2, re-review of 16ac7a47..HEAD)

### Findings
- [important] previous round, documentKeyProblems keys (ADR 0022/0046) — Earlier important finding from the 16ac7a47 verdict (F1/F2 of that file). · fixed in ada2a636
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:91 — Reads are found by plain substring of the document path; the header does not state the over-match (unchanged, optional).
- [praise] plugins/openspec/hooks/test-suite.test.mjs:864-878 — T-2 keeps the literal 1-file case and derives the suite-count case from nestedTmpLimit(fileCount), with fit, one-more and non-ASCII cases each, so the next file added does not break it; byte arithmetic checks out (limit-3 plus the 2-byte é plus '/' equals limit).
- [praise] scripts/test-map.json, CONTRIBUTING.md:62 — The merge's test-map additions are only the base's check-home-path entries; the change's own test-map-documents entries are intact. The two 12 to 11 edits match nestedTmpLimit(101) = 11, which T-1 and T-5 pin, and red-t2/red-t5 prove both tests fail before the fix.


### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F2; fixed: F1; refuted: none
