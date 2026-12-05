<!-- devkit-stage readiness result=failed attempt=7 commit=b9fd93988dc9a7842b5ee6b738c34478545a0ffa -->
# Readiness review: train-failure-record

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

The revision after review round 1 (`b9fd9398`) answers every blocking and important finding of `review.md` with a rule, a task and a test. Three narrow defects of the revision are open (section 9). The caller gave no verdict instruction.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, three spec deltas, `review.md`, `evidence.md`, `proof/`) and `docs/adr/train-failure-record.md`. `openspec validate train-failure-record --type change --strict` exits 0. The branch holds `origin/main` as known locally (`dbc861cf`, nothing fetched). Stage: needs rework before phase 6 (phases 1 to 5 done). The phase 6 gate command was not run again in this round (long); its last recorded run is the `5.9 evidence gate` row of `evidence.md`. No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

## 2. Scope validation
Classification: correct. Phase 6 is bounded to the open findings of review round 1; the two warning and test-time nits are set aside (`tasks.md:338-340`).

## 3. Proposal review
No blocking findings. See section 10 for the pull request body sentence.

## 4. Design review
Code claims phase 6 depends on, re-derived:
- `tapName` is unbounded and `copyTaps` has no per-file `try` and no taken-name check (`plugins/openspec/hooks/train-loop.mjs`, `tapName` and `copyTaps`, about lines 164-186): holds.
- The two name lists are written whole (`train-loop.mjs`, `renderDetails`, about lines 238-240): holds.
- The tail's fence is `fenceFor(tail)`, sized on line-start backticks only (`train-loop.mjs:246`, `:272`), while `fencedLines` reads indented fences (`plugins/openspec/hooks/deliver-check.mjs:603-612`); `namedWithin` already strips leading blanks: holds.
- The kept run sections already spend the budget (`train-loop.mjs:268-270`), the folder is added with `add -f` in `updateTrain`, and the owner prefix is `${l.kind}-${l.id}` (`train-loop.mjs:606`): T-52, T-53, T-54 and T-59 pin landed behaviour, as the plan says.
- `scripts/test-suite-failed.mjs` has no `data.todo` skip: holds. `scripts/check.py:187-188` scans for a todo test, so building the option from pieces is needed.
- `proof/mutations.md` holds 60 rows; T-42 to T-59 make 78: holds.
- `reportingSuite` (`plugins/openspec/hooks/delivery-train-fixtures.mjs:215`) takes any `file` for a tap, so T-43 and T-44 need no fixtures edit: holds.

Findings:
- High: `docs/adr/train-failure-record.md:63` (decision 5) says "20 TAP files (the rest named)". D-5 of the revised design names them only up to 4,000 characters and counts the rest. The plan contradicts its own record and `tasks.md:336-337` says the docs are not touched.
- Medium: D-4 "A copy error is the file's alone" (`design.md:243-251`) runs `mkdirSync` and the copy per file and removes only the partial file. When every copy of an emptied or `base-red` end fails (a full disk, a source gone), `<git common dir>/devkit-trains/<n>/` stays, empty. The spec says the departure SHALL "create it only when it keeps a TAP file" (`specs/delivery-train/spec.md:110`).

## 5. Specs review
The new requirements (name lists, TAP name and copy errors) and the new update scenarios have testable WHEN/THEN scenarios that match T-42 to T-57. The one conflict is the second finding of section 4. The todo skip has no scenario (section 10).

## 6. Tasks review
- High: `tasks.md:412` task 6.11 (and the order of 6.10) cannot be done where the flow asks for it. `readPhases` keeps the gate apart from the open tasks (`deliver-check.mjs:662-667`), and the next step offers every open non-gate task of a phase before its gate (`deliver-check.mjs`, the `for (const p of state.phases)` loop of the next step). After 6.1 to 6.7, the step is `conductor-task` for 6.8, 6.10 and 6.11, all before 6.9. Task 6.11 rewrites the evidence gate row "6.9 in place of 5.9", a run that does not exist yet. `openspec/config.yaml` `rules.tasks` also asks each group to end with its gate task.
- The AC table covers AC-1, AC-2, AC-5, AC-7, AC-8 and AC-9 with phase 6 tasks; each new test has a mutation edit and a name pattern in a Check.

## 7. Omission detection
Validation, error handling and compatibility of the new rules are defined. Missing: the update of the record, the docs and the release note for the new limits (section 9, first item), and the fate of an empty TAP folder (second item).

## 8. Execution risks (top 5 failures)
1. Cause: the conductor is handed 6.11 before 6.9. Impact: a loop that repeats the same step, or an evidence row written for a run not made. Prevention: section 9, third item.
2. Cause: the ADR keeps "the rest named". Impact: review round 2, the last, finds a record that contradicts the code; a late edit of a plan file reopens readiness and approval. Prevention: first item.
3. Cause: every copy fails at an end that commits nothing. Impact: an empty folder against the spec. Prevention: second item.
4. Cause: the failed copy's cleanup calls `rmSync(..., { force: true })` under a `dir` that is a regular file, which throws `ENOTDIR` (run on node 26). Impact: the error leaves `copyTaps`. Prevention: D-4's "no error leaves `copyTaps`"; T-47 to T-49 catch it.
5. Cause: several leavers each with very long lists. Impact: a record past 65,536 characters, since the new bound is per owner. Prevention: section 10, first item.

## 9. Mandatory fixes before implementation
- [ ] High. `docs/adr/train-failure-record.md:63` against `design.md` D-4 and D-5 (phase 6), and `tasks.md:336-337`. The change would ship a record that says what the code no longer does. Smallest correction: amend the ADR's decision 5 (the 20 TAP files not kept and the reports not read are named up to 4,000 characters each, the rest counted; a TAP name of at most 200 bytes, unique) and decision 3 (a TAP file that cannot be copied is named as not kept); add that edit to a phase 6 task before the train head, naming every file that repeats the limits (`docs/openspec-flow.md:761`, `design.md` D-12, `release.md`), and drop "the docs are not touched".
- [ ] Medium. `design.md:243-251` against `specs/delivery-train/spec.md:110`. Smallest correction: state in D-4 that `copyTaps` removes a `dir` it created in this call when it copied no file (or narrow the spec sentence and the `docs/openspec-flow.md` one), and assert it in T-47.
- [ ] High. `tasks.md:407-421`. Smallest correction: make the gate the last task of phase 6 (the train head run before it, renumbered), and turn 6.11 into prose outside the checkboxes that tells the evidence stage, which runs after the gate, which rows to rewrite and which to keep; the train head task's Check then must not depend on a step after the gate. Update the references to 6.9, 6.10 and 6.11.

## 10. Optional improvements (within scope)
- [ ] Medium, fix with the first item. `proposal.md:61-64` and `release.md` say the bounds keep the record a valid pull request body. The 4,000-character bounds are per owner and the tails and TAP lists are not counted, so with several large leavers this is not guaranteed. Word it as what is bounded.
- [ ] Low. `specs/test-suite/spec.md` has no scenario for "a failing todo test is not reported" (D-3, T-58).
- [ ] Low. `tasks.md:338-340` calls the warning lines and the test files' times roadmap follow-ups, and `## Workflow follow-up` does not list them.
- [ ] Low. `tasks.md:51-53` and the order paragraph still carry "Phases 3 and 4 are released: they start once task 3.1 ..." after saying phases 1 to 5 are done.

## 11. Explicitly out of scope
- [ ] Errors of `updateTrain` after the merge commit that are not TAP copies, the runner's warning lines, and the split of the long test files.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32, and the findings of review round 1).
2. Is the result measurable? Yes, AC-1 to AC-10 and T-42 to T-59.
3. Are error behaviors defined? Yes, but for the empty folder (section 9).
4. Are edge cases covered? Yes, the limits at, under and over.
5. Are dependencies clear? Yes; the order of 6.9 to 6.11 is wrong.
6. Are contracts defined? Yes: the names, the constants and the record's new lines.
7. Can two developers interpret this differently? Only on the empty folder.
8. Are any decisions implicit instead of written? The amendment of the ADR's limits.
9. Do the tasks fully deliver the intended outcome? Not the record and the docs.
10. What will be discovered too late if implementation starts now? The ADR contradiction at review round 2 and the task order at the phase's end.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? The three items of section 9; none changes the product scope.
- Main risk if ignored? The last review round spent on a stale record, and a phase 6 that cannot be closed in order.
