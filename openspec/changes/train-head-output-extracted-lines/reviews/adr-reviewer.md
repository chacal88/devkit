Verdict: approved
Commit: 9416a1da16c77b43a523ee0a2689780f40461e42

## ADR review — train-head-output-extracted-lines

### Findings
- [nit] openspec/changes/train-head-output-extracted-lines/design.md:38-45 — ADR 0046 decision 6 says a red run is diagnosed from the output; the file now keeps only FAIL/LEFT lines, so the cause text lives only in the JSON tail (80 lines). Design says the decision still holds; consider stating the tail as the source of the cause.

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`, scanned for train-head mentions).

No ADR fixes the content of the `--output` file; decisions 1, 4, 5, 7 and 8 of ADR 0046 are untouched. No open decision is touched and no superseder is needed. The proposal's claim that no ADR is amended holds.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
