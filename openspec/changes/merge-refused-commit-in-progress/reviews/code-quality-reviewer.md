Verdict: approved
Commit: 6fef52c9a90f5212b09c5a06b95244219be1ffa1

## Quality review — merge-refused-commit-in-progress (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:1579 — One exported reader of MERGE_HEAD, reused by supportState, pinned by a source-reading test (T8); no duplicated reader.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3383 — commitStep wraps the three commit returns in one place; the state field is present only during a merge, so the baseline is untouched (T9 negative case).
- [nit] plugins/openspec/hooks/deliver-check.mjs:1586 — The second git call in mergeInProgress (diff --diff-filter=U) is outside the try, so a git failure there would throw out of collectState, which now calls it on every run; the old supportState path had the same exposure but only for a support worktree.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
