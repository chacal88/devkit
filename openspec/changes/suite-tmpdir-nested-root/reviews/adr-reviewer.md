Verdict: approved
Commit: 256642647631f5c906dc27b748c8938d107b2fcd

## ADR review — suite-tmpdir-nested-root

### Findings

ADR review — pass. ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`).

The change only adds a warning line (`nested run root:`) to `scripts/test-suite.mjs`. It leaves each file's own empty real-path TMPDIR (0026 decision 4), the selective gates (0036, 0037 decision 5) and the exit codes unchanged. `grep` finds no spec under `openspec/specs/` that states the run-root rule, so `skip_specs` holds. No open decision is touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
