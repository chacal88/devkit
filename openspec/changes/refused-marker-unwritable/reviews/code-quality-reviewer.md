Verdict: approved
Commit: f4335128e4bacec3b2c07d98c312d7cbdd892309

## Quality review — refused-marker-unwritable (round 1, stale-only re-check)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:358-385 — refusalMarkers extracts one reader for both folders; ENOENT is empty, other errors throw; common-dir marker wins on duplicate sha.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs — Tests cover fallback-only, both folders, duplicate sha, unwritable common dir and the agent text; real runs R1-R4 saved.
- [nit] plugins/core/agents/commit-and-pr.md:method step 1 — The fallback marker dir .claude/devkit-refused/ is not gitignored and only the commit agent is told never to stage it; now deferred to a roadmap follow-up line (tasks.md), still open.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
