<!-- devkit-stage readiness result=failed attempt=14 commit=48b2fd14ebf409b917cf97508bb4b4345f845c16 -->
# Readiness review: item-sessions-other-machines (round 14, phase 6: D-20 and D-21)

Scope: phase 6 (`design.md` D-20, D-21, `tasks.md` sections 9 and 10, the `roadmap-conductor` delta) and the proposed ADR [item-sessions-other-machines-lost-reply], at `48b2fd14`. Phases 1 to 5 are implemented and were not reviewed again. `openspec validate --type change --strict` and `python3 scripts/check.py` pass. No test suite and no phase gate command was run (the caller asked for no suite). The `rules.readiness` entry of the config is applied. The change has no real run (ADR [item-sessions-other-machines-remote-proof]), so a combined fake-host test case stands for the combined real-run case of an ordering rule, as in earlier rounds.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Two narrow fixes (M-1, M-2).

## 2. Scope validation
Classification: correct. Phase 6 fixes two defects the owner authorized, with no new write on the other machine and no new verb.

## 3. Proposal review
AC-3, AC-4, AC-11, AC-12, question 6 and the release note follow D-20 and D-21. The difference between AC-3 and `requirements.md` is stated. Question 6 is open and is decided by the owner's plan approval, with the record. No finding.

## 4. Design review
Claims checked against the code, all true:

- The probe's codes and uncoded failures: `plugins/openspec/hooks/machine-probe.mjs#packFor`, `#itemVerb`. A loop usage error reads `pack-version` today, which is the defect of P1.
- "Every verb fails before its file is replaced": `run-file.mjs:481-497` (written whole by rename), `change-loop.mjs#withLockFile` (a failed unlink is swallowed), and `roadmap-loop.mjs#itemOrderCmd`, `#itemStopCmd`, `#itemAnywayCmd` throw nothing after the write.
- The 20 s wait and the 15 s cut: `roadmap-loop.mjs:138` (`ASK_TIMEOUT_MS`), `STATE_TIMEOUT_MS` in `machine-probe.mjs`.
- `#stopIdsOf` already takes every remote item with an order here: `roadmap-loop.mjs:1999`.
- The defect of D-20: `roadmap-loop.mjs:2219-2241` takes back every failed write.
- `'another version'`: `roadmap-loop.mjs:1483`.
- `run-file.mjs:294` keeps only `resend` beside the three order fields, so `unconfirmed` needs task 9.6.

Findings: M-2 (section 9), L-1 to L-3 (section 10).

## 5. Specs review
The delta covers the rows of D-20's failure table except one: "the answer of a `resend` rewrite lost" has no scenario (M-1).

## 6. Tasks review
Tasks 9.2 to 9.13 and 10.1 to 10.9 are ordered and each has a check. The test file holds 73 tests, as task 9.2 says. `scripts/test-map.json` needs no edit, since no file is added. Task 9.1 has finding L-4.

## 7. Omission detection
Ordering rules of phase 6 with a combined case: definite refusal against an earlier mark (T-47); first order found there against the load (T-24); a stop typed there against the confirmation (T-24); stop against an order being written (T-23, T-24, T-56); `resend` against "did not arrive" (T-24, both marks, no marker); ordered against unordered in `item-anyway` (T-65); lost against resend (T-61). One rule has no combined case: `resend` against "found there, confirmed with no write" (M-2).

## 8. Execution risks (top 5 failures)
1. Cause: a first order with `resend` whose marker is there is confirmed with no write. Impact: the far stop flag stays and the item does not go on. Prevention: M-2.
2. Cause: the restamp of U1 moves `unconfirmed` and not `at`. Impact: a first order reads as a redo and is not confirmed. Prevention: L-1; T-23 asserts the two equal at the call.
3. Cause: a confirmed order is not left out of the wakes. Impact: the session gets two messages. Prevention: L-2.
4. Cause: a machine stays silent with a marked order. Impact: a stopped run stays stopping. Prevention: accepted (R-11, R-15), and the line says what to type there.
5. Cause: a lost answer behaves otherwise on a real machine than on the fake host. Impact: a remote item waits. Prevention: the line `item-sessions-other-machines-live-proof`.

## 9. Mandatory fixes before implementation
- [ ] Medium (M-1) — `design.md` D-20, failure table, row "the answer of a `resend` rewrite lost" (line 651); `specs/roadmap-conductor/spec.md`, requirement "An order whose answer is lost is kept as not confirmed" — the row's outcome (written again on the next turn, whatever the load) has no scenario, and the nearest one, "An order given again whose answer is lost", says the opposite for a redo: nothing is written over the load. Smallest correction: one scenario — a run typed again after a stop, the rewrite's answer lost, `far` loaded: the order is written again on the next turn.
- [ ] High (M-2) — `design.md` D-20 U5 (lines 607-617) and the rows T-24 and T-61 of "The tests of phase 6" — the ordering rule "a first order with `resend` whose marker is there is written again, not confirmed with no write" has no case that holds both. T-24's two-marks case has no marker there, and T-61's lost case rewrites an order that was confirmed before the stop, so its mark is later than `at`. An implementation that confirms with no write first passes every listed case and leaves the stop flag on `far`. Smallest correction: one case inside T-24 or T-61 — a first order that arrived and whose answer was lost, the stop, the run typed again: the next `conduct` calls `item-order`, `far` is no longer stopping, one message — and name it in U5's test row.

## 10. Optional improvements (within scope)
- [ ] L-1 (Low, fix during implementation) — `design.md` U1: say that the stamp before the write moves `at` too for a first order. `roadmap-loop.mjs:2234` compares `at` with the call's `now` to take an order back, so that comparison has to follow the moved time.
- [ ] L-2 (Low, fix during implementation) — `design.md` D-14, "An item ordered in a call gets no wake": name the order confirmed with no write (U5) too. `roadmap-loop.mjs:2246` excludes only `ordered` and `resending`.
- [ ] L-3 (Low, fix during implementation) — U6 puts an unconfirmed item in both lists, and `#recordStartAnyway` joins them for `roadmap-anyway-unsent` (`roadmap-loop.mjs:3223`): name the id once in the line.
- [ ] L-4 (Low, fix while the plan is open) — `tasks.md` 9.1 names "the two sentences design.md E-3 names"; E-3 holds no sentence to add, it names decisions 2 and 3, which the record already holds, and `decisions.md` already lists four records. Reword it to what is left (the `adr-reviewer` check, for which this review found no verdict on the new record) or tick it.

## 11. Explicitly out of scope
- [ ] The relay of a remote item's gates and train (`remote-item-gates-relay`) and placement at `run` (`remote-item-placement-at-run`).
- [ ] The real run R-A to R-N (`item-sessions-other-machines-live-proof`).

## 12. Mandatory review questions
1. Problem defined: yes, both defects.
2. Result measurable: yes.
3. Error behaviors defined: yes.
4. Edge cases covered: all but the two of M-1 and M-2.
5. Dependencies clear: yes; phase 6 waits for the plan approval and the record.
6. Contracts defined: yes (`unconfirmed`, the codes, the new keys).
7. Two readings possible: minor, L-1 and L-2.
8. Implicit decisions: none that changes a task.
9. Tasks deliver the outcome: yes.
10. Discovered too late: the stop flag left on `far` in M-2's case, which no listed test would show.

## 13. Final conclusion
- Can we start? No, not phase 6 yet.
- What must be fixed? M-1 (one scenario) and M-2 (one combined case). Neither changes scope or a decision.
- Main risk if ignored? A remote item held behind a stop flag after the run is typed again.

## History
- Rounds 1 to 7: NEEDS-REVISION and APPROVED, closed by round 7.
- Round 8 (NEEDS-REVISION): F1 to F3. Round 9 (APPROVED).
- Round 10 (NEEDS-REVISION): M1 to M3, the first round after code review round 1.
- Round 11 (NEEDS-REVISION): M4. Round 12 (APPROVED). Round 13 (APPROVED).
- Round 14 (NEEDS-REVISION): M-1, M-2, the first round on phase 6.
