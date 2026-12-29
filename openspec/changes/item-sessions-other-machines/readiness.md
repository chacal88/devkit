<!-- devkit-stage readiness result=passed attempt=15 commit=b73159a82c4394d73e6fbb82bf15be4eea830b7c -->
# Readiness review: item-sessions-other-machines (round 15, phase 6: the fixes of round 14 and of the ADR review)

Scope: the edits of `b73159a8` over `48b2fd14` (`design.md`, `tasks.md`, the `roadmap-conductor` delta, `proposal.md`, `decisions.md`, the record [item-sessions-other-machines-lost-reply]). The rest of phase 6 was checked in round 14 and no product code changed since. `openspec validate --type change --strict` and `python3 scripts/check.py` pass. No test suite and no phase gate command was run (the caller asked for no suite). The `rules.readiness` entry of the config is applied. A combined fake-host test case stands for the combined real-run case of an ordering rule (ADR [item-sessions-other-machines-remote-proof]).

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, after the owner approves this revision and accepts the record.

## 2. Scope validation
Classification: correct. The edits add no behavior beyond round 14's findings and the record's decision 5: the live proof line gains the cases R-O and R-P (task 9.12) and the pull request body names them.

## 3. Proposal review
The only change is "R-A to R-P" in the non-goals. See L-2.

## 4. Design review
Round 14's findings are answered:

- M-2: the row "U5, a first order that arrived, with `resend`" (T-61) holds both conditions. An implementation that confirms with no write makes no `item-order` call, so the case is red.
- L-1: U1 now says the stamp moves `at` and the take-back compares the stamped time.
- L-2: D-14 names the order confirmed with no write, with a case in T-24.
- L-3: U6 names the id once in `roadmap-anyway-unsent`, with a case in T-62.

The record now also amends decision 3 of the third record (the one-minute condition) and decisions 1 to 4 of the second (decision 5). `design.md` "The records" and `decisions.md` say the same. Finding: L-1 (section 10), a doubled line in the record.

## 5. Specs review
M-1 is answered: the scenario "The run typed again whose rewrite's answer is lost" covers the row of D-20's table. "The run typed again over an order not confirmed" covers M-2's rule. No finding.

## 6. Tasks review
L-4 is answered: task 9.1 now states what was done and keeps its check. Task 9.12 names the file, the line, the two cases and a `grep` check; the line is at `openspec/roadmaps/coordinator.md:82`, and no file under `plugins/` or `scripts/` names it, so no test pins its text. The earlier checks of tasks 4.4 and 7.15 stay true when the line is extended. The phase gates are now 9.13 and 9.14. No finding.

## 7. Omission detection
The ordering rules of phase 6 have a combined case, the confirmation against the wake-up (T-24) and `resend` against the confirmation (T-61) included. No finding.

## 8. Execution risks (top 5 failures)
1. Cause: a lost answer behaves otherwise on a real machine than on the fake host. Impact: a remote item waits. Prevention: a failure with no code reads as unknown; case R-O of the live proof.
2. Cause: the restamp moves `at` and the take-back still compares the call's `now`. Impact: a refused order stays here. Prevention: U1 says it; T-47.
3. Cause: a confirmed order is not left out of the wake-ups. Impact: two messages. Prevention: D-14 and its T-24 case.
4. Cause: a machine stays silent with a marked order. Impact: a stopped run stays stopping. Prevention: accepted (R-11, R-15); the line says what to type there.
5. Cause: an error of the other machine differs from the fake ones. Impact: a line with unclear words. Prevention: the machine's own words are shown; case R-P of the live proof.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] L-1 (Low, fix before the owner accepts the record) — `docs/adr/item-sessions-other-machines-lost-reply.md` lines 100-101, decision 4: the bullet "The reply says that the machine did not confirm and that the items may still be held. No" is there twice, the second indented one space more. An accepted record is not edited afterwards. Smallest correction: delete line 101.
- [ ] L-2 (Low, nice to have) — `proposal.md`, question 6, asks the owner only about decision 4 of the record. Decision 5 (both fixes ship with no real run) is also decided by the approval: name it in question 6 or in the approval question.

## 11. Explicitly out of scope
- [ ] The relay of a remote item's gates and train (`remote-item-gates-relay`) and placement at `run` (`remote-item-placement-at-run`).
- [ ] The real run R-A to R-P (`item-sessions-other-machines-live-proof`).

## 12. Mandatory review questions
1. Problem defined: yes.
2. Result measurable: yes.
3. Error behaviors defined: yes.
4. Edge cases covered: yes.
5. Dependencies clear: yes; phase 6 waits for the plan approval and the record.
6. Contracts defined: yes.
7. Two readings possible: none found that changes a task.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: how a real `ssh` loses an answer, tracked by the live proof line.

## 13. Final conclusion
- Can we start? Yes, once the owner approves the revision and accepts the record.
- What must be fixed? Nothing mandatory. L-1 is worth fixing before the record is accepted.
- Main risk if ignored? A doubled line stays in an accepted record.

## History
- Rounds 1 to 7: NEEDS-REVISION and APPROVED, closed by round 7.
- Round 8 (NEEDS-REVISION): F1 to F3. Round 9 (APPROVED).
- Round 10 (NEEDS-REVISION): M1 to M3, the first round after code review round 1.
- Round 11 (NEEDS-REVISION): M4. Round 12 (APPROVED). Round 13 (APPROVED).
- Round 14 (NEEDS-REVISION): M-1, M-2, the first round on phase 6.
- Round 15: this one.
