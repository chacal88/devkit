Verdict: approved
Commit: d36fc6479393e83b921e6fed79ba0b4bba53e319

## ADR review — plan-digests-numbering-lines

ADRs reviewed: ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`) decisions 1 and 2, ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 5, ADR 0052 (`docs/adr/0052-lite-plan-approval.md`) decision 3.

### Findings

ADR review — pass. Every ADR number and decision that `design.md` cites (D-1, D-2, D-10) was opened and matches: the scope sentence of ADR 0040 decision 2 is quoted as written, decision 1's keeping a citation of another change's record as written matches D-2, and ADR 0052 decision 3 (an edit of the plan files after the approval stales it) holds because the numbering is no edit. The change only makes the readers (`approvalState`, `planRevision`, `planRevisedSince`) meet ADR 0040 decision 2 for a file that already quoted the number. Any other edit in the same commit stays an edit, and with no record numbered the readers read as before. The change edits no ADR and touches no open decision. D-10 "no new ADR" is consistent: the outcome is already decided.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit); open: none; fixed: none; refuted: none
