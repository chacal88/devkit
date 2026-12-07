Verdict: rejected
Commit: adbf983c9c1e581782bf2175439638967cafa4ac

## Spec review — roadmap-run-preopens-sessions

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs roadmapStopDecision (RS1 line: `if (current.stopping && !isDriver) return allow('stopping')`); specs/coordination-locks/spec.md requirement 'The run's session… — Partial: a typed session whose run word is `stop` and that holds the live train claim is allowed to stop by the early RS1 return, before the train rule runs; the requirement says the run's session is refused once while it holds the train claim with no train wait, and no scenario or T-34 test covers stopping plus the train claim (the spec is silent on the combination, the change resolved it silently).
- [nit] docs/openspec-flow.md, paragraph 'The run file.' — The paragraph that lists the run file's fields was not updated: it names `task` and `ended` but not the new `items`, `orders` and `wakes`; only the new 'The item sessions.' paragraph and ADR 0013's Note record them, and T-40 pins only those.
- [nit] requirements.md AC-8; tasks.md 2.7; docs/adr/roadmap-run-preopens-sessions.md header — AC-8 and task 2.7 say the ADR keeps status `proposed`, but the file reads `accepted` after the plan approval; evidence.md notes it. Spec metadata not updated to say `proposed` until approval, `accepted` after.

In-scope specs: openspec/changes/roadmap-run-preopens-sessions/specs/roadmap-conductor/spec.md, openspec/changes/roadmap-run-preopens-sessions/specs/coordination-locks/spec.md, openspec/changes/roadmap-run-preopens-sessions/specs/roadmap-coordination/spec.md, and the baseline openspec/specs/roadmap-conductor/spec.md, with requirements.md AC-1 to AC-10 and ADR [roadmap-run-preopens-sessions].

### Coverage
| Requirement | Status |
|---|---|
| roadmap-conductor: One typed command starts one waiting session per item | covered (runCmd, started, T-3 to T-10; unknown-option refusal of --after) |
| roadmap-conductor: Item sessions start only on the typed turn and only on this machine | covered (sessionNeed elsewhere, skill step 3 and 7, T-6) |
| roadmap-conductor: A typed run creates no scheduled task | covered (task cleared and named, no install-task, skill step 1 no-session-tool, T-7, T-28) |
| roadmap-conductor: A started session waits for its order | covered (item-turn rules 1 and 2, T-11, T-12) |
| roadmap-conductor: The run's session orders each item once, when it is ready | covered (orderReady, conduct, load line, T-17, T-19, T-20) |
| roadmap-conductor: A message carries only an order or a wake-up | covered (itemMessageOf, wakeDue, T-18, T-19) |
| roadmap-conductor: An ordered session drives its change with the typed run as its go-ahead | covered (skill 'An item's session', skill frontmatter kept, T-27) |
| roadmap-conductor: Typed again, the command starts sessions only for the items that have none | covered by unit tests T-8, T-9 (live proof deferred by the owner) |
| roadmap-conductor: The run's session sweeps and dispatches the train on its own turns | covered (conduct steps 1 to 4, T-20, T-21, T-23) |
| roadmap-conductor: An ordered session claims its item only when nothing holds it back | covered (item-turn rules 3 to 6, T-13 to T-16) |
| roadmap-conductor: A session that does not take its message is marked lost | covered (lostCmd, T-24) |
| roadmap-conductor: A run's end is recorded with no task to delete | covered (endRun, conduct step 3, run stop, T-22) |
| roadmap-conductor: A task an earlier run left is blocked and named once | covered (tick path kept, T-41) |
| roadmap-conductor: In a run of item sessions the run's session and the item's session do the tick's work | covered (conduct, wake, T-41 blocks task firings) |
| roadmap-conductor MODIFIED: A boarded change gets its train dispatched | covered (localFacts boarded via isConducted, T-2, T-20) |
| roadmap-conductor MODIFIED: The task fires every five minutes and a tick sweeps the run | covered (tick kept for an earlier task) |
| roadmap-conductor MODIFIED: The tick's session that holds the train's claim opens the train's pull request | covered (guard inDrive, T-38) |
| roadmap-conductor REMOVED (three requirements) | covered (code removed, Migration text present) |
| coordination-locks: An item's session is a roadmap run known from its first message | covered (ITEM_LINE, itemOfMessage, roadmapRunOf, T-30, T-31, T-39) |
| coordination-locks: An item's session never asks the owner | covered (ask, writerViolation, T-32, T-33) |
| coordination-locks: An item's session stops and hands off as a tick's session does | covered (T-34, T-35) |
| coordination-locks: The run's session holding the train's claim stops as a tick's does | partial (see F1) |
| coordination-locks MODIFIED: coordinator does not end its turn while work is ready; A conducted run's sessions stop as its ticks need; In a roadmap run a hand-off names its change | covered |
| roadmap-coordination MODIFIED: The number can change during a run; Stopping a run lets each stage end; The end of a run cleans up after itself | covered (T-22, T-37) |

Scope creep: none found. The extras (`run --recorded`, `--live`, `--live-unknown`, `noSession`, `wake_when_done`, the model of the requirements stage, the `tick-refusals` record for an item's refusals, `isConducted`/`conductedOf` copies) each derive from a requirement scenario or a design decision D-1 to D-12 that the proposal states. Documents edited are those the proposal lists. The ADR supersedes ADR 0044's decisions one by one, states the typed command as the go-ahead and keeps the owner's `4 aceito` apart from the coordinator's reading (AC-8). The live-proof deferral is not raised, as instructed.

No spec disagreement and no open recorded decision bypassed.

Test results were taken from evidence.md and proof/ as given; no test or suite file was run.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
