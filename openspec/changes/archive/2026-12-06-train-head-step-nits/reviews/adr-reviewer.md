Verdict: approved
Commit: 0b9cb6743fd5c023f03686592e2010983677c74f

## ADR review — train-head-step-nits

### Findings
- [nit] openspec/changes/train-head-step-nits/proposal.md (Nit 4); plugins/openspec/hooks/deliver-check.mjs openspecOnlySince — Setting a failing train head row aside after an openspec/-only diff is a new staleness rule beside ADR 0046 decision 5 (docs/adr/0046-train-head-gate.md); it does not contradict it (decision 5 speaks of the pass row, decision 6 asks for a new verification), but the proposal cites ADR 0046 only for the step and could name decisions 5 and 6 and say attempt ceilings stay as today.

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0047 (`docs/adr/0047-train-failure-record.md`, out of scope, not touched by the diff).

The change touches only the step's cleanup and exit contract (decision 3 restored by nits 1, 2, 3, 5), the failing-row handling (decision 6) and the table reader. It adds no ADR, amends none, resolves no open decision, and keeps the two layers (decision 7). No blocking or important finding.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
