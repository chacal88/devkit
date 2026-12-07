# Release note

packs:
- devkit-openspec: patch

## the simulated train head drops the registration of a worktree git could not remove

- **devkit-openspec**: when `git worktree remove --force` of a scratch worktree fails (the step's own head, a
  dead run's leftover the next run sweeps, or a train's scratch worktree), `dropHead` of `train-head.mjs` now also
  deletes that one worktree's registration once its folder is gone, so `git worktree list` no longer keeps it
  for good. Only a real folder inside `<git common dir>/worktrees/` whose `gitdir` points at the removed folder
  is deleted; anything else is left, and the step says on stderr why the worktree stays registered. It still
  runs no `git worktree prune`: another run's registration stays. A removal that succeeds works as before.
