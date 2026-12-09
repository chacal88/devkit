Verdict: approved
Commit: c4d54256094d407a6be7b19e2d39e735b5ac7f9d

## Coverage analysis — refused-commit-auto-merge-budget

### Findings
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs B-1..B-4 — Each conjunct of passesBudgetHold (kind, step, why) is killed by a named test; proof/mutations.txt shows M1-M4 red.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs B-7 — The collected seam (state -> report -> deliveryRow -> decide) is tested above the cap, on then off.
- [nit] plugins/openspec/hooks/refused-commit.test.mjs B-8 — The docs test pins one full sentence of the flow page verbatim, so any rewording of it breaks the test; this is a deliberate docs pin, and low risk.

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs decide/hold), docs/openspec-flow.md
Blocking gaps (8-10 without a plan): 0
Seams checked: hold() exemption in decide -> caught by B-1, B-2, B-3, B-4, with mutations M1-M4 red (mutation runs recorded by the author in proof/, none run here); collected path -> B-7; below-cap, null-spend and no-budget rows unchanged -> B-6 matrix; docs paragraph -> B-8. Both decision call sites (decide's return and sessionAction) go through hold(), so one exemption covers next and helper-next.

### Well covered
- Each condition of the exemption (session kind, disable-auto-merge step, why refused-commit) has its own negative test (no why, another why, enable-auto-merge with refused-commit, blocked row).
- Red-before-fix recorded for B-1, B-4, B-7, B-8 on the base (proof/red.txt).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
