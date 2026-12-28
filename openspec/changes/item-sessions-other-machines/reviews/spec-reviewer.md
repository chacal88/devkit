Verdict: rejected
Commit: 6b905d359dd1690965d09e201c2c82d0fb605f08

## Spec review — item-sessions-other-machines

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs:458 and :652-656 (boardRows, stateRow) — Gap: requirement "The board names the machine of a remote item's session" (scenarios "A remote item with its session" and "A remote item without a session") is not delivered: a remote item has no folder here, so it is never a class `open` line and never reaches stateRow (claimed: line 458 prints remoteText; placed and unopened: `ready to start`); reproduced with a claimed and a placed item whose session `started` recorded, and neither board says `has a session on far`; T-35 and T-46 pass only because `addOpen` puts the folder in this clone, which D-1 rule 1 classifies as local (the same branch also prints `waits: the run is stopping` with no machine on a stopping run, a case the delta does not state).
- [important] openspec/specs/roadmap-coordination/spec.md:362-366 and :1329-1331 — Two specs disagree and the delta modifies only roadmap-conductor: "A change opens on the machine with the fewest open changes" still says every change opens on this machine and none is opened for a listed one, and scenario "A change claimed by another machine" (requirement "A typed command resumes from the files") still says the typed command says once that another machine holds it, while the delta starts a placed or claimed item's session on the listed machine, which opens or drives it there with no such line; the owner decides which is authoritative and the losing text needs a MODIFIED delta.
- [important] openspec/specs/roadmap-conductor/spec.md:750-752 and :886-888; roadmap-loop.mjs:1620 area and :1716-1719 — Canonical scenarios left unmodified now contradict the delta for a remote item: "A session that is no longer the item's" (requirement "A started session waits for its order") says a replaced marker prints that it is no longer the session, but `--remote` prints the waiting line; "An ordered item whose session closed" (requirement "Typed again, the command starts sessions only for the items that have none") says no second order is recorded and the new session is woken, but a remote restart drops the order and records a new one.
- [important] openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md (no clause); design.md Escalations E-1 — A remote item's owner lines, delegated gates and boarded hold are written in the other machine's run file, which nobody conducts, against "The owner's gates wait in one place" (scenario "A plan waits"), "A boarded change gets its train dispatched" ("No boarded change SHALL wait without a dispatch") and "The run's session sweeps and dispatches the train on its own turns"; the owner accepted this with the plan approval (question 3) and the follow-up line `remote-item-gates-relay` exists, but no requirement states the exception, so the spec needs an extension.
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1620 — Requirement "An item's session starts with its waiting title" says a run typed again SHALL keep the queue's `titles` and drop the others, but a queued item classified `none` also loses its `titles` entry (design D-1 asks it, the delta does not): partial coverage, the spec ambiguity resolved in the design only.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs runCmd (noSession) and conductCmd (remoteIds) — Requirement "A remote start that cannot be made is a named reason": when a closed remote session's restart finds the machine silent or its pack wrong, the item is listed without a session but the run file keeps the old session, so a later `conduct` can write an order there for the closed session until the send errs and `lost` marks it.
- [nit] docs/openspec-flow.md "Other machines"; design.md risks R-4 and R-5 — Design says the docs tell the owner to type one roadmap's run on one machine at a time and to name the connection after the hostname; neither sentence is in docs/openspec-flow.md, the README or the skill, and the doc does not say a remote item stops at its first owner gate or train.
- [nit] openspec/changes/item-sessions-other-machines/tasks.md task 1.12; evidence.md "Named runs" — Task 1.12 is ticked and names `proof/green-1.txt`, which does not exist; evidence.md says so.

In-scope specs: openspec/changes/item-sessions-other-machines/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/change-state/spec.md

### Coverage

| Requirement (delta) | Status |
|---------------------|--------|
| Item sessions start only on the typed turn, here or on a listed machine | covered |
| A change opens on its own machine and is left to the machine that claims it | covered |
| An item's session starts with its waiting title | partial (F5) |
| The run's session renames the idle item sessions | covered |
| The run's session orders each item once, when it is ready | covered |
| A remote start that cannot be made is a named reason | covered (F6) |
| A remote item's prompt and messages name its machine's pack | covered |
| A remote item's order is written on its machine before its message | covered |
| A remote item is ordered and woken by its own machine | covered |
| A recorded remote session is kept by the host's answer | covered |
| The board names the machine of a remote item's session | missing (F1) |
| A remote item started again gets a new order on its machine | covered |

### Recorded decisions

- Both ADRs of the change are accepted; `approval.md` quotes the owner accepting the second one and answering questions 3 and 4. The missing real run is read as ADR [item-sessions-other-machines-remote-proof] decides, not as a defect. The follow-up line `item-sessions-other-machines-live-proof` is in openspec/roadmaps/coordinator.md.
- F2 is a disagreement between two specs and needs the owner to say which text is authoritative.

### Method

- No test suite was run. F1 was reproduced by a one-off script that ran `run`, `started` and `status` on temporary fixture projects, removed afterwards.

### Summary
- 8 findings (1 blocking, 4 important, 3 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6, F7, F8; fixed: none; refuted: none
