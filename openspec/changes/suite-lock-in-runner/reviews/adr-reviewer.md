Verdict: approved
Commit: e3477b1d1554598d75124f3c41a87dbe6d29117c

## ADR review — suite-lock-in-runner

### Findings
- [nit] docs/adr/suite-lock-in-runner.md, header 'Relies on' and Decision 1 (the '@train' owner rule) — Decision 1 reads DEVKIT_TRAIN_REPORT_DIR, the report-folder contract of ADR 0047 (`docs/adr/0047-train-failure-record.md`, decisions 1 and 2), as the mark of a train run, but the record does not name ADR 0047; add it to 'Relies on' so a later change of that contract sees that the train's slot priority depends on it.

ADRs reviewed: ADR [suite-lock-in-runner] (`docs/adr/suite-lock-in-runner.md`), ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`). Consulted by targeted search only: ADR 0034, 0041, 0046, 0050.

### Conformance
- ADR [suite-lock-in-runner] decisions 1 to 4: the code matches (slot kind and owner, the skip with no `deliver-check.mjs`, 2 gates on a direct start, `suiteWaiting` and the train first, the caller found by the process tree, the dropped callers' gates, exit 1 on a ledger that cannot be used, the warning on give-back, SIGINT, SIGTERM and SIGHUP). This rests on reading the code; no test was run.
- ADR 0044 decision 13 is amended and ADR 0037's rejected global lock is answered by a record of the change's own, accepted by the plan approval; two gates still run together.
- ADR 0036 and 0050: the selection is unchanged. ADR 0026: the one test command is unchanged in spelling and file list. ADR 0034: unnumbered record, `release.md`, no version or ADR number written by the change.
- No open decision is touched (the project keeps no open-decisions log). No finding requires a superseder.

The proof logs and some long outputs were read in part (head and tail); they bear on evidence, not on ADR conformance.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
