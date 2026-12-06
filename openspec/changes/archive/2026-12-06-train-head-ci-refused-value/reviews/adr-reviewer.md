Verdict: approved
Commit: e6a7f2ff15b76596b1a8bd0ed979b7a84c5755cc

## ADR review - train-head-ci-refused-value (round 1 re-review)

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`, decisions 2 and 5, via 0046's amendment note). No open-decisions log touched.

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs `trainHeadRefusal` and `checkOne`, with docs/openspec-flow.md "The simulated train head" - drifts from ADR 0046 (`docs/adr/0046-train-head-gate.md`) § Decision 1 · fixed in 6618f5c9
  - design.md D-2 now records that the refusal follows the local checker and covers every change on a devkit script with the train on, and that decision 1 speaks of the simulated-head row, not of a refused configuration. The reading is on record; code unchanged since cb031af9 (the diff from cb031af9 to HEAD touches only openspec/changes files).
- [nit] decisions.md cites ADR 0046 decision 1 as checked · fixed in 6618f5c9

No new findings. No blocking findings; no superseder needed.

### Summary
- 0 open findings (0 blocking, 0 important, 0 nit); 2 earlier findings fixed
