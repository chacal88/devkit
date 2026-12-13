<!-- devkit-stage readiness result=passed attempt=3 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Readiness review: no-session-lost-names-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Third round, on `tasks.md` attempt 3, at `27e7bb82` (base `origin/main` `9e941496`, no fetch). `openspec validate no-session-lost-names-roadmap --type change --strict` passes. `python3 scripts/check.py` passes. The three blockers of the second round are fixed (3.3 diffs against the commit that closes phase 2; N24 names the stage ids `proposal` and `retro`; 4.4 names the files of 4.1).

Limit of this review: no test file and no suite gate was run (the caller's restriction), so no statement is made that the tests selected by the phase gates are green on the base. Confidence is medium for that reason, and because the red and green sets of 1.2, 2.2 and 3.1 are derived from reading the code.

## 2. Scope validation
Classification: correct

Ten acceptance criteria for six absorbed roadmap lines and the change's own; non-goals explicit.

## 3. Proposal review
No findings.

## 4. Design review
No open findings. The claims about the current code were re-derived in rounds one and two (`roadmap-loop.mjs:642`, `:657`, `:958-981`, `:1419-1423`, `:1557-1558`, `:1831`, `:1922-1964`; `run-file.mjs:86-93`, `:261`; `change-loop.mjs:999-1030`, `:2445-2448`, `:3836-3862`); no product file has changed since (`git status` lists only files of the change folder).

## 5. Specs review
No findings.

## 6. Tasks review
No findings. Every AC has a task and a way to be verified, each ordering rule has a combined real-run case (4.3, cases 6 to 9), edits are named by function, message key and test name, and each new condition has a test with its negative.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: with a 64-character name two titles of one test become equal under the cut. Impact: 3.4 is not green. Prevention: the plan sends the failing names to the coordinator before 3.4 is ticked.
2. Cause: the preload does not reach the test processes. Impact: a false green long-name proof. Prevention: 3.1 must be red before any edit of the phase.
3. Cause: the stopping fixture of N9 ends the run. Impact: the row leaves the under-way block. Prevention: N9 keeps a live claim; 1.2 shows the failure reason.
4. Cause: `schema: nope` does not make `nextAction` throw. Impact: N19 (b) does not reach the fallback. Prevention: the mutation of 2.7.
5. Cause: the base changes `stateRow`, `lostCmd` or the callback of `runCmd` before the plan approval. Impact: the plan's claims go stale. Prevention: merge and check again, as the plan's assumptions say.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] H-6: read `f.run?.stopping`, so a board built from facts without a `run` cannot throw.
- [ ] H-13 and the H-12 row say the 26 tests are red before the edits; 3.1 only asks for failures among them.
- [ ] H-13 comes before H-12 in the file.
- [ ] `proposal.md` is close to or over the two pages of `openspec/config.yaml`.

Editing a plan file after the plan approval makes it stale, so take these before the approval or leave them.

## 11. Explicitly out of scope
- [ ] The other messages that say the bare `/devkit roadmap`.
- [ ] Keeping the number of places across a re-typed command.
- [ ] The next-tick wording of a stopping run that records its scheduled task.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes for what the change adds.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes; the base assumption is stated.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not on anything that changes behaviour or scope.
8. Are any decisions implicit instead of written? No. The reading of AC-4's open case (no `round` for a change that is no item and for a run file that records none) is written and is for the owner to confirm or correct at the plan approval.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified beyond the risks of section 8.

## 13. Final conclusion
- Can we start? Yes, after the plan approval.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Not applicable.
