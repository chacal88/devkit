Verdict: approved
Commit: 217d6cf4c09518c8fd96a8bb8d7c0d9178433c74

## Architecture review — lite-plan-approval

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs:approvalState — The byPlan option is threaded by hand at four call sites (change-loop x2, flow-check, deliver-check), each recomputing asksLiteApproval or isLiteApprovalFlow; one site that forgets it reads the full-script rule. The owner (guard.mjs predicate) is single, so this is friction only; a later cut could let approvalState derive it from the flow.
- [praise] plugins/openspec/hooks/guard.mjs:isLiteApprovalFlow — One predicate owns the short-script approval rule, fails open on an unreadable flow (ADR 0011), and is reused by the guard, loop, checker and flow-check; the ADR records the structural decision and amends ADR 0016.

Analyzed: owners guard.mjs (flow predicate and product-code gate), deliver-check.mjs (approval state and stop), change-loop.mjs (decide and record-approval); boundaries base layer guard.mjs imports nothing from the loop or checker, flows 1 and 2 untouched; contract consumers enumerated: flow.json plus flows/3.json mirrored in plugins/ and openspec/ as for devkit flows 1 and 2, FLOW_VERSIONS and released-flows.json raised together, approvalState default call unchanged, panel/compozy read stages generically with no diff needed; deletion tests: isLiteApprovalFlow/asksLiteApproval passes (one rule at 5 consumers), liteApprovalViolation passes (hides status and fail-open reading), planApprovalReason passes (shared by loop, checker, conductor), flows/3.json passes (versioned flow precedent). ADR lite-plan-approval is present and amends ADR 0016. No blocking finding; approved.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
