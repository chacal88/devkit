<!-- devkit-stage retro result=passed attempt=1 commit=c72072061c02ca17a919540a0f69106597f4b1c3 -->
# Retro: adr-stale-number-lines-2

1. Went wrong: the session opened the change from an app-made worktree and kept working there, so the
   agents it dispatched (the pr-verifier, then the two reviewers' stage 3) were refused when they wrote
   `evidence.md` and `reviews/*.md` into the change's own worktree. Two stage-3 rounds were lost before the
   session entered the change's worktree.
2. Better next time: enter the change's worktree right after `open`, before the first agent that writes a
   file of the change.
3. Remember: an agent dispatched from the app-made worktree cannot write into the change's worktree.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Enter the change's worktree right after `open` | environment | memory-only | user |

## Proposed updates

### user memory (memory-only)
After `open`, enter the change's worktree before dispatching any agent that writes a change file; an agent started from the app-made worktree is refused there, and a shell write to get around it is refused too.
- Answered by: the coordinator's session on the owner's delegation, 2026-12-08
- Answer: approved
- Applied: yes
