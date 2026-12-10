<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: refused-commit-auto-merge-one-scan

1. Went wrong: Nothing blocked the delivery: review round 1 approved with no blocking or important finding. One evidence gate (`node scripts/test-suite.mjs --own-files`, about 14 minutes under this load) was started on a tree that did not hold the train that landed during the run; it was stopped by its task id and run again after merging `origin/main`, which cost one gate run. The PR body of the change first named no `evidence.md`, so the delivery checker asked for an edit.
2. Better next time: Before the evidence gate starts, `git fetch` and merge `origin/main` one more time, and when the coordinator reports a landing while the gate runs, stop only that gate by its task id, merge, and run it again. The PR body names the change's `evidence.md` path beside the acceptance criteria.
3. Remember: after the merge of a two-prs change the held refused commits are narrowed with `heldOnHead(root, held, head)` in `plugins/openspec/hooks/deliver-check.mjs`, one `git merge-base --is-ancestor` per held commit over the one scan's result; `refusedCommits` runs once per run, and test O-1 counts it through a git shim.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A landing during a long evidence gate makes its result stale; merge `origin/main` right before starting it and rerun when a landing is reported mid-run | process | memory | coordinator |

## Proposed updates

### user memory (memory)
A child session fetches and merges `origin/main` immediately before starting the evidence gate.
- before: the memory says to merge the base before the last verify and review
+ after: also immediately before the evidence gate starts, and a landing reported during the gate means stopping that gate by its task id, merging, and running it again
- Answer: approved
- Applied: yes
