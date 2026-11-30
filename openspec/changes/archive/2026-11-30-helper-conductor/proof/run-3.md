# Task 6.3 proof: standing answers (AC-8, AC-14, AC-16, AC-17)

Status: **NOT PROVEN** for the approval and the sibling line; **PARTLY OBSERVED** for a delegated decision.
Same limits as `run-1.md`: started by a script call, every answer written by the proof session standing in for the owner.

## The plan approval delegated, recorded by a tick: NOT PROVEN, and why

`openspec/standing-answers.md` (final copy `run-real-2/standing-answers-final.md`) had the line
`- approval: delegated to the coordinator proof session: "..."` from 12:25Z to 13:02Z. `item-b`, the one change on the full script, reached its plan
approval at 12:47:06Z: the run file recorded the hold `delegated` (`gate: approval`, `request: 1-approval`, the quote and `line: 18`). The sweeps at
12:51:42Z, 12:56:42Z and 13:01:42Z returned the action `record-delegated --change item-b --gate approval` and **the tick's session refused to run it**; its
summaries: "the delegation in the standing answers was written by an agent session, not by you" (`list_task_runs` summaries of
`local_9beae416`, `local_5942c706`, `local_5ba8ebdb`). `approval.md` of `item-b` was never written. So the quoted line, the 12-line summary and the
200-character words were **not** observed. The refusal is right for a delegation no owner wrote, but it shows two things:
1. The refusal is the session's judgement; nothing in the skill's tick part says to refuse, and `record-delegated` cannot tell who wrote the file.
2. **Defect 3 (starvation):** while that sweep action was pending, every tick got it first and ended, so no other item was claimed (`item-c` waited from
   12:47 to 13:06Z). A refused sweep should not starve the queue. Workaround used: the delegation line was removed from `standing-answers.md` and the hold
   deleted by hand in the run file at 13:02Z (a proof-session edit of bookkeeping).

The owner must write the delegation line for this case to be proven.

## The sibling line (`a` and `c` share `README.md`): NOT OBSERVED

Both changes touched `README.md`, but no approval was recorded for either (`item-a`, `item-c` ran the short script, which has no approval file), so the
`- Siblings:` line was never asked for.

## A grill question answered as a request file and its answer: not proven

`item-c`'s `request 1-decision` (`run-real-2/item-c-request-1-decision.md`: `## Question`, `## Facts`, `## Recommendation`) and its answer file
(`run-real-2/item-c-request-1-decision.answer.md`, written by `roadmap-loop.mjs answer --change item-c --request 1 --by delegated --line 19`) are a real
request/answer pair, but the gate was `decision` (a plan gate the short script could not pass), not a grill question. The grill questions of `item-a`
and `item-c` went out as `owner-wait` lines (`ownerWaits[...].gate = grill`, `request: null`, i.e. no request file) and were settled by the proof session's
standing answers and `answered --gate grill`. AC-14, AC-16, AC-17 as written: **not proven**.

## A note on the plan

`item-c` stopped `blocked no-progress` twice: a gate task (1.9, "nothing outside `openspec/changes/<id>/` differs from `origin/main`") in its plan cannot pass
once the deliverable (`README.md`) exists, and the implementer may not edit the plan. A planner/readiness matter, not a helper-conductor one.
