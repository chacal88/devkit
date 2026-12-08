Verdict: approved
Commit: e86dbfee8915609763b268ffb6ceac275690fae4

## Coverage analysis — guard-test-write-before-approval

### Findings
- [praise] plugins/openspec/hooks/guard.test.mjs:3452-3499 — Refused and allowed halves are pinned per writer through the real edit and bash modes; scratch mutations A (8 red) and B (4 red) prove each half goes red.
- [nit] plugins/openspec/hooks/guard.test.mjs:3490-3498 — The adr-author AC-3 case returns at guard.mjs:799 before the approval check, so it would stay green if the approval gate exempted test files; it pins the decision-record carve-out, not the approval seam. A case for adr-author writing a test file before approval (refused) would close that.
- [nit] plugins/openspec/hooks/guard.test.mjs:3455 — Only two not-approved states are covered (missing, NEEDS-REVISION); other non-APPROVED Status values share the same branch (status === 'APPROVED'), so risk is low.

In-scope surfaces: openspec hooks guard (plugins/openspec/hooks/guard.test.mjs; tests only, guard.mjs untouched)
Blocking gaps (8-10 without a plan): 0
Seams checked: classify -> violationFor -> liteApprovalViolation for test paths via edit mode (main session, tdd-implementer, e2e-tester) -> caught by the AC-1 cases (mutation A: 8 red); APPROVED branch -> caught by AC-2 cases (mutation B: 4 red); shell-redirect path through bash mode -> caught by the same cases for the 'a shell redirect' writer; own-folder carve-out -> AC-3 case; no-active-change sibling worktree gap -> declared out of scope in proposal.md non-goals, inherited debt (mutation runs: 0 by me; the two recorded in proof/ read, not re-run)

### Well covered
- Test-file write refused before approval, 2 states x 4 writers x 4 paths, with the exact refusal message asserted (Status value included).
- Test-file write allowed after APPROVED for every writer.
- Change's own folder stays open before approval.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
