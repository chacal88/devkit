Verdict: approved
Commit: 0782eaf9fa8f433994c3f20fe3af656b63bd95bd

## Coverage analysis: guard-no-active-change-sibling-worktree

### Findings
- [nit] plugins/openspec/hooks/guard.mjs: siblingApprovalViolation loop — No test puts a skipped or approved sibling before an unapproved one; turning a continue into return null stays green.
- [nit] plugins/openspec/hooks/guard.test.mjs: AC-3 planning/adr cases — Planning-path allow is tested only via Edit, not redirect/patch; adr-author writing ordinary code in the sibling case is not tested as refused.
- [nit] plugins/openspec/hooks/guard.mjs: siblingApprovalViolation catch/prunable/bare and guardBash optedIn guard — Defensive branches (failing worktree list, prunable/bare, non-opted-in root) have no test.
- [praise] guard.test.mjs AC-1 cases — Each of the three call sites has its own exact-message test that goes red under mutation A, plus per-condition tests for exemptions (mutations B, C, D).

In-scope surfaces: plugins/openspec/hooks (guard.mjs, guard.test.mjs). Blocking gaps (8-10 without a plan): 0. Seams checked: guardEdit site -> AC-1 refused cases; guardBash redirect site -> AC-1 shell redirect; patch site -> AC-1 unreadable patch; own-change-present -> AC-3 own change approved beside unapproved sibling; isDecisionRecord exemption -> mutation B case; kind condition -> mutation C cases; approval reader -> mutation D (mutation runs: 0 by me, 4 recorded in proof/).

### Well covered
- All three production call sites go red independently under mutation A, each with an exact-message assertion.
- Allow and deny are both covered (AC-2 approved state, every filter variant), and the red-before-code run is recorded.
- The predicate exported for the tests is the one production calls, as read in the diff.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
