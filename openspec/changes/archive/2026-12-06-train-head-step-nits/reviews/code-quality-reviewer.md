Verdict: approved
Commit: 0b9cb6743fd5c023f03686592e2010983677c74f

## Quality review — train-head-step-nits (round 1)

### Findings
- [nit] plugins/openspec/hooks/train-head.mjs:236 — With the repo-wide prune gone, if dropHead's `git worktree remove` fails and rmSync deletes the folder, the registration is orphaned for good: sweepHeads skips it because the owner file is gone (owner === null). Rare; consider a targeted cleanup of that one path.
- [praise] plugins/openspec/hooks/train-head.mjs:onHead — The join's end is held until a signal is checked, so every end after a signal is interrupted. This replaces the scattered checks with one rule.
- [praise] plugins/openspec/hooks/deliver-check.mjs:openspecOnlySince — The helper reuses resolvesAll, leaves out the change's own evidence/proof files with a stated reason, and has one test per side (T1, T2, T3). The spec delta matches the code.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
