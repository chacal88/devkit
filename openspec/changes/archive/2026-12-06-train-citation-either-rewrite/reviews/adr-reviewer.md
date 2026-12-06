Verdict: approved
Commit: cd699804009118bf07581c106619764242e22e6e

## ADR review — train-citation-either-rewrite

### Findings

ADRs reviewed: ADR 0034 (`docs/adr/0034-release-at-merge.md`) decisions 3 and 5, ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`) decisions 1 and 2.

ADR review - pass. The change keeps the folder boundary (inside a boarded change's folder only the commit's own records are accepted) and the `- ADR:` line exception of ADR 0040 decision 1. Outside change folders it accepts landed-record rewrites per record, as ADR 0034 decision 3 has the join write them. No open decision is touched. `plugins/openspec/hooks/delivery-train-after.test.mjs` ran through `node scripts/test-suite.mjs`: 122 tests, 122 pass.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
