Verdict: approved
Commit: e84afca8d139f5dc5612a99949717cf3af0da3bc

## Coverage analysis — refused-commit-auto-merge-pr-mode

### Findings
- [praise] plugins/openspec/hooks/refused-commit.test.mjs P-1..P-7 — Every seam (readAutoMerge gate, early refusedCommits read, post-merge narrowing, prFacts field) is killed by a named test per the recorded mutations M1-M8.
- [praise] plugins/openspec/hooks/change-loop-next.test.mjs L-4 — Collected chain test covers the collectState to buildReport to deliveryRow to decide wire with auto-merge on then off; M1/M2 turn it red.

Verdict basis: no gaps found.

In-scope surfaces: plugins/openspec hooks (deliver-check.mjs, node:test).
Blocking gaps (8-10 without a plan): 0
Seams checked: readAutoMerge gate -> caught by P-3, P-6, P-7 (M3, M6, M7); prFacts autoMerge field -> P-1, P-2, P-4, L-4 (M2); early refusedCommits read incl. support branch -> push-after-refused-commit T8 (M4); two-prs post-merge narrowing -> P-5 (M5); trainOn/merge preservation -> L-3, R-6, delivery-train tests (M7, M8). Mutation runs: 0 by me; read the author's proof/mutations.txt (8 mutations, each red, restored by cmp).

### Well covered
- pr-mode held refused commit with auto-merge on gives disable-auto-merge for the PR number (P-1, L-4).
- Plan mode and no-held-commit keep today's fields (P-3, P-6).
- Merge mode keys unchanged with and without a held commit (P-7).

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 2 praise; open: none; fixed: none; refuted: none
