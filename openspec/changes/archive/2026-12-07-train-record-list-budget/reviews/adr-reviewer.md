Verdict: approved
Commit: 9dacf05d2b212c7d6601b99fb3b9c924fc624d4d

## ADR review — train-record-list-budget

### Findings
- [nit] docs/adr/0047-train-failure-record.md:18 — Decision 5 is amended in place (owner-accepted 2026-12-07, recorded in design.md D-6) instead of by a new ADR; the repo mostly uses 'Amended by ADR NNNN', but ADR 0046 was edited in place before and no rule forbids it.

ADRs reviewed: ADR 0047 (`docs/adr/0047-train-failure-record.md`) decision 5; ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`) as its base; ADR 0046 (`docs/adr/0046-train-head-gate.md`) for the in-place precedent.

The code change in `plugins/openspec/hooks/train-loop.mjs` (a 12,000 character names budget per record, counts saying which limit left items out) matches the amended decision 5 text. The flow page and ADR header are consistent with it. The amendment carries the owner's acceptance. No open decision is touched and nothing needs a superseder.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
