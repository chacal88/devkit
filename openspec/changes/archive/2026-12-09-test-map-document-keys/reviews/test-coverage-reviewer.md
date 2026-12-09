Verdict: approved
Commit: 1809ceb4f4f136dce2a5159ab1a4ee22dc9653f7

## Coverage analysis — test-map-document-keys re-review (16ac7a47..HEAD)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:247-257 — T-10 pinned exact historical sets (12 reported, EXCLUDED keys, train-head-gate lists) · fixed in ada2a636a6357e09ed94b53867be2999dd6c8e77
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:232 — implementation-coupled: asserts reads.has('docs/coordination-design.md') on the real tree; depends on one document staying read in argument form, which T-8 already pins
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:217-233 — T-9 lacks a case for an argument-form read rooted elsewhere while docs/x-a.md exists on disk; documented limitation, not pinned
- [praise] plugins/openspec/hooks/test-suite.test.mjs (nestedRunRootFits test) — Fix keeps the literal 1-file case and derives the fileCount case from nestedTmpLimit with fits/one-more-byte/non-ASCII pairs; red proof for T-2 and T-5 recorded

In-scope surfaces: plugins/openspec/hooks/test-suite.test.mjs, CONTRIBUTING.md (run-root paragraph 12 -> 11), merge of main (other files not this change's behaviour).
Blocking gaps (8-10 without a plan): 0
Seams checked: nestedTmpLimit(fileCount) -> nestedRunRootFits boundary -> caught by the rewritten T-2 (both sides of the limit, ASCII and non-ASCII); CONTRIBUTING paragraph -> caught by T-5 (red with the doc at 12, per red-t5.txt); scripts/test-suite.mjs untouched (mutation runs: 0, none run per instructions).

The earlier approval holds: the change since 16ac7a47 only adapts two tests and two doc numbers to the 101st suite file. The test now follows the file count, so the next added suite file will not break it again, and the 1-file literal case keeps a fixed anchor. The merged-in base tests are not this change's behaviour.

### Well covered
- Nested run-root limit at the real file count: both sides of the boundary, ASCII and non-ASCII, in test-suite.test.mjs.
- CONTRIBUTING run-root paragraph: pinned to nestedTmpLimit(current count) by T-5.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F2, F3; fixed: F1; refuted: none
