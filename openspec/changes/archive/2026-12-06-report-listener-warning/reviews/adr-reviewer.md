Verdict: approved
Commit: f1cef8aaca09b9f5cee04bac240fe6873739f4ac

## ADR review — report-listener-warning

### Findings

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`).

ADR review — pass. The change adds one Node flag, `--disable-warning=MaxListenersExceededWarning`, only when extra reporters are added, which is the case ADR 0047 decision 2 describes: the report is written only when asked. It leaves the run's exit code alone (decision 1) and keeps each test file in its own process (ADR 0026). It adds no file, so `scripts/test-map.json` needs no edit. No open decision is touched. The proposal cites the ADRs it relies on and amends none.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
