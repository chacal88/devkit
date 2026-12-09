Verdict: approved
Commit: 8240912452a49571a67ba95f09eadb40d341a118

## ADR review — train-head-output-extracted-lines

### Findings
- [nit] openspec/changes/train-head-output-extracted-lines/design.md:38-45 — State the JSON tail as the source of the failure text for ADR 0046 decision 6 · fixed in ce0e735b

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`).

Re-review of range 522dc797..HEAD: the revert of `KEPT_LINE` to a plain prefix match in `plugins/openspec/hooks/train-head.mjs` touches no ADR decision, and design.md D-1 states the same regular expression. The design.md text naming the JSON `tail` as the failure-text source is still in place. The other changes in the range come from the merges of the base. No new finding; no open decision touched.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: none; fixed: F1; refuted: none
