Verdict: approved
Commit: ebe4613aa717fa9c5578408bd0c24b556ad9287b

## Spec review — branch-numbering-line-rule

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:1258 (behind in gatesAtHead); archive-review-fix test R3 — The owner's forced-merge read now uses branchReleaseEdit, but requirements.md AC-1..AC-4 name only the assign-release step and the staleness of evidence/reviews; the extension lives only in design D-2 (tech spec), so the requirements do not cover it. Add it to requirements or confirm it as accepted widening. · refuted: requirements.md AC-1 covers 'the staleness of the evidence and the reviews'; deliver-check.mjs:1258 is inside gatesAtHead, which computes that staleness for the forced merge; proposal.md:39 also names it / deliver-check.mjs:1258 is inside `behind` in gatesAtHead, the staleness check of evidence.md and the reviews; requirements.md:21 AC-1 already covers it; D-2 only makes that reader use the same predicate
- [nit] plugins/openspec/hooks/deliver-check.mjs:2685-2694 — PIN_FILE pin masking before the line rule is design D-1 behavior beyond AC-3 wording (pins judged as before); consistent with the existing mask but not stated in requirements.md.

In-scope specs: openspec/changes/branch-numbering-line-rule/requirements.md (no openspec/specs delta; ACs are the baseline), design.md D-1..D-3.

### Coverage
| Requirement | Status |
|---|---|
| AC-1 numbering-not-an-edit (assign-release step, staleness of evidence and reviews) | covered (R1, R2 tests); approval/readiness digests recorded as follow-up in tasks.md, as AC-1 narrows |
| AC-2 real-edit-still-an-edit | covered (negative cases in R1, R2, R3) |
| AC-3 release-files-unchanged | covered (CHANGELOG, manifests asserted true in R1; releaseOnlyEdit tried first) |
| AC-4 tests, one per rule | covered (R1, R2 plus R3) |

Out of scope respected: citationLinesNumbered and the train's release-edit item are untouched.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F2; fixed: none; refuted: F1
