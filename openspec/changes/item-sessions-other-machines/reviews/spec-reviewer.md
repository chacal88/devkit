Verdict: approved
Commit: fa41bd966c6cd47059bfd0630ca71a75df82c588

## Spec review — item-sessions-other-machines

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs boardPlaces, remoteWords — Gap: requirement "The board names the machine of a remote item's session" (scenarios "A remote item with its session" and "A remote item without a session") was not delivered for a remote item with no folder here. · fixed in 1e79d227
- [important] openspec/specs/roadmap-coordination/spec.md, "A change opens on the machine with the fewest open changes" and "A typed command resumes from the files" — The two canonical roadmap-coordination requirements disagreed with the roadmap-conductor delta about items of a listed machine, and the change carried no MODIFIED delta for them. · fixed in 2e858141
- [important] openspec/specs/roadmap-conductor/spec.md, scenarios "A session that is no longer the item's" and "An ordered item whose session closed" — Canonical scenarios left unmodified contradicted the delta for a remote item's replaced session and restarted session. · fixed in 2e858141
- [important] openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md; design.md E-1 — No requirement stated that a remote item's owner lines, delegated gates and boarded hold do not reach the run's session. · fixed in 2e858141
- [important] openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md, "An item's session starts with its waiting title" — The delta said a run typed again keeps the queue's titles, while the code also drops the titles of an item whose machine left the setting, a rule stated in the design only. · fixed in 2e858141
- [nit] plugins/openspec/hooks/roadmap-loop.mjs runCmd and conductCmd — A closed remote session whose restart found the machine silent or its pack wrong stayed recorded, so a later conduct could write an order for it. · fixed in 1e79d227
- [nit] docs/openspec-flow.md "Other machines" — The sentences the design promised (one machine at a time, connection named after the hostname, a remote item stops at its first owner gate or train) were missing from the docs. · fixed in 1e79d227
- [nit] openspec/changes/item-sessions-other-machines/tasks.md:62 (task 1.12); evidence.md "Named runs" — Task 1.12 is ticked and names proof/green-1.txt, which does not exist; evidence.md and design D-19 say the file is missing and name the later runs that cover its tests.
- [nit] openspec/changes/item-sessions-other-machines/proposal.md:25 and :79-86; design.md:667, :1157, :1176 — The plan still says question 6 and escalation E-3 are open and ADR item-sessions-other-machines-lost-reply is only proposed, while the record is accepted and approval.md holds the owner's "Aprovo e aceito".
- [nit] openspec/changes/item-sessions-other-machines/specs/roadmap-coordination/spec.md:69-74 and :107-112; specs/roadmap-conductor/spec.md:355-364 — "Stopping a run orders nothing new and records its end once none is in flight", "A run of item sessions ends by itself" and "A run's end is recorded with no task to delete" end a stopped run once nothing is live, without naming the exception that the added "A run is not recorded stopped while an order may still arrive" makes for up to 60 seconds.
- [nit] openspec/changes/item-sessions-other-machines/design.md:1122 (R-16); plugins/openspec/hooks/roadmap-loop.mjs itemOrderCmd — R-16 (and the accepted record's Consequences) name two writes that undo a stop typed on the other machine, but a redo of a confirmed order not taken up for 30 minutes also clears it, as evidence.md "Known limits" states; the requirement "A stop reaches the listed machines" (the next order written there clears the flag) covers the behaviour.

In-scope specs: openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md, openspec/changes/item-sessions-other-machines/specs/roadmap-coordination/spec.md, openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/change-state/spec.md

### Coverage

| Requirement (roadmap-conductor delta) | Status |
|---------------------|--------|
| Item sessions start only on the typed turn, here or on a listed machine | covered |
| A change opens on its own machine and is left to the machine that claims it | covered |
| An item's session starts with its waiting title | covered |
| The run's session renames the idle item sessions | covered |
| The run's session orders each item once, when it is ready | covered |
| The owner's gates wait in one place | covered |
| A boarded change gets its train dispatched | covered |
| A started session waits for its order | covered |
| Typed again, the command starts sessions only for the items that have none | covered |
| The run's session sweeps and dispatches the train on its own turns | covered |
| A run's end is recorded with no task to delete | covered |
| A remote start that cannot be made is a named reason | covered |
| An error a listed machine answers with is said in its own words | covered |
| A remote item's prompt and messages name its machine's pack | covered |
| A remote item's order is written on its machine before its message | covered |
| An order whose answer is lost is kept as not confirmed | covered |
| A remote item is ordered and woken by its own machine | covered |
| A recorded remote session is kept by the host's answer | covered |
| The board names the machine of a remote item's session | covered |
| A remote item started again gets a new order on its machine | covered |
| A stop reaches the listed machines | covered |
| A run is not recorded stopped while an order may still arrive | covered |
| Start anyway reaches the items a listed machine's load holds | covered |
| An ended run on a listed machine leaves nothing on the next order | covered |
| The machines setting is read on every turn | covered |

| Requirement (roadmap-coordination delta) | Status |
|---------------------|--------|
| A change opens on the machine with the fewest open changes | covered |
| A typed command resumes from the files | covered |
| Stopping a run orders nothing new and records its end once none is in flight | covered |
| The owner can start held changes anyway | covered |
| A run of item sessions ends by itself | covered |

### Recorded decisions

- Phase 6 follows ADR [item-sessions-other-machines-lost-reply], accepted with the owner's words: which answers are definite, the unconfirmed order, the 60 s before a stopped end, and a start anyway whose answer is lost. It amends decisions 3 and 4 of ADR [item-sessions-other-machines-remote-controls], and the added and changed requirements follow it. No scope creep was found: each behaviour added since d9019d32 derives from a requirement or scenario of the roadmap-conductor delta.
- The missing real run is read as ADR [item-sessions-other-machines-remote-proof] and decision 5 of the lost-reply record decide, not as a defect. The line `item-sessions-other-machines-live-proof` names the lost-answer and error cases too.

### Method

- Re-review: the previous findings and what changed since d9019d32. The canonical spec changes that came with the merge of `origin/main` were not reviewed; the five requirements the roadmap-coordination delta modifies are unchanged in the canonical spec over that range, so the merge does not collide with the delta.
- No test suite was run and no command of the change was run: coverage is read from the specs, the code, the test diff and the docs.

### Summary
- 11 findings (1 blocking, 4 important, 6 nit) + 0 praise; open: F8, F9, F10, F11; fixed: F1, F2, F3, F4, F5, F6, F7; refuted: none
