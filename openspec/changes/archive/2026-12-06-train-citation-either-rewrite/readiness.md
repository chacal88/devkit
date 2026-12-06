<!-- devkit-stage readiness result=passed attempt=3 commit=90a2c25ab26c4edc279c3d9b1335555b69ae1f27 -->
# Readiness review: train-citation-either-rewrite

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. Product code stays in `citationLinesNumbered` and `joinCitationEdit`; the non-goals match requirements.md "Out of scope".

## 3. Proposal review
No findings.

## 4. Design review
Both blockers of attempt 2 are resolved in `design.md`:
- M1 now names T2, T9, T10a and J1. T4 is gone from the row.
- M2 now names T2, T4, T9, T10a, T12 and J1, all selected by the command of task 1.2.
- M4 now names T11 and T13. A build at the top of the function makes the two T13 repositories count differently.

The three Low items are fixed: T13 says what its counting runner calls under `realGit(t)` (`useGit` and `spawnGit`, `plugins/openspec/hooks/guard.mjs:59-76`), the D-2 alternative no longer cites an approval by attempt 1, and the mutation table cites task 1.5.

Mutation rows against the pure cases: a throwaway model of D-2, run in attempt 2 at the same commit with the same case texts, shows M1 failing T2, M2 failing T2, T4 and T12, M3 failing T4 and T12, and M5 failing T7. The rows for T9, T10a, T11, T13 and J1 were derived by reading, since they need the finished code or revisions.

Internal claims about the current code (write passes, callers, line anchors, the eager build) were verified in attempt 1 at the same commit; no file outside the change folder differs.

## 5. Specs review
No findings.

## 6. Tasks review
No findings. Every acceptance criterion has a task and a check: AC-1 and AC-2 by the tests of 1.2 and the gates; AC-3 by T11, T13, M4 and M6; AC-4 by 2.2 and the strict validation. Gates on the base at 90a2c25a with the plan files uncommitted: `python3 scripts/check.py` and `openspec validate train-citation-either-rewrite --type change --strict` passed in this round; `gen-catalog.py --check`, `gen-agents.mjs --check` and `claude plugin validate .` passed and `node scripts/test-suite.mjs --own-files --direct` selected no test file in attempt 1.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling merge edits one of the two functions. Impact: a conflict and a stale gate. Prevention: D-7 and task 2.1.
2. Cause: J1's join numbers alpha other than 0003. Impact: J1 fails for the wrong reason. Prevention: its first assertion (the fixture gave 0003 in the attempt 1 run).
3. Cause: T13's runner is not restored or delegates wrongly. Impact: other tests of the file run on the counting runner or T13 throws. Prevention: D-5 names the delegate and the restore.
4. Cause: `chosen` computed from the whole text after. Impact: a text accepted today would be refused. Prevention: T4, T12 and M3.
5. Cause: `joinCitationEdit` keeps the eager array. Impact: code-quality F6 ships unfixed. Prevention: T13 and M6.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
None.

## 11. Explicitly out of scope
- [ ] The rules inside the change folders, the branch's own rules (`branch-numbering-line-rule`), the join, ADRs.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes; reproduced with the real join in attempt 1.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: `landed` is an array or a function (D-3).
7. Can two developers interpret this differently? Not on behaviour.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified; the planned code itself has not been run.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable.

Notes: the caller gave no verdict to follow. `rules.readiness` of `openspec/config.yaml` (only this agent writes this file) is met.
