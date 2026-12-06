<!-- devkit-stage readiness result=passed attempt=6 commit=dccd3011890d98ebb7f39287de1702b38b64a52a -->
# Readiness review: roadmap-run-preopens-sessions

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 1 and tasks 2.1 to 2.5 and 2.7 are done; what is left is 2.6's tick, the 2.8 gate and phase 3)

The plan was judged afresh against the artifacts, the code and `proof/`. The five blockers of attempt 5
(M1 to M5) are closed (section 9). `openspec validate roadmap-run-preopens-sessions --type change --strict
--no-interactive` passes. No test or suite file was run here, as asked. No fetch was done: the local
`origin/main` is not an ancestor of HEAD, and task 3.2 covers the merge.

## 2. Scope validation
Classification: correct. The proposal, the design and the three spec deltas describe one capability (a typed
roadmap run starts one waiting session per item and orders each by message, with no scheduled task). The
revision to a partial live run narrows what is proved before the merge and adds no capability.

## 3. Proposal review
Problem, goal, affected capabilities (new and modified), impact and exit criteria are explicit
(`proposal.md:100-137`). The live run is described as partial (`proposal.md:119-123`), and the new
"Deferred live proof" section (`proposal.md:139-152`) says what is proved before the merge, what is not and
why. "Kept tests the change replaces" (`proposal.md:154-179`) matches the test files modified in the tree.

## 4. Design review
Claims about code re-derived, not taken from the plan: `isConducted`, `itemOfMessage`, `itemSessionOf`,
`holdReady`, `trainReady`, `orderReady`, `wakeDue`, `sweepAndDelegate`, `sessionNeed`, `itemPromptOf` exist in
`plugins/openspec/hooks/` (`run-file.mjs`, `roadmap-loop.mjs`, `guard.mjs`); `roadmap-loop.mjs:1389-1393`
holds `--live`, `--live-unknown`, `--recorded` with the refusals D-2 states (the two live flags exclusive,
`--recorded` takes none); `roadmap-loop.mjs:1413` makes `run --recorded` write nothing; `item-turn` is at
`roadmap-loop.mjs:1663`; `scripts/test-map.json` lists `roadmap-loop-sessions.test.mjs`. D-16's live-run
paragraph (`design.md:769-804`) now says what ran (sections 1 to 6), the precondition that was not met and
why, and what the first real run after the merge proves; the host facts (`design.md:27-31`), the
assumptions (`design.md:874-898`), the risks table and Open Questions (`design.md:918-925`) agree with it.
No remaining line of `design.md` describes the old full live run.

## 5. Specs review
126 `#### Scenario:` entries across the three deltas. The refused-start and closed-session paths that AC-6
rests on have scenarios in `specs/roadmap-conductor/spec.md`. Every decision-table outcome row of D-5 and
D-6 maps to a scenario or a named test (T-8 to T-25). No requirement lives only in a support doc.

## 6. Tasks review
Tasks 1.0 to 2.5 and 2.7 are ticked; 2.6, 2.8 and 3.1 to 3.4 are open. Task 2.6 (`tasks.md:209-231`) now
matches `proof/live-run.txt` section by section: (1) both sessions at once, equal `at`; (2) `orders.p1` and no
`orders.p2`, with the `at` and `claimedAt` gap explained (the `open p1` commit is 14:11Z, a minute after the
order, and `claimedAt` is the later re-claim at the wake); (3) `open p1` commit; (4) `"task": null`; (5) the
grill asked by the run's session and `wakes.p1`; (6) the stop at the plan stage on a host limit, worded as
the proof words it. It says it proves AC-10 as `requirements.md:50` words it, and it holds no failure path.
AC table (`tasks.md:32-43`): AC-5 now lists 2.6 in part; AC-6 lists the unit tests T-8 to T-16, T-18, T-19,
T-24 and sends the live proof to the Workflow follow-up. The evidence paragraph (`tasks.md:267-272`) no
longer promises failure paths. Gate commands exist on the base; the phase 1 gate is in
`proof/gate-phase1-own-files-direct.txt` (`suite: 35 files, 2757 tests, 2757 pass, 0 fail`). The 2.8 and 3.4
gates are not run here (the caller's). `release.md` reads (`packs:` with `devkit-openspec: minor`, a `##`
title and a body); no task bumps a version or numbers an ADR; `decisions.md` lists the record unnumbered.

## 7. Omission detection
The host proofs left to the first real run (`p1`'s end, the order to `p2`, the `get_session` row, the
failure paths (a) a refused start and (b) a closed session) are recorded as a deferral in `proposal.md`
(Deferred live proof), `tasks.md` Workflow follow-up (`tasks.md:283-295`), `design.md:789-804` and
`proof/live-run.txt` (end). The owner's delegation is quoted in a backtick span. The unit tests that carry
those rules exist (T-8 to T-16, T-18, T-19, T-24). The `get_session` row stays unproven on the host; the
marker keeps a second session inert (D-5 rule 1), so the effect of a wrong guess is bounded.

## 8. Execution risks (top 5 failures)
1. Cause: `get_session`'s fields differ from the brief. Impact: a closed session reads as open or the
   reverse. Prevention: the marker; the first real run after the merge.
2. Cause: the host does not load the packs' agents in a project from a directory marketplace, and a restart
   did not fix it (`proof/live-run.txt` (6)). Impact: the first real run, if made the same way, stops at the
   plan stage again. Prevention: run it in a project where the app loads the packs (the follow-up says so).
3. Cause: a wake recorded in `wakes` but never sent is held until its key changes. Impact: a stuck item.
   Prevention: the retro roadmap line already in the follow-up.
4. Cause: the live run's items run used a session opened by the coordinator, not a command typed in the
   scratch project. Impact: the typed-turn wording of D-16 is not shown literally. Prevention: disclosed in
   `proof/live-run.txt` (setup); AC-10 as `requirements.md:50` words it does not require the owner's own
   session.
5. Cause: a merge of the base moves a name (3.2). Impact: stale `proposal.md`/`design.md`/`tasks.md`.
   Prevention: 3.2 says the merge's commit edits them.

## 9. Mandatory fixes before implementation
None open. Closed since attempt 5:
- [x] M1 `design.md` now describes the partial run and the deferral (lines 27-31, 315, 545, 769-804, 838-841,
  870, 878-888, 907, 918-925).
- [x] M2 `tasks.md` evidence paragraph says "a partial run that holds no failure path".
- [x] M3 task 2.6 (6) uses the proof's words (installed after the app started, still not read after the
  restart).
- [x] M4 `proof/live-run.txt` (2) explains `at` against `claimedAt` with the `open p1` commit time.
- [x] M5 the deferral is recorded as the owner's delegated decision in `proposal.md` and
  `tasks.md`, with the words in backticks, and the unit tests carrying it are named.

## 10. Optional improvements (within scope)
- [ ] L1. Low. Task 2.6 is `[ ]` though the run was made and its check (`proof/live-run.txt` shows sections
  1 to 6) is met; the conductor ticks it so `deliver-check` reads no open task there.
- [ ] L2. Low. `approval.md` holds `Plan: sha256:cd40165511d0`, which predates the revision; the delegated
  approval is renewed at the approval stage, not here.
- [ ] L3. Low. The deferral could also appear in `decisions.md` or the ADR's Consequences, since AC-8's
  record is what a later reader opens first; `proposal.md` already holds it.
- [ ] L4. Low. `run --recorded` combined with `--live` or `--live-unknown` (D-2, T-29) is refused in code
  (`roadmap-loop.mjs:1393`); confirm T-29 pins that negative.

## 11. Explicitly out of scope
- [ ] Sessions on other machines, deleting the tick's code, the review round's Workflow path in an item's
  session, the redo of an unsent wake (all in the Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: AC-10 by `proof/live-run.txt`, AC-1 to AC-5 and AC-7 by tests and the live
   run, AC-6 by unit tests, AC-8 and AC-9 by documents and tests.
3. Are error behaviors defined? Yes (D-2 refusals, D-5, `lost`, T-8 to T-10, T-24).
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes; the base merge is task 3.2.
6. Are contracts defined? Yes (run file fields, message keys, host tool fields).
7. Can two developers interpret this differently? Not on the remaining tasks.
8. Are any decisions implicit instead of written? No; the deferral is written and attributed.
9. Do the tasks fully deliver the intended outcome? Yes, with the first real run as the named follow-up.
10. What will be discovered too late? The `get_session` row and the two host failure paths, at the first real
    run after the merge, by the owner's decision.

## 13. Final conclusion
- Can we start (the rest of phase 2 and phase 3)? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The post-merge run is made in a project where the app does not load the packs, and
  stops at the plan stage as the live run did.
