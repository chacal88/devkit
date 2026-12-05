<!-- devkit-stage readiness result=passed attempt=8 commit=e5ee9a65d5450688ad412dd39d87dc3270341d51 -->
# Readiness review: train-failure-record

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 6)

`e5ee9a65` closes the three mandatory fixes of attempt 7 and its four optional items. No blocker is open. Five low findings remain (section 10); none changes behaviour. The caller gave no verdict instruction.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, three spec deltas, `review.md`, `evidence.md`, `proof/`) and `docs/adr/0047-train-failure-record.md`. `openspec validate train-failure-record --type change --strict --no-interactive` exits 0. `python3 scripts/check.py` passes at `e5ee9a65`. The locally known `origin/main` (`dbc861cf`, nothing fetched) is an ancestor of HEAD. Stage: ready for implementation of phase 6 (phases 1 to 5 done). The long part of the phase 6 gate (`node scripts/test-suite.mjs --own-files`) was not run in this round; its last recorded run is the `5.9 evidence gate` row of `evidence.md`. No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

Attempt 7 items:
- ADR against D-4 and D-5: D-12 now gives the sentences added to decisions 3 and 5 and to `docs/openspec-flow.md`, and task 6.7 writes them.
- Empty TAP folder: D-4 removes a `dir` the call created when no file was copied and leaves an existing one; T-60 and T-61, task 6.2.
- Phase 6 order: the gate (6.11) is the last task, the train head run (6.10) precedes it with a Check that needs no later step, and the evidence instructions are prose outside the checkboxes.
- Optional items: the pull request body wording in `proposal.md` and `release.md`, the todo scenario in `specs/test-suite/spec.md`, the two roadmap follow-ups under `## Workflow follow-up`, and the stale "Phases 3 and 4 are released" sentence.

## 2. Scope validation
Classification: correct. Phase 6 is bounded to the open findings of review round 1 (`review.md`); the warning lines and the test files' times are listed as roadmap follow-ups.

## 3. Proposal review
no findings

## 4. Design review
Code claims phase 6 depends on, re-derived at `e5ee9a65`:
- `tapName` is unbounded (`plugins/openspec/hooks/train-loop.mjs:164`); `copyTaps` has no per-file `try`, no taken-name check and no folder removal (`:181-186`).
- The two name lists are written whole (`train-loop.mjs:238-240`).
- The tail's fence is `fenceFor(tail)` (`train-loop.mjs:272`), sized on line-start backticks only (`:246`), while `fencedLines` reads indented fences (`plugins/openspec/hooks/deliver-check.mjs`, its `^\s*` fence match).
- The kept run sections already spend the budget (`train-loop.mjs:268-270`); `updateTrain` writes a run section for any red run and adds the folder with `add -f` (`:723-726`); the departure's owner prefix is `${l.kind}-${l.id}` (`:606`). T-52, T-53, T-54 and T-59 pin landed behaviour, as the plan says.
- `clearOutside` removes the outside folder before an end that commits nothing (`train-loop.mjs:611-616`), so with D-4's new removal such an end that keeps no TAP file leaves no folder.
- `scripts/test-suite-failed.mjs` has no `data.todo` skip. `scripts/check.py:192-204` refuses a todo test under `plugins/`, so T-58 builds the option from pieces.
- The anchor of D-12's docs sentence, "and past each limit it says what was left out.", occurs once in `docs/openspec-flow.md`; the tests that pin that paragraph (`delivery-train-after.test.mjs:386-420`) match landed words, which are kept.
- `proof/mutations.md` holds 60 rows; T-42 to T-61 make 80, and each of the 20 is in one of tasks 6.1 to 6.6.

## 5. Specs review
No blocking findings. The new requirements and update scenarios have testable WHEN/THEN scenarios; the todo scenario is added. "Create it only when it keeps a TAP file" now matches D-4.

## 6. Tasks review
The order is executable: `readPhases` keeps the gate apart from the open tasks (`deliver-check.mjs`, `readPhases`), and the next step hands the implementer 6.1 to 6.8, stops at the conductor tasks 6.9 and 6.10, then runs gate 6.11. The phase ends with its gate, as `openspec/config.yaml` `rules.tasks` asks. No task bumps a version or numbers an ADR. Each acceptance criterion has a task and a test or real run.

## 7. Omission detection
no findings

## 8. Execution risks (top 5 failures)
1. Cause: the cleanup of a partial TAP file runs under a `dir` that is a regular file, where `rmSync` with `force` can throw `ENOTDIR`. Impact: the error leaves `copyTaps`. Prevention: D-4 says no error of a TAP copy leaves it; T-47 to T-49.
2. Cause: the folder removal tests only "no file copied", not "created by this call". Impact: earlier TAP files deleted. Prevention: T-61 and its mutation row.
3. Cause: a tail fence sized without stripping leading blanks. Impact: an unreadable record and a stuck train. Prevention: T-55 to T-57.
4. Cause: a commit outside `openspec/` after the train head run (a gate fix). Impact: a stale train head row. Prevention: task 5.8's rule to run it again, which 6.10 follows.
5. Cause: several leavers with very long lists and tails. Impact: a record past 65,536 characters. Prevention: the plan now claims a bound only for the failing-test text and states the lists' bound per owner.

## 9. Mandatory fixes before implementation
none

## 10. Optional improvements (within scope)
- [ ] Low, nice to have. `tasks.md:350-352`: task 6.2 has a broken sentence ("of `### TAP files`." followed by "and the removal of a `dir` ..."). Join the two.
- [ ] Low, nice to have. T-60 is tagged AC-3 in D-14, but the AC-3 row of the table in `tasks.md` and gate 6.11 do not list task 6.2 or AC-3. Add them, or drop the tag.
- [ ] Low, nice to have. `docs/adr/0047-train-failure-record.md:63`: decision 5 keeps "(the rest named)" beside the added sentence that bounds that naming; D-12 could qualify it there.
- [ ] Low, nice to have. D-12's `docs/openspec-flow.md` sentence says "up to 4,000 characters per list"; the ADR and `release.md` say per list and owner.
- [ ] Low, nice to have. `tasks.md:332-337` says "No other file" and then names the two documents task 6.7 amends; list them under `Files:`.

## 11. Explicitly out of scope
- [ ] Errors of `updateTrain` after the merge commit that are not TAP copies, the runner's warning lines, and the split of the long test files.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32, and the findings of review round 1).
2. Is the result measurable? Yes, AC-1 to AC-10 and T-42 to T-61.
3. Are error behaviors defined? Yes, copy errors and the empty folder included.
4. Are edge cases covered? Yes, limits at, under and over; a created and an existing folder.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: names, constants and the record's lines.
7. Can two developers interpret this differently? Not on behaviour.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found.

## 13. Final conclusion
- Can we start? Yes, once this revision of the plan has the owner's approval (the order paragraph of `tasks.md`).
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The low items are wording only.
