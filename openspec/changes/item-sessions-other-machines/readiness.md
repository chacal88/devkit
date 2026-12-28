<!-- devkit-stage readiness result=passed attempt=12 commit=2e8581419c0633451c7f736aaf328463dd786807 -->
# Readiness review: item-sessions-other-machines (round 12, recheck of M4)

Scope: the uncommitted edits of `design.md`, `tasks.md` and the two deltas on top of `2e858141`, with D-16 and T-65 changed since round 11. The header commit is HEAD, which does not yet hold these edits. `openspec validate --type change --strict` and `python3 scripts/check.py` pass. No test suite and no phase gate command was run (the caller asked for no suite). The one `rules.readiness` entry of the config is applied.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, after the owner's new plan approval, which also has to decide decisions 1 to 4 and 6 of ADR [item-sessions-other-machines-remote-controls]

## 2. Scope validation
Classification: correct. The edits close rounds 10 and 11 and add no behaviour beyond the findings of code review round 1.

## 3. Proposal review
No finding.

## 4. Design review
M4 closed. D-16 now says that any live claim or pending order the machine's file holds for an unordered id is its own share, free for it, and that the verb needs no marker. The argument list is unchanged, the verb can compute the rule from what it receives, and it agrees with D-14 for a restarted item (no order in this clone, the old session's claim there replaced by the order's write).

The findings of `review.md` each have a resolution that closes it (checked against the code in round 10; the two side effects found there, the resend and T-22, were closed in round 11).

## 5. Specs review
`openspec validate --strict` passes. No finding.

## 6. Tasks review
No finding. T-65 carries the new cases (the place held by the restarted item's own old claim or old pending order, and by another item's claim); task 7.9 already runs it under D-16. The test count stays 73.

## 7. Omission detection
No finding. Every ordering rule of the revision has a case that holds both outcomes, a fake-host case standing in for a real run: T-56, T-53, T-54, T-32, T-62, T-63, T-52 and T-61. The stand-in rests on ADR [item-sessions-other-machines-remote-proof] and, for the two new writes, on decision 6 of the third record, which the approval decides.

## 8. Execution risks (top 5 failures)
1. Cause: a stop or start anyway write is not proved on a real machine. Impact: a drive goes on. Prevention: the unsent line; the follow-up line of task 7.15.
2. Cause: a listed machine stays silent. Impact: the run stays stopping. Prevention: accepted by the third record; the line names what to type there.
3. Cause: a marked order whose machine stays silent. Impact: no message until a later turn. Prevention: the mark is kept and the line said (D-15, T-61).
4. Cause: the host calls H-1 to H-5 differ from the fake. Impact: a remote item waits. Prevention: the follow-up line.
5. Cause: a remote item reaches its first owner gate or train. Impact: it waits out of the run's session's sight. Prevention: accepted by the owner (question 3); the line `remote-item-gates-relay`.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] The relay of a remote item's gates and train (`remote-item-gates-relay`) and placement at `run` (`remote-item-placement-at-run`).
- [ ] Decisions 1 to 4 and 6 of the third record are the owner's, at the approval of the revised plan.
- [ ] The real run R-A to R-N (`item-sessions-other-machines-live-proof`).

## 12. Mandatory review questions
1. Problem defined: yes.
2. Result measurable: yes, AC-1 to AC-12.
3. Error behaviors defined: yes.
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two readings possible: none found that changes a task.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: H-1 to H-5 and the two new writes on a real machine, tracked by the follow-up line.

## 13. Final conclusion
- Can we start? Yes, once the owner approves this revision.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The host and system calls ship unproven until the follow-up line runs.

## History
- Rounds 1 to 7: NEEDS-REVISION and APPROVED, closed by round 7.
- Round 8 (NEEDS-REVISION): F1 to F3. Round 9 (APPROVED).
- Round 10 (NEEDS-REVISION): M1 to M3, the first round after code review round 1.
- Round 11 (NEEDS-REVISION): M4.
- Round 12: this one.
