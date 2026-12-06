<!-- devkit-stage retro result=pending attempt=1 commit=a518151f4d3cd2e37a1a6548219f14f4708e71ce -->
## Retro: kit-manifest-stale-digest

1. Went wrong: the roadmap line described a stale digest that no longer existed on main, so the real work was the missing guard. The first delivery's tests read the real `.compozy/` state, so train 67 (PR 287 left the real manifest stale) turned PR 290 red until `copyOfKit()` started from a consistent copy. Two reviewer verdict files were first written into the session's own worktree instead of the change worktree.
2. Better next time: a fixture for a check starts consistent and corrupts only its own line; real-repo tests stay as the single tripwire. A brief for reviewer agents in a second worktree names the change worktree path and the shell heredoc up front.
3. Remember: a change that touches an agent runs `install-kit.mjs .` in the same PR.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Check fixtures start consistent | bug-class | memory-only | project |
| 2 | Verdict files in a second worktree need the path in the brief | process-friction | memory-only | project |

## Proposed updates

None.
