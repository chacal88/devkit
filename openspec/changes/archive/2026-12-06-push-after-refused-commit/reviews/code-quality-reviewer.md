Verdict: approved
Commit: fbd1eadbb9e871c607aa5950f26e9d66633bb360

## Quality review — push-after-refused-commit (round 1)

### Findings
- [praise] plugins/openspec/hooks/deliver-check.mjs:364 — refusedCommits reads the marker as a fact on every pass (unpushed range minus remote tips), so stale markers need no clearing; an unreadable marker still holds and an unlistable folder throws rather than silently releasing the hold.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs:1 — Tests cover each variant: pushed, rewritten away, other branch, linked worktree, support ref, empty/unreadable marker, non-sha names, ENOTDIR; 15 tests pass on a foreground run.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3507 — refusedCommits throws on an unlistable marker folder and the call site does not catch it; the design chose this, but a one-line comment at the call site saying where the throw surfaces would help the reader.
- [nit] plugins/openspec/hooks/deliver-check.mjs:380 — One ^sha argument per remote-tracking tip goes on the rev-list command line; a clone with thousands of remote refs could near the argument limit. Passing --not --remotes would avoid it.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
