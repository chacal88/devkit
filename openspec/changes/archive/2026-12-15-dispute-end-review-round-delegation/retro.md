<!-- devkit-stage retro result=pending attempt=1 commit=8a822a8b21c6208cccaa2707092415618f2beeaa -->
## Retro: dispute-end-review-round-delegation

1. Went wrong: the roadmap carried two lines under one request, and one of them (the item sessions on another machines) was not `devkit-lite` at all: it needs an ADR superseding ADR 0054 decision 10 and a new field on the `start-session` action. The grill found it only after the change was opened, so the coordinator had to split the work. Smaller slips: the plan counted 13 files for the evidence gate while the test map selected 14, and the first PR body lacked the change id and the evidence path, so the loop asked for an `edit-pr-body` step.
2. Better next time: classify each roadmap line on its own before a session takes two of them, and look for a decision of an accepted ADR that the line reverses. Count the gate's files from `scripts/test-map.json` while writing the plan, and write the change id and the evidence path in the PR body at `open-pr`.
3. Remember: a line that reverses an accepted ADR decision is an architecture change, never a lite one.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap line that reverses an ADR decision was planned as a lite change | process-friction | memory-only | project |
| 2 | The gate's file count was written without reading the test map | process-friction | memory-only | project |
| 3 | The PR body missed the change id and the evidence path | tooling | memory-only | project |

## Proposed updates

None.
