Verdict: approved
Commit: 251c31b2a9ecc911cec5e277409a0ad124ae37bd

## Quality review — review-writer-isolated-worktree (round 1)

### Findings
- [praise] plugins/core/skills/review-change/scripts/review-round.workflow.js:373 — The path is computed once as `file` and used by both the verdict line and the heredoc line, so the two cannot drift. The test pins the rest of the prompt to a pre-change literal.
- [nit] openspec/changes/review-writer-isolated-worktree/specs/review-round/spec.md:7 — The requirement says 'one quoted heredoc to that same path, written unquoted'. That is ambiguous: the prompt does not say the path is unquoted, and the redirection target is unquoted only per tasks.md H-2. Reword it.
- [nit] openspec/changes/review-writer-isolated-worktree/proof/real-run.md — The heredoc fallback was never run after a real Write refusal. The proof is the byte-for-byte test plus an earlier review. The change declares this limit itself, so it is acceptable.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
