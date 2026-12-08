Verdict: rejected
Commit: 649da1587cf8b0a7005262d15b2792fa2200bd80

## Coverage analysis — refused-folder-not-staged

### Findings
- [important] plugins/openspec/hooks/guard.test.mjs:T1 / guard.mjs stagedMarkerViolation — A chain that stages the marker and commits in one command (git add -f <marker> && git commit, git commit -a on a tracked marker, git commit -- <marker>) is read before the add runs; no test pins the intended outcome (allowed or refused), so a later change is undetected; the T1 chain case pre-stages the marker.
- [nit] plugins/openspec/hooks/guard.test.mjs:T5 — The 'index cannot be read' branch is exercised only via a missing directory (findRoot fails first), not a failing git diff --cached in an opted-in repo; the gitOut-failure fallback is not reached.
- [praise] plugins/openspec/hooks/guard.test.mjs:T1-T6 — Tests spawn the real hook process, cover cd and -C directory resolution, a non-opted-in project, bypass in env versus prefix, the exact message and the shared constant against deliver-check REFUSED_DIR.

In-scope surfaces: plugins/openspec hooks (guard).
Blocking gaps (8-10 without a plan): 0
Seams checked: guardBash wiring (gitViolation ?? testBranchViolation ?? stagedMarkerViolation) -> caught by T1 (process-level exit 2 and message); commit's own directory (cd/-C) -> T1, T3; opted-in gate -> T3; bypass -> T4; read failure -> T5 (partly, F2); constant drift -> T6. Mutation runs: 0.

### Well covered
- Staged marker refused from root, subfolder, chain, cd, -C; non-commit git commands pass (T1).
- Untracked-only marker allowed (T2); exact multi-marker message (T6).

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
