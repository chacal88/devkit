<!-- devkit-stage readiness result=passed attempt=8 commit=30db031cf98fb566967b92db4b998a0d7f7a6dd7 -->
# Readiness review: roadmap-run-preopens-sessions

## 1. Decision
- Status: APPROVED

Round 8, after review round 1 changed the plan. The only blocker of round 7 (B1, the source of the
owner's words in task 2.10) is closed. No gate was run (a machine lock is held); `openspec validate
roadmap-run-preopens-sessions --type change --strict --no-interactive` passes.

## 2. Scope
`correct`. The round-1 additions are narrow: a spec scenario and a test with no product code (2.9), and
one line of an ADR (2.10). Neither changes `proposal.md` scope.

## 3. Proposal
No findings. Not edited by the revision.

## 4. Design
No findings. The T-42 row (`design.md:715`) matches task 2.9 and the new scenario: one case, the run
word `stop`, the typed session holding the live train claim, `roadmapStopDecision`, no product change.

## 5. Claims checked against the code
- Task 2.9 and the scenario cite `if (current.stopping && !isDriver) return allow('stopping')`:
  `plugins/openspec/hooks/roadmap-loop.mjs:892`, ahead of the conducted-run branch at line 897, so the
  typed session (not a tick's or an item's, line 891) is allowed while the run word is `stop`. True.
- `roadmapStopDecision` is exported (`roadmap-loop.mjs:886`); T-34 lives in
  `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1075`, the file task 2.9 names. True.
- The modified requirement "while the run is not stopping and the session holds the live train claim ..."
  agrees with that code order. True.
- Task 2.10 targets line 4 of `docs/adr/0054-roadmap-run-preopens-sessions.md` (`Accepted by:`), which today
  cites the delegated approval (`approval.md`). The model it names, line 4 of ADR 0052, exists and words a
  delegated re-approval the same way. True.

## 6. Specs
The new scenario "The stopping run's typed session holding the train" has WHEN/THEN, and the
requirement text carries the matching condition. Every outcome row of the decision tables has a
scenario. No findings.

## 7. Tasks
- 2.9 and 2.10 are executable and ordered after the `[x]` gate 2.8. Each has a check line.
- 2.10 names the source of the owner's words: the owner's typed message (origin human, not a relay) in
  the change's own session of 2026-12-06, session id `158c321f-afca-4c1b-aa27-91671a0ba259`, verified
  by the conducting session. It gives the words exactly, says the implementer does not re-read the
  transcript, and limits the diff to line 4. An implementer can build it without asking. I could not
  re-read that transcript from the repository, and the plan says so itself; the claim is the conducting
  session's. This is not a blocker, since the task says who verified it and what to quote.
- The Workflow follow-up holds the added line. `release.md` reads (`packs:` one pack, a title and a body)
  and no task bumps a version or numbers the ADR.
- Both new tasks are proved by the evidence gate 3.4, as 2.9 says; no second selective gate is needed.

## 8. Blockers
None.

B1 of round 7: closed. Task 2.10 now cites the session and date the words come from.

## 9. Optional improvements
- L1. Low, Nice to have. AC-8 (`requirements.md:48`, `proposal.md:78`) and task 2.7 say the ADR keeps
  status `proposed`; the file reads `accepted`. Say once that `accepted` after the approval is the rule.
  `evidence.md:112` already notes it.
- L2. Low, Nice to have. The run-file paragraph of `docs/openspec-flow.md` does not list `items`,
  `orders` and `wakes`; no task or follow-up line covers it.
- L3. Low. `approval.md` holds a plan hash that predates this revision; the approval stage renews it.

## 10. Mandatory review questions
1. Problem defined? Yes.
2. Result measurable? Yes: T-42, `check.py` and the one-line ADR diff.
3. Error behaviours defined? Yes.
4. Edge cases covered? Yes, the stopping run with a train claim included.
5. Dependencies clear? Yes.
6. Contracts defined? Yes.
7. Two readings possible? No.
8. Implicit decisions? None open.
9. Do the tasks deliver the outcome? Yes.
10. Found too late? Only the unverifiable owner quote, which the plan assigns to the conducting session.

## 11. Final conclusion
- Can the implementer start 2.9 and 2.10? Yes.
