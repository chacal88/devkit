<!-- devkit-stage retro result=passed attempt=1 commit=2bd4ce7f2bbd4e6c3f1e1a429a61cd03a3542236 -->
## Retro: planner-grep-checks-and-gate-rows

1. Went wrong: nothing blocked the change. Two small costs: `evidence.md` can be written only by the pr-verifier agent, so the conducting session's first write was refused by the guard and the file went through a verifier dispatched with a draft; and the two sentences needed two red runs (rule one alone, then both rules), which the plan had already fixed, so the one slot grant covered red (a), red (b), green and the gate.
2. Better next time: nothing new; dispatch the pr-verifier with a draft from the start when the session already holds every run's result.
3. Remember: the tasks.md bullet of the planner now carries four sentences in a fixed order (ticks, proof files, grep checks, gate parts), each pinned by its own test that also checks the order, so a later sentence is added after the last one and its test names the joint.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | With the results already in hand, dispatch the pr-verifier at once with a draft of `evidence.md`; the guard refuses the session's own write | confirmed-practice | none | project |
| 2 | Two sentences of one agent bullet: two red runs (first rule alone, then both), one slot grant | confirmed-practice | none | project |

## Proposed updates

None: both learnings confirm practice that the documents and the coordinator's memory already state.
