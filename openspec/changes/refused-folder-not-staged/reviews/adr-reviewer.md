Verdict: approved
Commit: 649da1587cf8b0a7005262d15b2792fa2200bd80

## ADR review — refused-folder-not-staged

### Findings

ADRs reviewed: ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`) decision 1; ADR 0041 (`docs/adr/0041-git-seam-tests.md`) decision 1; ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`, cited only, via ADR 0055); ADR 0004 (cited in the proposal, not opened).

ADR review — pass. The rule enforces ADR 0055 decision 1 (the fallback marker is never staged), keeps ADR 0048's marker contract unchanged, runs only in opted-in projects, and reads git through the guard's existing helper. No open decisions are touched. The README and flow-doc rows state the rule consistently. Summary: 0 findings.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
