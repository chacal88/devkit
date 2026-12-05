<!-- devkit-stage readiness result=passed attempt=6 commit=07977d2e87fbdaab14301e106fd0c6443a79be23 -->
# Readiness review: train-failure-record

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Both blockers of attempt 5 are fixed, and judging the whole plan again found no open mandatory finding. Two non-blocking points are in section 10. The caller gave no verdict instruction; a message of this round about severity was withdrawn by its sender, and the findings are classed by the method's rules, as in attempts 4 and 5.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, `proof/sibling-shape.md`, three spec deltas) and `docs/adr/train-failure-record.md`. `openspec validate train-failure-record --type change --strict` exits 0. Stage: ready-for-implementation (phases 1 and 2 implemented; phases 3 to 5 next, after the owner's approval of the revised plan, task 3.1). No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

## 2. Scope validation
Classification: correct. Problem, ten acceptance criteria and non-goals are explicit; the last revision changes the proof rules and no product scope.

## 3. Proposal review
No findings. The exit criterion on mutation rows now counts the 60 rows of D-14's table.

## 4. Design review
Attempt 5:

- Its B1 (the row count of task 5.5): fixed. D-14 has 60 rows with 60 distinct ids; tasks 3.3 to 3.11 ask 30 rows and tasks 4.2 to 4.6 ask 14, and with the 16 of phases 1 and 2 the proof rules, task 5.5 and the proposal all say 60.
- Its B2 (the T-35 edit): fixed. The destination is dropped only for a file that is not judged, so the outer run, whose file is judged, still starts, and T-35's inner whole-suite runs are the ones Node refuses.
- Its optional items are in: D-14 no longer claims a recorded red run before the code, T-1's two files in the worktree root are removed and the Check covers untracked files, and task 5.6 hands a split to the tdd-implementer.

Code claims: `git diff c6310389 HEAD` changes no file outside `openspec/changes/`, so the claims re-derived in attempt 4 stand (`departTrain`, `updateTrain`, `writeTrainRecord`, the phase 2 helpers, `parseTrainRecord`, `trainOwnAccepts`, `trainCheck`, `train-base-red`, `scripts/test-map.json`, `train-head.mjs`).

Mutations, read against the code, the tests and D-1 to D-11, not run:

- Phases 1 and 2: the sixteen edits apply to the landed functions and each can turn its test red. T-1's edit writes into the worktree root, as D-14 says.
- Phases 3 and 4: each of the other 44 rows names an edit that the design's code admits and that the test, as described, can see. T-29c's is right that the join's rewrite reads `CITATION_PATHSPEC` (`plugins/openspec/hooks/release-merge.mjs:603`) and not `holdsCitations`. None of these edits touches the runner that runs the proof.

## 5. Specs review
No findings. The deltas did not change since attempt 5: the MODIFIED requirement of `reviews-check` differs from the landed one in the refusal line alone, and the scenarios of the three deltas have a test or a run in D-14 or in phase 1.

## 6. Tasks review
- AC-1 to AC-10 each have a task and a test or a run; each phase ends with a gate; no criterion needs a step after the merge.
- The tasks that edit product or test files go to the implementer; the `Conductor` tasks write proof, merge, or hand the edit over (5.4, 5.6).
- Phase gate: run in attempt 4 at `c6310389`, whose files outside `openspec/changes/` are those of this HEAD: `TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` exited 0, `suite: 12 files, 864 tests, 864 pass, 0 fail, 164.5s, concurrency 3`. `python3 scripts/check.py` run again at this HEAD: passed. The whole suite was not run.
- `release.md` is unchanged since it was parsed (`devkit-openspec: minor`); no task bumps a version or numbers the ADR.
- One ordering point in task 5.6 is in section 10.

## 7. Omission detection
Validation, error handling, limits, a repeated departure of the same number, the rewrite at the size bound, older records, rollback and test strategy are defined. No omission that changes behavior.

## 8. Execution risks (top 5 failures)
1. Cause: a mutation is left in a product file, or T-1's two files stay in the worktree root. Impact: a gate or the simulated train head runs on a dirty tree. Prevention: the copy back and `git status --short` of D-14 and task 5.5; task 5.8 refuses an uncommitted file outside `openspec/`.
2. Cause: `writeTrainRecord` counts the kept raw text wrongly on a rewrite. Impact: a record over the pull request body's limit after updates. Prevention: D-9, T-41.
3. Cause: a project's ignore rules cover `*.tap`. Impact: the record names a file that is not committed. Prevention: D-4's `git add -f`.
4. Cause: `delivery-train-depart.test.mjs` grows past its time. Impact: a slow gate and a late split, with the gate and the train head run again. Prevention: tasks 3.9 and 5.6; section 10, first item.
5. Cause: the base moves again and touches `departTrain` or `trainOwnAccepts`. Impact: edits on stale shapes. Prevention: task 5.4. The local `origin/main` is `d2ca7f80`; nothing was fetched.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Medium, fix during implementation, no plan edit needed. `tasks.md` 5.6 reads "the evidence gate's line" for `delivery-train-depart.test.mjs`, and the evidence gate is 5.9, after it. The task can be done as written by running the gate's command before ticking 5.6 and reading the file's time from that run (the row in `evidence.md` is the pr-verifier's to write); `proof/depart-time.txt` of 3.9 gives the earlier figure.
- [ ] Low, fix during implementation. `design.md` D-14, T-11b: a change that left `red` in the first empty departure stays boarded, so the second departure, red with `gamma`, empties only if the test also takes `beta` out of that departure (its pull request made a draft, closed, or its suite red for both). Any of these keeps the assertion, `change-gamma__` files only.

## 11. Explicitly out of scope
- [ ] Failures of parts of the command that write no report, the `rejoin-train` brief, the bisection and the boarding rules.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32).
2. Is the result measurable? Yes, AC-1 to AC-10, each with a task and a test or a run.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes, the three siblings are merged into the branch.
6. Are contracts defined? Yes: the variable, the report format, the reason texts, the record's layout and the refusal line.
7. Can two developers interpret this differently? Not in behavior.
8. Are any decisions implicit instead of written? Only mechanics of the test setups and of reading a time (section 10).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found that changes behavior or scope.

## 13. Final conclusion
- Can we start? Yes, phase 3, once the owner approves the revised plan (task 3.1).
- What must be fixed? Nothing before implementation.
- Main risk if ignored? For section 10's first item, a split decided on the earlier figure and found necessary only after the evidence gate.
