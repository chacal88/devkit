Verdict: approved
Commit: 0653be4e65416ebf57cbb7a865c7a7e05bae729d

## ADR review — train-record-body-bound

### Findings

ADRs reviewed: ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`), ADR 0045 (`docs/adr/0045-train-draft-boarding.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`).

ADR review — pass. The change adds a pull-request-body fallback below ADR 0047 decision 5's limits without changing them. The record file is never cut, which keeps ADR 0022 decision 5 (the record is the train's durable record). `trainCheck` reads the record from the branch, not from the pull request body (`plugins/openspec/hooks/deliver-check.mjs:1480`), so ADR 0022 decision 6 is unaffected. The step stays one session action with no new push, and the change cites its ADRs and writes no new ADR. No open decisions touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
