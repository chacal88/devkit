<!-- devkit-stage retro result=passed attempt=1 commit=9b2e752c3cbfe287227a5cab67e5fb25b2b96aeb -->
## Retro: plan-proof-files-extracted-lines

1. Went wrong: nothing blocked the change. The first review stage went stale when the base advanced (a train landed) before the verdict files were written; merging the base brought none of the change's own files, so the verdicts were written at the merged head and the merge check stayed green. The first wording of the sentence also claimed more than it needed to about the repository, and was softened at the coordinator's request before the plan was approved.
2. Better next time: nothing new; the existing rule (merge the base before the last verify and review) already covers the stale head.
3. Remember: the one-sentence planner change followed the same sequence as its sibling (sentence first, scratch revert for the red run, restore, `gen-agents.mjs --check`, green, gate, all in one slot grant), and its real planner run covered the proof-file case with extracted lines only and home paths redacted.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A base that advances during a review round stales the head: merge it, check it brought none of the change's own files, write the verdicts at the merged head | confirmed-practice | none | project |
| 2 | One-pass sentence, scratch revert for the red run, restore, green and gate in one grant | confirmed-practice | none | project |

## Proposed updates

None: both learnings confirm practice that the documents and the coordinator's memory already state.
