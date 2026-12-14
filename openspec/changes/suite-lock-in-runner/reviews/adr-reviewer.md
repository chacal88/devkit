Verdict: rejected
Commit: 3807ac2f784aa5343e3c067a23b4bc801450998d

## ADR review — suite-lock-in-runner

### Findings
- [nit] docs/adr/suite-lock-in-runner.md, header 'Relies on' and Decision 1 (the '@train' owner rule) — Decision 1 reads DEVKIT_TRAIN_REPORT_DIR, the report-folder contract of ADR 0047 (`docs/adr/0047-train-failure-record.md`, decisions 1 and 2), as the mark of a train run, but the record did not name ADR 0047; fix: add it to 'Relies on'. · fixed in 9003e69c
- [blocking] openspec/changes/suite-lock-in-runner/evidence.md:17 (Gates table, `train head` row) — Violates ADR 0046 (`docs/adr/0046-train-head-gate.md`), decisions 4 and 5: the passing train head row is from branch 91d339b, the product commit d2c327f5 (runner, ledger, test-run, tests) made it stale, and the redone evidence carries it forward unrun (its notes say so) although the delivery checker still accepts it; fix: run train-head.mjs again on the current head and replace proof/train-head.txt and the row before the pull request.

ADRs reviewed: ADR [suite-lock-in-runner] (`docs/adr/suite-lock-in-runner.md`), ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`). ADR 0050 consulted by targeted search only.

### Conformance (changes since e3477b1d)
- `test-slots.mjs#slotHold` moves the protocol both callers composed into the ledger module with the same conditions; ADR [suite-lock-in-runner] decisions 1, 3 and 4 still hold in the code. This rests on reading; no test was run.
- The revised scope (the runs that take a slot) matches `testRunCmd`'s `slotted` condition and the runner's `deliver-check.mjs` condition, and the record, the design and the spec delta state it alike. The amendment of ADR 0044 decision 13 states the narrower scope, and ADR 0037's rejected global lock stays answered: two gates still run together.
- The two consequences added to the record (the window after dropped gates, the holder name `head` of the train head check) contradict no locked ADR.
- No open decision is touched. No finding requires a superseder.

F2 is on a line outside the fix of F1: ADR 0046's row went stale with the review fixes, after round 1. The delivery checker does not detect it, because the re-recorded `Commit:` line makes the whole evidence read current. The head run also predates the revised record and its new citations, which is the numbered-record case that gate exists to run.

The proof logs, the other reviewers' files and some long diffs were read in part (long outputs were cut in the middle); no finding rests on an unread part.

### Summary
- 2 findings (1 blocking, 0 important, 1 nit) + 0 praise; open: F2; fixed: F1; refuted: none
