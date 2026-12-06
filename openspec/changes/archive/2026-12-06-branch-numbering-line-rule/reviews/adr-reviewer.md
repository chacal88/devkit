Verdict: approved
Commit: ebe4613aa717fa9c5578408bd0c24b556ad9287b

## ADR review — branch-numbering-line-rule

### Findings
- [nit] openspec/changes/branch-numbering-line-rule/proposal.md (Decisions cited) — The line rule accepts edits beyond the equal-after-mask definition of a release edit in ADR 0034 decision 5; the proposal calls this carrying out ADR 0034/0040, so say in the design that it extends decision 5's definition, with no ADR change needed.

ADRs reviewed: ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 5, ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`) decisions 1-2, ADR 0025, ADR 0038 (staleness, untouched by the diff), ADR 0036 (selective gates).

The diff adds `branchReleaseEdit` in `plugins/openspec/hooks/deliver-check.mjs`. It tries the existing mask rule first and then the train's line rule. It leaves the train's own list on `releaseOnlyEdit`, so the train check does not change. This matches ADR 0040 decision 2's intent that a numbered change reads as current. No locked decision is contradicted, no open decision is touched, and no superseder is needed.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
