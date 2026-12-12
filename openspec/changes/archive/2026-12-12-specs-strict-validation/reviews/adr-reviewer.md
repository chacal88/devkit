Verdict: approved
Commit: 6ac8128a5a99fbf832f5e781510ab3c07861b7c0

## ADR review — specs-strict-validation

### Findings

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`).

ADR review — pass. The new test is a spawn-only read in a hooks folder the suite runs, and it leaves nothing in its TMPDIR (ADR 0026). The test map gains the 15 spec keys (ADR 0036). release.md is a well-formed note with an empty packs list (ADR 0034). The two ADR citations of split headers (0046, 0047) still resolve because each new header starts with the cited words; no ADR is edited. No open decision is touched, and no ADR forbids editing canonical specs in place.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
