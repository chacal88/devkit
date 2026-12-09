<!-- devkit-stage retro result=pending attempt=1 commit=2bd4ce7f2bbd4e6c3f1e1a429a61cd03a3542236 -->
## Retro: train-join-passes-train-number

1. Went wrong: nothing blocked the change: the plan was approved at its first digest, the three gates were green first time and the review bench approved all four reviewers in round 1 with nits only (leading zeros in `--train`, the probe build's number not asserted). One cost: the sandbox's own hook timeouts delayed every coordinator message, so the slot and approval hand-offs were repeated.
2. Better next time: the planner proved D1's `train/4` setup on a scratch copy of the base before the plan went to approval, which made the one open risk of the plan a checked fact; keep doing that for a plan whose test needs a setup the code might refuse.
3. Remember: a join option that replaces a branch read keeps the branch read as the fallback, so a join run by hand is unchanged and no existing test moves.

| # | Learning | kind | action | scope |
|---|---|---|---|---|

## Proposed updates

None.
