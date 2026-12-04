<!-- devkit-stage readiness result=passed attempt=3 commit=bad9a2a779ee9f70f3c22dfbd987704207c6a542 -->
# Readiness review: train-failure-record

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The one mandatory fix of the second round (B1) is in the plan, and no new mandatory finding came out of this round. Two minor points for the implementation are in section 10. The caller gave no verdict instruction.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, three spec deltas) and `docs/adr/train-failure-record.md`. `openspec validate train-failure-record --type change --strict` exits 0. Stage: ready-for-implementation (phases 1 and 2 now; phases 3 and 4 after both siblings land). No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

## 2. Scope validation
Classification: correct. Problem, ten acceptance criteria, non-goals and sibling order are explicit; the last revision adds no scope.

## 3. Proposal review
No findings.

## 4. Design review
Second round:

- B1 (the Boarded section of the `base-red` record): fixed. D-7 says `writeTrainRecord` is not changed for this end, so the record has the `## Boarded` heading with its header and separator rows and no data row, and no `## Left` section. This matches `plugins/openspec/hooks/train-loop.mjs:84-90`. T-13 (D-14) and task 3.5 assert and repeat it, and the kept assertion at `plugins/openspec/hooks/delivery-train-depart.test.mjs:217-218` and `openspec/specs/delivery-train/spec.md:421` stay true.
- The two optional items are in too: D-6 names the objects (read report, run, bounded report, details) and `detailsOf`; the delta's first requirement names the unread-report line (`specs/delivery-train/spec.md:7`).

Claims re-derived at `bad9a2a7`: `FAILURE_LINES`, `tailOf`, `runSuite` (`plugins/openspec/hooks/train-loop.mjs:42`, `:64`, `:67-71`); `fenceFor`, `writeTrainRecord`, `readRuns`, `findCulprit` (`:75`, `:80-115`, `:121-132`); `emptyRecordFile`, `leftOf`, `departTrain`, the `base-red` return, `updateTrain` (`:164`, `:344`, `:349-430`, `:398`, `:433-460`); `parseTrainRecord`, including its refusal of an empty Boarded table (`plugins/openspec/hooks/deliver-check.mjs:1282` on); the accepted paths and refusal message of `trainCheck` (`:3886`, `:3901`); `testsRan` and `runFile` (`scripts/test-suite.mjs:433-514`); `train-base-red` in both languages (`plugins/openspec/hooks/change-loop.mjs:277`, `:594`) and its pinning test (`delivery-train-depart.test.mjs`, "a culprit first with a red base"); the four `findCulprit` calls of `delivery-train-archives.test.mjs:451-470`; no `DEVKIT_TRAIN_REPORT_DIR` or `trainOwnAccepts` under `plugins/` or `scripts/` yet.

One incomplete instruction in D-2, with a single possible correction (section 10, first item).

The local `origin/main` is now `3635e699` (train 37: `adr-0039-number-line`, `docs/adr/0039-multi-roadmaps.md` and its record). It is neither sibling and touches no file this plan edits. Nothing was fetched.

Not verifiable here (hypothesis): the shape of `trainOwnAccepts` and any change to `writeTrainRecord` or `departTrain`, which belong to siblings that have not landed. Tasks 3.1 and 4.1 re-read them before phases 3 and 4.

## 5. Specs review
No findings. The rows of D-4's table and the limits of D-5 and D-9 have scenarios; the refusals of D-1's table share one outcome, covered by "A report the departure cannot read". The existing scenario "The base itself is red" (`openspec/specs/delivery-train/spec.md`) stays true beside the added requirement.

## 6. Tasks review
No findings. AC-1 to AC-10 each have a task and a test or a run; each phase ends with a gate; phases 3 and 4 are gated on the siblings. The phase gate was run on this branch: `TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct` exited 0 (`selected no test file: 3 own files, none maps to a test`) and `python3 scripts/check.py` passed. `release.md` parses with `parseReleaseNote` (`devkit-openspec: minor`); no task bumps a version or numbers the ADR.

## 7. Omission detection
Validation, error handling, limits, a repeated departure of the same number, older records, rollback and test strategy are defined. No omission that changes behavior.

## 8. Execution risks (top 5 failures)
1. Cause: the new reporter pairs are added to a whole-suite file run, whose existing reporter has no destination. Impact: `node --test` refuses the arguments and every file fails when the variable is set. Prevention: section 10, first item; the runner tests of task 1.2 run the whole tree and catch it.
2. Cause: a sibling lands with other shapes for `writeTrainRecord`, `departTrain` or `trainCheck`. Impact: phases 3 and 4 edit the wrong places. Prevention: tasks 3.1 and 4.1.
3. Cause: a project's ignore rules cover `*.tap`. Impact: the record names a file that is not committed. Prevention: D-4's `git add -f`.
4. Cause: many long errors in one record. Impact: the train pull request body passes GitHub's limit. Prevention: D-9, T-9; the output tails stay outside the bound, as today.
5. Cause: the real-runner departure test lengthens `delivery-train-depart.test.mjs`. Impact: a slower gate. Prevention: tasks 3.7 and 5.3.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Medium, fix during implementation: `design.md` D-2 step 1 (task 1.2). A file that is not judged, which is every file of a whole-suite run (`scripts/test-suite.mjs:655-656`), gets `--test-reporter=<reporter>` with no destination (`:463-466`). Adding the two pairs alone makes Node refuse the run (reproduced on v22.23.5: "The argument '--test-reporter' must match the number of specified '--test-reporter-destination'"). With the variable set, the first reporter also needs `--test-reporter-destination=stdout`; without it the arguments stay as today (D-2 step 5).
- [ ] Low, fix during implementation: `design.md` D-3. The reporter imports nothing and gets no file argument, unlike `testsRan(text, file)`. For a file that throws at load, Node 22 and 26 send `data.name` as the relative path and `data.file` as the absolute one, so "the file itself" is recognised by relating those two, not by string equality. T-3 and T-6 cover the result.

## 11. Explicitly out of scope
- [ ] Failures of parts of the command that write no report, the `rejoin-train` brief, the bisection and the boarding rules.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32).
2. Is the result measurable? Yes, AC-1 to AC-10, each with a task and a test or a run.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes, the two siblings gate phases 3 and 4.
6. Are contracts defined? Yes: the variable, the report format, the reason texts and the record's layout.
7. Can two developers interpret this differently? Not in behavior.
8. Are any decisions implicit instead of written? Only the two mechanics of section 10, each with one outcome.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; the siblings' landed shapes are read before the phases that depend on them.

## 13. Final conclusion
- Can we start? Yes, phases 1 and 2 now; phases 3 and 4 after both siblings land on `main`.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? For section 10's first item, red runner tests in phase 1 until the first reporter gets its destination.
