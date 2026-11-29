<!-- devkit-stage readiness result=passed attempt=12 commit=a276f218b76c4a7a5d593d73d7ba7ed522d3a6ce -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (the change is built through phase 4; this round judges the plan after the train-32 fix)

Round 12 judges the plan as changed since round 11 (`d88c4f96`): the test-only fix `29fcd20c` and the plan commit `a276f218` (D-1 marker citation, D-11 test C-12, task 1.5 note). `openspec validate git-seam-tests --type change --strict` reports the change valid. No test or gate was run, as asked.

Blockers: none.

## 2. Scope validation
Classification: correct. The edit lets the seam check read a marker the train's join has renumbered; no product behaviour, task target or acceptance criterion is added.

## 3. Proposal review
No finding. `proposal.md` is unchanged.

## 4. Design review
Claims of the new text re-derived in `plugins/openspec/hooks/git-seam.test.mjs`:
- D-1 (`design.md:170-173`) "the first marker line with the citation as `ADR [git-seam-tests]` or as `ADR` and four digits": `MARK_START_LINE` at `:105` is `ADR (?:\[git-seam-tests\]|\d{4})` with the rest of the line exact. Matches; `blockLines` uses it at `:216`.
- D-11 C-12 (`design.md:727-733`): the test at `:417` is titled exactly as the plan lists it. It checks a block renumbered to `0041` is found and equal across three copies, a renumbered block may still name its symbol (scan), `41` is no block, and another marker text is no block. Each clause of the invariant has an assertion, negatives included. Layer (marker match as a pure function, no join run) and suite (`git-seam.test.mjs`) match.
- "The join writes its bare number in `guard.mjs`, `machine-probe.mjs` and the review-change `git-seam.mjs`": `proof/train-head.txt` lists those three among the rewritten files, and shows the two files not rewritten (the test file, `test-fixtures.mjs`), so the test's own copy of the marker text does not drift.
- Task 1.5's note says C-12 "was seen red before the match accepted the number"; this is a claim about history in the fix commit, not a check a reader can rerun, and `proof/train-head.txt` records the failing head. Acceptable.

## 5. Specs review
No finding. The marker text is an implementation fact of D-1, covered by C-1 and C-12; no spec delta changes.

## 6. Task review
No finding. `tasks.md` differs only in the 1.5 note. `release.md` exists; no task bumps a version or numbers an ADR.

## 7. Omissions
No findings. The failure path (marker with another text or a number that is not four digits) is defined and tested.

## 8. Execution-readiness test
Doubts: 0 major.

## 9. Findings
None that block. Low, Nice to have: `tasks.md:106` and `:110` and `design.md:970` still say "C-1 to C-11" / "C-2 to C-11" beside the new C-12 note; the 1.5 note names C-12, so the reading is clear. `evidence.md:74` also says "C-1 to C-11"; evidence is rewritten at the next evidence run.

Not a plan finding, for the conductor: `design.md` and `tasks.md` changed, so the plan hash in `approval.md` and the evidence and review rounds are stale until renewed and rerun after the last merge of the base.

## 10. Simulation and likely failures
1. The join renumbers with a number that is not four digits (ADR 10000 and up): the marker is no block and C-1 fails again; ADR numbers are at 0041, so not near.
2. The join rewrites the test file's own marker regex: the proof shows it does not (a test file is not rewritten).
3. A fourth copy of the block is added: C-1 copy equality names it.
4. Evidence figures recorded before the fix differ on rerun: the conductor reruns the gate parts the plan requires.
5. Another citation form the join writes (a different bracket style): C-12 pins only the observed form; `proof/train-head.txt` is the reference.

## 11. False-completeness check
No finding. C-12's invariant is a testable pure-function check and the test exists.

## 12. Mandatory questions
1. Problem defined: yes. 2. Result measurable: yes. 3. Error behaviour: yes. 4. Edge cases: yes (`41`, other text). 5. Dependencies: clear. 6. Contracts: yes. 7. Two readings: no. 8. Implicit decisions: none. 9. Tasks deliver the outcome: yes. 10. Discovered too late: stale evidence and approval hash, above.
