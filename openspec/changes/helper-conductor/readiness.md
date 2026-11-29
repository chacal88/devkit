<!-- devkit-stage readiness result=passed attempt=14 commit=5912aa2b438f30af3555a900bcf268805954ed6f -->
# Readiness review: helper-conductor

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phases 4 to 6). No blocker. Six notes remain (one Medium, five Low), all for implementation.

Round 14, on 5912aa2, after round 13 (7df707a, APPROVED). Changed since: phase 3 (`148827a7`), its gate (`proof/gate-3.7.txt`: `suite: 50 files, 4433 tests, 4430 pass, 0 fail`, `check exit 0`), the merge of `origin/main` (`faf4bfe6`, which the phase 4 preamble asks for before task 4.1), and `design.md` / `tasks.md` (design header attempt 11). `proposal.md`, the spec deltas, `release.md` and `decisions.md` are unchanged. `openspec validate helper-conductor --strict` passes. `openspec/config.yaml` was re-read: the merge added the pr-verifier ordering rule (a task that hands proof to the verifier follows every task whose output an acceptance criterion names), the `openspec/roadmaps/<name>.md` wording of the live-roadmap rule and the "a pattern that matches no test in a named file fails the run" gate rule. The plan meets each (the verifier writes `evidence.md` after 6.8; every name-pattern gate runs with no file argument).

## 2. Scope validation
Classification: correct. The edits since round 13 are the delivery of phase 3 and the bookkeeping of the merge; no behavior, scope or criterion changed.

## 3. Proposal review
No findings. Unchanged.

## 4. Design review
Claims for phases 4 to 6 re-derived against the code at HEAD:
- Phase 5 targets all exist and are still to delete: `mintTicket`, `withTicket`, `ticketLabel`, `entryDecision`, `ENTRY_REFUSALS`, `CHECK_CRON`, `schedule-check`, `delete-check`, `checkCmd`, `sessionNextCmd`, `sessionWaitCmd`, `sessionBackground` (`roadmap-loop.mjs:280`, the brief at `:281-291`), `TICKET_FORM` (`run-file.mjs`), `ENTRY_SKILL`, `namesEntrySkill`, `skillEntry`, `START_LINE`, `changeSessionStopDecision` (`guard.mjs`), the `Skill` matcher (`hooks.json:38`), `SESSION_SKILL_PATH` and `SKILL_INPUT` (`roadmap-loop-fixtures.mjs:127`, `:146`). `startedTaskOf` and `STARTED_BY_SESSION` stay, as D-11 says.
- D-12's closing list of files that name `devkit-session` (`grep -rln`) matches: the devkit skill, the `devkit-session` skill, `README.md`, `roadmap-loop.mjs`, `guard.mjs`, `roadmap-loop-fixtures.mjs` and four test files (`change-loop-declared`, `roadmap-loop-followups`, `roadmap-loop-upfront`, `guard`). The `devkit-start:|ticket-unknown|devkit-roadmap-check:` list adds `roadmap-named.test.mjs` and `change-loop-compozy.test.mjs`, each a D-15 row.
- The re-pointed anchors that phases 4 to 6 use hold: `run-file.mjs:86` and `:87` (`RECORD_FIELDS`, `records`), `change-loop.mjs:901` (`OUTLIVES`), `guard.mjs:1479` (`roadmapRunOf`), `roadmap-loop.mjs:741` (`updateRun`), `review-change/SKILL.md:77` ("Which path runs"), `devkit/SKILL.md:4` and `:17`, `roadmap-loop.mjs:281-291`. Five anchors are off (L1).
- Task 5.1's added drop is right: `namedByRun` (`change-loop.mjs:2134`) feeds `listingIds` (`:2140`), and the state listing's `startedSessions` path is real; `change-state-listing.test.mjs` exists.
- The tests the tasks edit or keep exist under those names: `upfront AC-5 skill` (`guard.test.mjs:1741`, `change-loop-compozy.test.mjs:2657`), `stage-roles gates: an approved mock-up` (`guard.test.mjs:1606`), `roadmap-loop setting` (`roadmap-loop-followups.test.mjs:98`), `upfront ADR 0021` (`roadmap-loop-upfront.test.mjs:1500`), `followups ADR 0014` (`roadmap-loop-followups.test.mjs:922`), `setup AC-2 records` (`guard.test.mjs:2143`), `release-note AC-14 texts`, `followups F-3 decide` (`:541`), `followups AC-13 background` (`:636`), the `upfront AC-13` to `AC-16` and `stage-models AC-6`, `AC-7`, `AC-10` tests. No test pins "Which path runs" (grep of `review-round.test.mjs` and the hook tests found none), so 4.1 breaks no assertion.
- The verbs the skill text names exist: `helper-next`, `helper-release`, `request`, `test-run`, `owner-waits`, `owner-watch`, `live-check` (`roadmap-loop.mjs:2917-2934`), and `test-slots.mjs`, `tick-gate.mjs`, `conduct-check.mjs` exist. The message keys `roadmap-task-left` and `gate.task-left` already exist (`change-loop.mjs:348`, `:364`); `status-owner-here` and the other D-9 keys do not, as 4.5 says.
- The ADRs 0004 to 0026 and 0036 that 5.6 names exist under `docs/adr/`; `helper-conductor.md` is unnumbered, as `release.md` requires.

## 5. Specs review
No findings. Unchanged since round 13; each outcome row of the decision tables still has a scenario. The board scenario "A change waiting for the next tick" (`specs/roadmap-coordination/spec.md:195-197`) has no words in the design (M1).

## 6. Tasks review
Tasks 1.x to 3.x are ticked (33 ticked, 23 open; the open ones start at 4.1). Every phase ends in a gate task that names `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`. Every AC from 1 to 22 appears in at least one task. No task bumps a version, edits a CHANGELOG line or numbers an ADR. Every task path falls under a real directory. The name-pattern checks of 5.1, 5.3, 5.6, 4.2 and 4.3 run with no file argument. Tasks 6.1 to 6.5 are conductor tasks (the scheduled task runs on the owner's Mac) and say so; each names its proof file and its failure path with the hook that sees it and the files left. Phase 3's gate is green on the branch; the base's own gate was run by phase 3's caller, and I did not re-run the suite (the long command).

## 7. Omissions
No blocker. M1 and L2 to L5 below.

## 8. Notes
- M1. Medium, Fix during implementation: task 4.5 (`tasks.md:534`) and the spec scenario at `specs/roadmap-coordination/spec.md:195-197` ask for a board row that "goes on at the next tick", but no artifact gives its key or its words in either language. D-9's key list (`design.md:735-748`) has no key for it, `running.ready` ("ready, waiting for someone to continue", `change-loop.mjs:401`) is pinned by change-state tests and spec text and stays, and `stateRow` (`roadmap-loop.mjs:701-713`) today returns the stage title for a ready change. Two developers will pick different keys and a `pt-BR` text of their own. Smallest correction: add the key (for example `running.next-tick`, replacing the `running.no-session` branch of `stateRow`) with its English and `pt-BR` words to D-9's list, so the `conductor AC-7 board` test asserts one text.
- L1. Low, Fix during implementation: five anchors are off by the merge or by earlier phases: `design.md:242` cites `LOCK` at `roadmap-loop.mjs:728` (it is `:727`); `design.md:281` says `limitOf` is read at `roadmap-loop.mjs:967` (it is `:986`); `design.md:1709` cites `updateRun` at `:742` (it is `:741`); `design.md:712` says the `argument-hint` today reads `roadmap [<n> | stop]` (it already reads `roadmap [<name>] [round <k>] [<n> | stop]`, `devkit/SKILL.md:4`, so 4.2 only adds `roadmap tick`); the interim-copy paragraph (`design.md:431-433`) is dated by its commit and is fine. Re-point them in the commit of the next base merge (CLAUDE.md).
- L2. Low, Fix during implementation: task 5.1 and 5.5 do not name the board's own leftovers of the removed modes: `boardRows` (`roadmap-loop.mjs:~640-665`) still reads `f.changeSessions`, `f.tickets`, `f.announced` through `sessionMode`, `waitsTurn`, `takenHere`, and the keys `queue.turn` and `running.no-session` (`change-loop.mjs:376`, `:400`, and their `pt-BR` twins). The 5.5 greps do not catch them. The spec scenario "A change with no session of its own" requires the board not to read the record, so the branches go in 5.1; add them to 5.1's list and `queue.turn` and `running.no-session` to 5.5's grep.
- L3. Low, Fix during implementation: task 4.1's check `--test-name-pattern="^review-round "` selects only titles that start with `review-round ` (four today, plus the new `review-round conductor ` ones); the file's other tests start with `review round:` and `review-writer-`. Add `plugins/core/skills/review-change/scripts/review-round.test.mjs` to the check, or rely on gate 4.7's `--own-files` (the map links the file to `review-change/SKILL.md`), and say which.
- L4. Low, Fix during implementation: the Notes of round 13 stand: L2 (6.4 should name the `live-check` step and `liveChecked` record in the proof of the archive pull request) and L3 (a later base merge that adds a test reading a live document outside the 8 files of `delivery.live`).
- L5. Low, Fix during implementation: phase 3's gate shows `4433 tests, 4430 pass, 0 fail`; the three tests that neither passed nor failed are not named in `proof/gate-3.7.txt`. The verifier should say whether they are skips, so `evidence.md` does not read as three unexplained gaps.

## 9. Mandatory questions
1. Problem defined: yes. 2. Measurable: yes, 22 criteria with a test or a proof file. 3. Error behaviors: yes (each conductor task names the hook that sees the failure and the files left). 4. Edge cases: yes. 5. Dependencies: clear; phase 3 is delivered and gated, the base merge is done. 6. Contracts: yes, except the board row's words (M1). 7. Two developers differing: only on M1's wording. 8. Implicit decisions: M1. 9. Tasks deliver the outcome: yes. 10. Discovered too late: a scheduled firing that skips `UserPromptSubmit` (task 6.1 holds the stop-and-revise case) and a board row removed with the modes but left in the keys (L2).

## 10. Top 5 likely production failures
1. A scheduled firing skips `UserPromptSubmit` and costs a model call. Prevention: 6.1's stop case, before any removal matters.
2. Phase 5 deletes `startedSessions`/`tickets` from `RECORD_FIELDS` and `OUTLIVES` while the board and `namedByRun` still read them: a run file from an earlier version loses ids in `/devkit status`. Prevention: 5.1's `change-state-listing` check and L2.
3. The review round runs as the Workflow in a tick whose first line is not `devkit-roadmap-tick:` (a typed or resumed turn). Prevention: D-9's sentence names the line; 4.1's test keeps `Never` intact.
4. The train's claim lives in the default run file; a clone with only named run files reads no train. D-21 reads the default file always.
5. The host refuses `*/5 * * * *`; 6.1 records it and the owner decides.

## 11. False-completeness check
One: 4.5 names a row by its spec phrase and not by a key (M1). The rest of phases 4 to 6 name the file, the test, the check and the expected output of each task.

## 12. Final conclusion
- Can we start? Yes, phases 4 to 6, in order. Merge `origin/main` again before the delivery, as the phase 4 preamble says, and edit the plan's anchors in that commit.
- What must be fixed? Nothing before implementation. M1 first in task 4.5, L2 in 5.1/5.5, the anchors of L1 at the next merge.
- Main risk if ignored? M1: two board texts for one scenario; L2: dead board branches and keys after phase 5.
