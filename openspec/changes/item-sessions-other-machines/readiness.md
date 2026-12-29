<!-- devkit-stage readiness result=passed attempt=13 commit=d56dcbbe052f49a617241e4b1645441f45a73ca6 -->
# Readiness review: item-sessions-other-machines (round 13, plan edits after the fixes of `d56dcbbe`)

Scope: the uncommitted edits of `proposal.md`, `design.md`, `tasks.md` and the `roadmap-conductor` delta on top of `d56dcbbe`, checked against the code at HEAD. `openspec validate --type change --strict` and `python3 scripts/check.py` pass. No test suite and no phase gate command was run (the caller asked for no suite); the tests named below were read, not run. The one `rules.readiness` entry of the config is applied.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, after the owner approves these edits (they move the plan digest of `approval.md`; `proposal.md` says so). The code they describe is already in `d56dcbbe`.

## 2. Scope validation
Classification: correct. The edits add one spec sentence and one scenario (a failed redo), and state in the design one behaviour the code has (the local-id wake under start anyway). Nothing else is added.

## 3. Proposal review
The claims of the edits hold: `approval.md` quotes the 2026-12-29 words, and the third record reads `Status: accepted`. See L-2 for the wording of AC-3.

## 4. Design review
Checked against the code:

- D-9 step 4: `plugins/openspec/hooks/roadmap-loop.mjs:2168-2175` keeps the order each ordered id had (`earlier`), and `:2209-2218` restores it on a failed write, or deletes the order when there was none. Only a redo can find an earlier order (`run-file.mjs:540-541`).
- "so a stop still reaches that machine": `stopIdsOf` takes the remote ids with an order here and not over, and `stopRemote` sends one call per host (`roadmap-loop.mjs#stopIdsOf`, `#stopRemote`).
- D-10's local rule: `run-file.mjs:573-575` lifts the skip only when `run.session === null`, the hold is `load` and the id is in `anyway`.
- D-16's formula: `roadmap-loop.mjs#itemAnywayCmd` computes `places - live - pending - (named ordered ids not counted)`, and an unordered id's own claim or pending order counts as free for it.
- D-16, archived on `origin`: `#recordStartAnyway` adds `archivedOnDefault` to the archived ids before it names any.
- R-12, the T-24, T-55, T-59, T-62, T-63, T-65, T-66 and T-69 rows and the note under the table agree with `roadmap-loop-remote-items.test.mjs`, which holds 73 tests.
- D-19 names five paragraphs of the flow doc, as task 7.13 now says.

## 5. Specs review
The requirement "A remote item's order is written on its machine before its message" now says what the code does, and both branches have a scenario (never ordered; redo). The redo scenario has a test (`remote-items AC-4 conduct: an order answer that does not confirm the item is an unwritten order`). No finding.

## 6. Tasks review
Only the header, task 7.13's count and the follow-up line changed. The count is right and the follow-up line is true. No new task line is needed: the behaviour is implemented and tested. No finding.

## 7. Omission detection
No finding. The new precedence of D-10 (a run typed here, or no start anyway, keeps the skip) has a case that holds both sides together: `remote-items AC-3 wakeDue: ...` asserts a typed run with a load hold under start anyway (the skip wins). Stop over start anyway and train over start anyway stay in T-63. These are fake-host cases standing in for real runs under ADR [item-sessions-other-machines-remote-proof] and decision 6 of the third record.

## 8. Execution risks (top 5 failures)
1. Cause: a stop or start anyway write is not proved on a real machine. Impact: a drive goes on. Prevention: the unsent line; the follow-up line `item-sessions-other-machines-live-proof`.
2. Cause: a listed machine stays silent. Impact: the run stays stopping. Prevention: accepted by the third record; the line names what to type there.
3. Cause: a first order arrives but its answer is lost, and the stop is typed before the next `conduct`. Impact: that machine is not told. Prevention: accepted as R-12; no message was sent for it.
4. Cause: the host calls H-1 to H-5 differ from the fake. Impact: a remote item waits. Prevention: the follow-up line.
5. Cause: a remote item reaches its first owner gate or train. Impact: it waits out of the run's session's sight. Prevention: accepted by the owner (question 3); the line `remote-item-gates-relay`.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- L-1 (Low, fix during implementation): `decisions.md`, third bullet, still ends "the rest is for the owner to decide". The owner accepted the whole record on 2026-12-29, so the sentence is false when it ships. Smallest correction: "the owner accepted it on 2026-12-29".
- L-2 (Low, nice to have): `requirements.md` AC-3 reads "keeps no order here", while `proposal.md` AC-3 now reads "keeps no new order here", and the proposal's list of edits still to be approved does not name AC-3. Smallest correction: add "and AC-3's wording" to that list, so the owner's approval covers it.

## 11. Explicitly out of scope
- [ ] The relay of a remote item's gates and train (`remote-item-gates-relay`) and placement at `run` (`remote-item-placement-at-run`).
- [ ] The real run R-A to R-N (`item-sessions-other-machines-live-proof`).

## 12. Mandatory review questions
1. Problem defined: yes.
2. Result measurable: yes, AC-1 to AC-12.
3. Error behaviors defined: yes, the failed redo included.
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two readings possible: none found that changes a task.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: H-1 to H-5 and the two new writes on a real machine, tracked by the follow-up line.

## 13. Final conclusion
- Can we start? Yes, once the owner approves these edits.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The host and system calls ship unproven until the follow-up line runs.

## History
- Rounds 1 to 7: NEEDS-REVISION and APPROVED, closed by round 7.
- Round 8 (NEEDS-REVISION): F1 to F3. Round 9 (APPROVED).
- Round 10 (NEEDS-REVISION): M1 to M3, the first round after code review round 1.
- Round 11 (NEEDS-REVISION): M4. Round 12 (APPROVED).
- Round 13: this one.
