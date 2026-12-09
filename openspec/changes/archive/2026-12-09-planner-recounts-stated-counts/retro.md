<!-- devkit-stage retro result=passed attempt=1 commit=bc3477d9f6bb27950e86d62c6ce55a1531afc04f -->
## Retro: planner-recounts-stated-counts

1. Went wrong: nothing blocked the change. The conducting session's own write of `evidence.md` was refused again by the guard (only the pr-verifier writes it), as in the sibling change, so the verifier was dispatched with a draft; the rest followed the plan: one test, one red run, one sentence, green, gate, in one slot grant.
2. Better next time: nothing new; the rule already says to dispatch the pr-verifier with a draft when the session holds the results.
3. Remember: the planner's tasks.md bullet now ends with the recount sentence after the gate-part sentence, and its test names the joint; a recount rule is a prose rule only, with no checker, so a recurring slip of a stated count would need a mechanical check as a separate change.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The recount rule is prose only; if a stated count slips again, a mechanical check of stated counts is a separate change | observation | none | project |
| 2 | Dispatch the pr-verifier with a draft of `evidence.md` once the results are in hand | confirmed-practice | none | project |

## Proposed updates

None: both learnings confirm practice that the documents and the coordinator's memory already state, or record an observation with no action.
