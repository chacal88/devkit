<!-- devkit-stage retro result=passed attempt=1 commit=1faf568244df51aff2d152bbec498a047b1feb92 -->
## Retro: roadmap-run-preopens-sessions

1. Went wrong: The plan changed three times after its first approval. A kept-tests list and a check clause (the `roadmap-named` test) had to enter `proposal.md` and `tasks.md`, which are part of the plan digest, so each edit staled the approval and the readiness, and a GitHub-marketplace install in the live-run setup would have overwritten the owner's global `devkit` record and had to be replanned. Review round 1 then rejected on two important findings: the ADR's acceptance line cited a delegated approval as the owner's own acceptance (ADR 0052 says a delegated approval accepts no record), and the spec was silent on a stopping run whose typed session holds the train claim (the stop already won on the base, and no scenario or test said so). The merge of train 78 staled the four approved reviews, which were run again at no round cost, and the main branch took ADR number 0053 while this change was in flight, so the train head numbered the record 0054. The first live run stopped at the host: the app does not read the agents of a project plugin from a directory marketplace, so the ordered session could not dispatch `change-planner`, and the live proof of AC-6 and the failure paths is deferred.

2. Better next time: Put the lists that enter the plan digest (kept tests, check clauses) in the first plan, found by searching the tests that pin the rules the plan replaces before the approval, not after the first gate. Check each owner quote in an ADR against the record that is the owner's own words (a typed message, not a relay) before the review round. When a plan names a joined condition (a stop beside a train claim), give each side a scenario and a test in the first plan. Run the live proof in a project where the app loads the packs before the plan is final. Number-free ADR text stays valid when the base takes a number; keep it that way.

3. Remember: A change that reverses a decision of an accepted ADR names each reversed decision in its own record and keeps the owner's typed words apart from a coordinator's reading; the owner's own typed message is the only acceptance.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Six open follow-ups of this change (an unsent wake that `conduct` recorded is not redone, sessions on another machine, a stale board text, the mediator reachable from an item's session, the stopping session that holds the train claim, the live proof of AC-6, three code nits) need a round | process-friction | followup | project |
| 2 | The run-file paragraph of `docs/openspec-flow.md` lists the fields of the old run file only | doc-gap | doc-update | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (doc-update)
Add a round with the open follow-ups of roadmap-run-preopens-sessions, one line each.
- before: no round 61
+ after: ## Round 61: follow-ups of roadmap-run-preopens-sessions
+ after: - [ ] unsent-wake-redo (after: roadmap-run-preopens-sessions) — found by roadmap-run-preopens-sessions' retro (2026-12-06): a wake that `conduct` recorded in `wakes` but the run's session did not send is not redone until its key changes; give the wake a sent mark or let `conduct` print it again after a bound.
+ after: - [ ] item-sessions-other-machines (after: roadmap-run-preopens-sessions) — left open by roadmap-run-preopens-sessions (2026-12-06): an item placed on another machine is listed as without a session and never started; a later change may open the waiting session there through the run's own machine list.
+ after: - [ ] board-next-tick-wording (after: roadmap-run-preopens-sessions) — found by the review of roadmap-run-preopens-sessions (2026-12-06): the message `running.next-tick` ("goes on at the next tick of the run") in `plugins/openspec/hooks/change-loop.mjs` is stale for an items run, which has no tick.
+ after: - [ ] mediator-from-item-session (after: roadmap-run-preopens-sessions) — found by the retro of roadmap-run-preopens-sessions (2026-12-06): the overlap mediator is now also reachable from an item's session, and D-11 of that change's design only names the run's session; record it in the roadmap skill and its tests.
+ after: - [ ] stop-with-train-claim (after: roadmap-run-preopens-sessions) — found by the spec review of roadmap-run-preopens-sessions (2026-12-06): a stopping typed session that holds the live train claim is allowed to stop (T-42 pins it); decide whether it should release the claim or hand it over first.
+ after: - [ ] items-run-live-proof (after: roadmap-run-preopens-sessions) — left open by roadmap-run-preopens-sessions (2026-12-06): the live proof of AC-6 (a second typed run starts sessions only for items that have none) and of the failure paths (a start the host refuses, a closed session, `lost`), in a project where the app loads the packs of the plugin marketplace.
+ after: - [ ] roadmap-loop-sessions-nits (after: roadmap-run-preopens-sessions) — review nits of roadmap-run-preopens-sessions (2026-12-06), none blocking: `roadmap-loop.mjs` still imports `taskIdOf`, `promptOf` and `isTaskIdOf`, which nothing uses; `conduct` accepts `--machines` and never reads it; the parity test of `conductedOf` in `guard.mjs` lacks a malformed item.

Answered by the coordinator's session on the owner's delegation (`delegated to the coordinator session: "the coordinator answers every retro proposal of a coordinated change"`, openspec/standing-answers.md:7), 2026-12-06.
- Answer: approved
- Applied: yes

### `docs/openspec-flow.md` (doc-update)
List the new fields in the paragraph "The run file."
- before: the scheduled task (`task`) and the end (`ended`)
+ after: the scheduled task of a run that has one (`task`, null in an items run), the item sessions of an items run (`items`), the orders (`orders`), the wake-ups (`wakes`) and the end (`ended`)

Answered by the coordinator's session on the owner's delegation (`delegated to the coordinator session: "the coordinator answers every retro proposal of a coordinated change"`, openspec/standing-answers.md:7), 2026-12-06.
- Answer: approved
- Applied: yes
