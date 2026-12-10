Verdict: approved
Commit: 5bfefb9a22505967d9aea727ba63f79d9e6f65d3

## ADR review — test-map-documents-scanner

### Findings

ADR review — pass. ADRs reviewed: ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`).

The change adds one entry to `scanners` in the hand-written map and updates its existing pin. This matches ADR 0036 (map committed in the repo, files named must exist; the file exists) and ADR 0037 decision 5 (scanners of rule S8 run in the direct tier). No selection rule changes and no open decision is touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
