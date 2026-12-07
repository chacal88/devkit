Verdict: approved
Commit: 9bec0395d601ffbc23bc0171a2031ed129f622eb

## Quality review — refused-marker-unwritable (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:358-385 — refusalMarkers extracts one reader for both folders; ENOENT is empty, other errors throw as before; common-dir marker wins on a duplicate sha, so the ADR 0048 contract is unchanged.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs — Tests cover fallback-only, both folders, duplicate sha, unwritable common dir (skipped honestly under root) and the agent text; real runs R1-R4 show both paths and the both-unwritable case with saved output.
- [nit] plugins/core/agents/commit-and-pr.md:method step 1 — The fallback marker is an untracked file in the working tree and .claude/devkit-refused/ is not gitignored; only the commit agent is told never to stage it, so another agent doing git add -A could commit it. Consider a one-line note or ignore entry.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
