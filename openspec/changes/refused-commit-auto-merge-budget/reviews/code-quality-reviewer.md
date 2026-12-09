Verdict: approved
Commit: c4d54256094d407a6be7b19e2d39e735b5ac7f9d

## Quality review — refused-commit-auto-merge-budget (round 1)

### Findings
- [praise] plugins/openspec/hooks/change-loop.mjs:1167 — Narrow exported predicate passesBudgetHold matches kind, step and detail.why together, so the budget hold stays intact for every other action; one term in hold, documented in both comments.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs:604 — refusedShip helper extracted so L-3 and B-7 share one collected setup; B-1..B-7 cover at/above cap, no-why, other why, other step, blocked end and no-cap; mutations M1-M4 recorded red.
- [nit] plugins/openspec/hooks/change-loop.mjs:1546 — buildPart reads the refused step from row.next.why while passesBudgetHold reads action.detail.why; both are fed by the same row today, a shared helper would keep them from drifting. Optional.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
