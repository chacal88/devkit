Verdict: approved
Commit: 0782eaf9fa8f433994c3f20fe3af656b63bd95bd

## Quality review — guard-no-active-change-sibling-worktree (round 1)

### Findings
- [praise] plugins/openspec/hooks/guard.mjs:826-848 — Reuses liteApprovalViolation, resolveChange and isDecisionRecord instead of a second approval reader; every failure path (listing, unreadable sibling, ambiguous) reads null per ADR 0011; realpath compare avoids treating root as its own sibling.
- [praise] plugins/openspec/hooks/guard.test.mjs:3720-3834 — One test per condition and label, negatives included (no sibling, devkit, flow 2, two changes, planning paths, adr-author, own approved change); red-before and four mutations recorded in proof/.
- [nit] plugins/openspec/hooks/guard.test.mjs:3737 — SIB_PATHS has no docs/*.md path although the plan owner decision says docs counts as code in the sibling case; a one-line case would pin that decision.
- [nit] openspec/changes/guard-no-active-change-sibling-worktree/tasks.md:27-29 — Tasks list asksLiteApproval as a separate condition 5, but the code folds it into liteApprovalViolation; harmless, behaviour identical, wording only.
- [nit] plugins/openspec/hooks/guard.mjs:838 — resolveChange spawns a git call per sibling that has openspec/changes, on every code write in a no-change checkout; bounded and declared in proposal Impact, fine for few worktrees.


### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F3, F4, F5; fixed: none; refuted: none
