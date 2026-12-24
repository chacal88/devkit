<!-- devkit-stage readiness result=passed attempt=9 commit=fe85007ce43b464ab7178d3b3ec5d815732c873e -->
# Readiness review: item-sessions-other-machines (round 9, recheck of F1 to F3)

Scope: the uncommitted edits of `proposal.md`, `design.md` and `tasks.md` on top of `fe85007c`. The header commit is HEAD, which does not yet hold these edits. No test suite was run.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, after the owner's new plan approval, which also has to accept ADR [item-sessions-other-machines-remote-proof]

## 2. Scope validation
Classification: correct. The edits correct record statuses and wording and add one fake-host test (T-48). No product behaviour and no spec delta changes.

## 3. Proposal review
F1 closed. The first record is described as accepted, matching `docs/adr/item-sessions-other-machines.md:3-4`, and only the second as `proposed`. Checked:
- The record says the plan approval answers its two open questions (its "Open questions for the owner"), and its decisions 3 and 10 still read "proposed" (`:113`, `:152`).
- The one edit after the acceptance (`c2396b3e`) changes only the header's "Number" bullet, so "its body was not edited" holds.
- The plan of 2026-12-21 (`a8240bfa`) carried questions 3 and 4 with the same recommendations.

## 4. Design review
- F2 closed. `design.md` quotes decision 2 of the second record as naming five calls, H-1 to H-5, E-3 is gone with no reference left to it, and the follow-up bullet of `tasks.md` quotes decision 2 alone.
- F3 closed. T-48 sets a run record and a `placed` record naming different listed hosts, each way round, and its pass condition names the record's host. With rules 2 and 3 of `itemPlaceOf` swapped (`plugins/openspec/hooks/roadmap-loop.mjs`), each of its assertions would fail. It needs its own `machines` list with both hosts, which the test helper `placeOf` accepts as an override (`roadmap-loop-remote-items.test.mjs:58`).
- The counts agree: 44 tests today plus T-42 to T-48 gives 51, in `design.md` and tasks 2.1 and 3.1. No file is added, so the gate counts (52, 91) stand.

## 5. Specs review
No finding. `openspec validate --type change --strict` passes, and `python3 scripts/check.py` passes.

## 6. Tasks review
No finding. Task 3.1 names the seven tests and has a runnable check.

## 7. Omission detection
No finding.

Ordering rules and their combined case. The change has no real run (the second record, decisions 1 and 5). Each fake-host case below stands in for the real-run case only if the owner accepts that record with the plan approval.

| Rule (design.md) | Case holding both outcomes |
|---|---|
| D-1 rule 1 over the records | R-J: T-1, T-45 |
| D-1 rule 2 over rule 3 | T-48 (to be written, task 3.1) |
| D-1 rules 2 and 3 over rule 4 | T-2 |
| r1 over start anyway | R-K: T-27, T-32 |
| start anyway over the machine's load (r2) | R-K: T-25, T-32 |

## 8. Execution risks (top 5 failures)
1. Cause: the host refuses `target: "ssh"` or a different folder field (H-1). Impact: no remote session. Prevention: a named refusal; the follow-up line.
2. Cause: a message to an SSH session is never delivered (H-2). Impact: the item waits silently. Prevention: the order is already in the remote file; the follow-up line.
3. Cause: `list_sessions` omits SSH sessions (H-3). Impact: a second session for the item. Prevention: accepted by the second record; the follow-up line.
4. Cause: `ssh` prompts or `node` is missing on the machine (H-5). Impact: the machine reads as silent. Prevention: a named reason; the run goes on.
5. Cause: a remote item reaches its first owner gate (E-1). Impact: it waits where the run's session does not see it. Prevention: the owner answers question 3 at the approval.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low. The Context of the second record and `decisions.md:5` still call the real runs "task group 3", which is now the fake-host tests. "The first plan's task group 3" is accurate.
- [ ] Low. The preamble of design.md's "Escalations" says E-1 and E-2 are not the owner's "two questions of this plan", while `proposal.md` now lists them as questions 3 and 4.
- [ ] Low. `openspec/config.yaml` asks a proposal under two pages; the open-questions section made this one longer.

## 11. Explicitly out of scope
- [ ] Questions 3 and 4 (E-1, E-2) remain the owner's.
- [ ] `approval.md` records the earlier plan; this revision needs a new approval.

## 12. Mandatory review questions
1. Problem defined: yes.
2. Result measurable: yes, AC-1 to AC-10.
3. Error behaviors defined: yes.
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two readings possible: none that changes a task.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: H-1 to H-5, tracked by task 4.4.

## 13. Final conclusion
- Can we start? Yes, once the owner approves this revision.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? H-1 to H-5 ship unproven until the follow-up line runs.

## History
- Rounds 1 and 2 (NEEDS-REVISION): M1 to M7, N1, N2; closed by round 3.
- Rounds 3 and 4 (APPROVED).
- Rounds 5 and 6 (NEEDS-REVISION): F-1, F-1b; round 7 APPROVED.
- Round 8 (NEEDS-REVISION): F1 (record status), F2 (unproven calls), F3 (D-1 rules 2 and 3 untested together).
- Round 9: this one.
