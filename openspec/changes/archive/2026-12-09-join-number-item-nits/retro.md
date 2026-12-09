<!-- devkit-stage retro result=passed attempt=1 commit=350c8d1a363d415f69b1dcf9b1b00d5a905d8426 -->
## Retro: join-number-item-nits

1. Went wrong: nothing blocked the change; the plan was approved at its first digest, all gates were green first time and the review bench approved all four reviewers in round 1 with nits only. One surprise: the roadmap line said `Number(null)` "only refuses", but the code accepted an item ending ` (train 0)` over a record with no digits, so the fix is a (tiny) behaviour change and not a pure clarity edit. The change was stacked on another one that had not landed, so its PR waited for the first to land, as the board check requires.
2. Better next time: read the code a roadmap line calls "harmless" before the plan claims it, and write the corrected behaviour into the proposal; here the planner proved both new tests on a scratch copy of the base before the plan went to approval.
3. Remember: a nit line's claim about behaviour ("harmless", "only refuses") is a hypothesis; the test that pins it can show it false.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap nit's "harmless" claim was false: the old line accepted an item it should refuse | process-friction | remember | user memory |

## Proposed updates

### user memory (memory-only)
A roadmap nit that calls a code line "harmless" or "only refuses" is checked against the code (a scratch test) before the plan states it: the `Number(null)` line accepted an item ending ` (train 0)`.
- Answer: approved
