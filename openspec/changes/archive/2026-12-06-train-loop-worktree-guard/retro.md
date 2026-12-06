<!-- devkit-stage retro result=pending attempt=1 commit=7170f0e80ef2b4b2ad5b2422c077a9a1fd3cf2cb -->
## Retro: train-loop-worktree-guard

1. Went wrong: nothing that needed a correction. The review round found only nits; the one known limit (`git branch -d` judges a branch with no upstream against the session's HEAD) is in the proposal and does not apply to a train branch the departure cut, which always has an upstream.
2. Better next time: the gate proofs under `proof/` should carry the `uptime` line the tasks ask for, so the evidence needs no note about it.
3. Remember: a command the loop prints for the session to run names no folder, so it works from any worktree of the project.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Gate proofs lacked the load line the tasks asked for | process-friction | memory-only | project |

## Proposed updates

None.
