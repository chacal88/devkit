<!-- devkit-stage retro result=passed attempt=1 commit=d644faa067717afd0980309ea70ad628ad1cd7a0 -->
## Retro: train-sim-worktrees

1. Went wrong: the line was already delivered when its session started. The three worktrees were gone and `train-head.mjs` (train-head-gate, ADR 0046) already removed its worktree, so the change only ticked the line and recorded proof. Twice the roadmap file conflicted on merge, because trains 69 and 70 also ticked lines in the same block.
2. Better next time: the first step of a roadmap line that names a leak or a missing script is to check `origin/main` for it, and a line found stale is closed by the coordinator at once.
3. Remember: ticks of neighbouring lines in `openspec/roadmaps/coordinator.md` conflict; keep both sides and take the base's ticks.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap line whose work an earlier change already delivered costs a whole change to close; check `origin/main` for the leak or script before opening one | process | memory-only | user |

## Proposed updates

### user memory (memory-only)
Before opening a change for a roadmap line that names a leak, a missing script or a fix, check `origin/main` (files, `git worktree list`, tests) for it: when it is already delivered, tell the coordinator and close the line with a small docs change.
- Answer: approved
- Delegated to the coordinator session in `openspec/standing-answers.md:7`: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
