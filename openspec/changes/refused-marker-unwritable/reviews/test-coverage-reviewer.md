Verdict: approved
Commit: 9bec0395d601ffbc23bc0171a2031ed129f622eb

## Coverage analysis — refused-marker-unwritable (origin/main..HEAD)

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs refusedCommits (combined rev-parse) — git-common-dir and --show-toplevel now share one rev-parse: where --show-toplevel fails (bare repo, cwd inside .git) the common-dir marker no longer holds either; no test pins that case. Write in refused-commit.test.mjs if bare roots are supported.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs T9 — The seam is tested by extracting and running the agent's real fenced command on real git (common writable, unwritable via file or chmod, both failing), so breaking the command goes red.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs T1-T8, T10-T11 — Fallback reading, pushed/reset/other-branch ignored, dedupe, per-worktree isolation, CLI, archive phase, not-dirty, no new key, staging text and ADR amendment are each pinned.

In-scope surfaces: plugins/openspec/hooks, plugins/core/agents (+ kit copy), docs/adr.
Blocking gaps (8-10 without a plan): 0
Seams checked: agent command -> marker path (caught by T9 running the real command); marker folder -> checker (T1-T8; T4 per-worktree); agent text -> Outcome wording and Escalate (T12 and the updated pins); staging exclusion (T10, text-only pin, acceptable); both agent copies and manifest digest (T13); mutation runs: 0.

### Well covered
- Fallback read, dedupe and ordering: T1-T3.
- Dirty and next-step unaffected: T7, T8.
- Real-run AC-6: evidence R1-R4 proofs present.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
