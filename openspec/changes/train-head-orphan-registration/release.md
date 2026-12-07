# Release note

packs:
- devkit-openspec: patch

## the simulated train head drops the registration of a worktree git could not remove

- **devkit-openspec**: when `git worktree remove --force` of a scratch worktree fails (the step's own head, a
  dead run's leftover the next run sweeps, or a train's scratch worktree), `dropHead` of `train-head.mjs` now also
  deletes that one worktree's registration under `<git common dir>/worktrees/` after deleting its folder, so
  `git worktree list` no longer keeps it for good. It still runs no `git worktree prune`: another run's
  registration stays. A removal that succeeds works as before.
