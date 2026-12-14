# MODIFIED requirements whose own text changed

No SHALL left a requirement: in every MODIFIED requirement of the seven deltas the count of `SHALL` is the same
before and after. The other MODIFIED requirements change scenarios only.

| Requirement | Condition before | Condition after | Seen by | Pinned by |
|---|---|---|---|---|
| `coordination-locks`: A conducted roadmap run's stop is judged by its sessions' rules | the run file records its task, its item sessions or its end | it records its item sessions or its end | `Stop` hook (`guard.mjs stop`, `roadmap-loop.mjs#roadmapStopDecision`) | predicate: `guard.test.mjs` `tick-leftover-code-removal T6`, `sessions T-2 isConducted`; no test drives this hook with a task-only run |
| `coordination-locks`: A tick's session does not stop while its claim's drive has no wait | the run file records its scheduled task, its item sessions or its end | it records its item sessions or its end | `Stop` hook, the same function | the same |
| `coordination-locks`: The run's session holding the train's claim stops as a tick's does | the run file records its scheduled task, its item sessions or its end | it records its item sessions or its end | `Stop` hook, the same function | predicate as above; the claim's rule by `conductor locks stop: the run's session holding the live train claim ...` |
| `coordination-locks`: In a conducted roadmap run only a claiming session hands work | the run file records its task, or its item sessions and no end | it records its item sessions and no end | `PreToolUse` hook on `Agent` (`guard.mjs agent`), not a stop hook | predicate as above; `conductor locks agent: the typed session of a conducted run hands nothing ...` |
| `coordination-locks`: A roadmap run is known from the typed roadmap command and the loop's line | any argument, `tick` included | any argument | the run detection of the locks (`roadmapRunOf`) | `D-5 roadmapRunOf ...`; `tick` is an ordinary argument (`tick-leftover-code-removal T1`) |
| `change-coordination`: Only a change's own sessions set their title | never the run's session, a tick's session, ... | never the run's session, ... | the loop's title step | `session-titles T18`, `T20`, `T22` |
| `roadmap-conductor`: One read-only mediator per overlapping group | a driver's session (a tick's or an item's) starts it | an item's session starts it | `PreToolUse` hook on `Agent` | `sessions T-35 hand-off`, `overlap AC-1 lock`, `overlap AC-3 lock` |
| `roadmap-conductor`: The mediator's proposal decides nothing | the proposal goes to the driver's session (a tick's or an item's) | it goes to the item's session | the skill's drive part; the writes by the file lock | `overlap AC-6 text`, `overlap AC-6 guard` |

The scenarios of `change-state` "Each entry carries the time its state began" and `roadmap-coordination` "The board
places each open change by its state" now say "item sessions and no end" where they said "records its task".

## Added by review round 1

| Requirement | Condition before | Condition after | Seen by | Pinned by |
|---|---|---|---|---|
| `coordination-locks`: The roadmap coordinator does not stop while a run's work is ready | no scheduled task, no item session and no end | no item session and no end | `Stop` hook | the round's new task-only stop test |
| `coordination-locks`: In a typed roadmap run a hand-off names an open change | no task, and either no item session or the run's end | no item session, or the run's end | `PreToolUse` hook on `Agent` | `conductedOf`/`isConducted` tests, `guard.test.mjs` roadmap hand-off cases |
| `roadmap-coordination`: The number can change during a run | under way: its task exists, or item sessions and no end | item sessions and no end | the typed command | `sessions T-2 isConducted` |
| `roadmap-coordination`: Stopping a run orders nothing new | a run with an earlier task records its end | a task-only file records no end | the typed stop | `sessions T-5` |
| `roadmap-coordination`: The end of a run cleans up after itself | the watch first shows the delete-the-task line | no such line | `owner-watch` | `conductor AC-9 stop` |
| `roadmap-coordination`: delivery decisions judged from a fetched base | `run`, `next`, `tick`, `helper-next`, `wait` | the same without `tick` | the loop | `sessions T-1` (no `tick` verb) |
| `roadmap-conductor`: A tick's session hands each stage one level below it | the review round as a Workflow | the review round with the Agent tool | the skill's drive part | skill text tests |

`roadmap-conductor` "A delegated gate is recorded with the quoted standing answer" is removed and
`"... recorded by the run's session ..."` added: here one `SHALL` leaves, "its item SHALL never be claimed", which
the code of a run of item sessions never did. `roadmap-coordination` "readers never fetch" is replaced to drop the
prompt hook. Every other requirement of these tables keeps its `SHALL` count.
