<!-- devkit-stage readiness result=failed attempt=5 commit=486d952208847d5e0aac9ee35e9589fa18a39eb5 -->
# Readiness review: train-failure-record

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Both blockers of attempt 4 are fixed. The whole plan was judged again, and two narrow mandatory fixes remain, both about the mutation proofs: one is in the text the revision added or rewrote for task 5.5 and its table (B1, whose flaw the earlier text already had and rounds 3 and 4 missed), the other in a mutation row the revision added (B2). Phases 3 and 4 themselves have no open mandatory finding. The caller gave no verdict instruction.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, `proof/sibling-shape.md`, three spec deltas) and `docs/adr/train-failure-record.md`. `openspec validate train-failure-record --type change --strict` exits 0. Stage: needs-rework (phases 1 and 2 implemented; phases 3 and 4 next). No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

## 2. Scope validation
Classification: correct. The revision adds one test (T-41), one MODIFIED requirement and the mutation proofs of phases 1 and 2; no product scope.

## 3. Proposal review
No findings. The Order and Capabilities paragraphs now say the sibling's requirement is modified, and the exit criterion on mutation rows has tasks for every phase.

## 4. Design review
Attempt 4:

- Its B1 (the landed refusal scenario): fixed. The MODIFIED block of "The train's citation rewrites are judged line by line" differs from `openspec/specs/reviews-check/spec.md` in one line, the refusal's THEN (compared line by line, 50 lines each). D-11 and the Alternatives row say so.
- Its B2 (mutation rows of phases 1 and 2): fixed in substance. D-14 lists sixteen tests, each name found in `test-suite.test.mjs` or `delivery-train-archives.test.mjs`, each with an edit, and task 5.5 proves them. One of the edits cannot give its proof (B2 below).
- Its two optional items: T-41 was added (D-9, D-14, task 3.10), and task 3.1's Check names `c6310389`.

Code claims: `git diff c6310389 HEAD` changes files under `openspec/changes/` only, so the claims of attempt 4 stand (`departTrain`, `updateTrain`, `writeTrainRecord`, the phase 2 helpers, `parseTrainRecord`, `trainOwnAccepts`, `trainCheck`, `change-loop.mjs` `train-base-red`, `scripts/test-map.json`, `train-head.mjs`).

The sixteen mutations of phases 1 and 2 were read against the code and the tests. Fifteen edits can turn their test red; the T-35 one stops the run before any test (B2). T-39's holds because `CLEAN_KEYS` (`plugins/openspec/hooks/change-loop.mjs:1569`) does not strip the report variable.

T-41 can be built: a departure keeps at most 40,000 characters, and `namedWithin` (`plugins/openspec/hooks/train-loop.mjs:199-213`) names an entry of exactly the remaining budget, so one entry of that length reaches the bound.

Failed:

- D-14 says the sixteen tests of phases 1 and 2 "were seen failing before their code". `plugins/openspec/hooks/test-suite.test.mjs` says of T-1: "A test that is green on the code before the report". No file under `proof/` records a red run (section 10).

## 5. Specs review
No findings. `reviews-check` holds one ADDED and one MODIFIED requirement; no other main spec or document under `docs/`, `plugins/` or `.compozy/` quotes the refusal list. The `delivery-train` delta changed in its header line only.

## 6. Tasks review
- AC-1 to AC-10 each have a task and a test or a run; AC-7 now includes 3.10. Each phase ends with a gate; no criterion needs a step after the merge.
- Task 5.5's Check cannot pass (B1).
- Phase gate: run in attempt 4 at `c6310389`, whose files outside `openspec/changes/` are those of this HEAD: `TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` exited 0, `suite: 12 files, 864 tests, 864 pass, 0 fail, 164.5s, concurrency 3`. `python3 scripts/check.py` run again at this HEAD: passed. The whole suite was not run.
- Task 5.5 has no `Conductor` prefix, so the edits to product files go to the implementer, which the run's edit lock allows. Task 5.6 keeps the prefix over a conditional move of test files (section 10).

## 7. Omission detection
No new omission that changes behavior. The rewrite at the size bound now has its test (T-41).

## 8. Execution risks (top 5 failures)
1. Cause: task 5.5 compares 60 rows with 57. Impact: the task cannot be ticked without dropping rows tasks 3.8 and 4.2 ask for, or without editing the approved plan, which asks for a new approval late in the change. Prevention: B1.
2. Cause: the T-35 edit is made as written. Impact: Node refuses the arguments of the run that should run the test, so the row records a red run that proves nothing about T-35, or the implementer picks another edit. Prevention: B2.
3. Cause: the T-1 edit makes the outer runner write a report into the worktree root. Impact: untracked files left after the copy back. Prevention: section 10, second item.
4. Cause: a project's ignore rules cover `*.tap`. Impact: the record names a file that is not committed. Prevention: D-4's `git add -f`.
5. Cause: the base moves again and touches `departTrain` or `trainOwnAccepts`. Impact: phase 3 or 4 edits stale shapes. Prevention: task 5.4. The local `origin/main` is `d2ca7f80`; nothing was fetched.

## 9. Mandatory fixes before implementation
- [ ] B1. Medium, mandatory before implementation. `tasks.md` 5.5, last part of its Check. It asks that the row count of `proof/mutations.md` equal "the count of rows marked new in D-14's table". D-14 has 60 rows: 57 marked new and 3 marked changed (T-14, T-27, T-28). Tasks 3.8 ("four rows": T-13a to T-13c and T-14) and 4.2 ("three rows": T-26 to T-28) put the three changed tests in `proof/mutations.md`, and the per-task counts add up to 44 for phases 3 and 4, 60 with the sixteen. The Check is false when every task is done as written. Smallest correction: the count equals the rows of D-14's table, new and changed (60: 16 of phases 1 and 2, 44 of phases 3 and 4); say the same in the proof rules of `tasks.md` and D-14, which speak of new tests only.
- [ ] B2. Medium, mandatory before implementation. `design.md` D-14, row T-35, mutation "`scripts/test-suite.mjs#runFile`: the first reporter's `stdout` destination dropped". The proof runs `node scripts/test-suite.mjs --test-name-pattern=... <file>` with the same, edited script. A name pattern with a file makes that file judged (`scripts/test-suite.mjs`, `judgedFiles` in `main`), so `runFile` adds the `ran` reporter, and without the first destination Node refuses the run: "The argument '--test-reporter' must match the number of specified '--test-reporter-destination'" (reproduced on v26.13.1). T-35 never runs, so it is never seen failing. Smallest correction: name an edit that leaves a judged file as it is, for example "the first reporter's `stdout` destination dropped for a file that is not judged" (T-35's inner runs are whole-suite runs, so they still fail).

## 10. Optional improvements (within scope)
- [ ] Medium, best made in the same revision. `design.md` D-14, first paragraph: "were seen failing before their code" is not true of T-1 (see section 4) and nothing records it for the others. Say only that their red proof is the mutation of task 5.5.
- [ ] Low. `design.md` D-14, row T-1: with that edit the outer runner also writes `test-suite-<pid>.json`, and a folder of that name when a file fails, into the repository root. Say that task 5.5 removes them after the failing run, and widen its `git status --short` Check to show no untracked file outside `openspec/`.
- [ ] Low, fix during implementation. `tasks.md` 5.6 is a `Conductor` task, and its conditional split moves tests and edits `scripts/test-map.json`, which the run's edit lock refuses to the conducting session (`guard.mjs`, `runCodeReason`). Say the move is handed to the tdd-implementer.

## 11. Explicitly out of scope
- [ ] Failures of parts of the command that write no report, the `rejoin-train` brief, the bisection and the boarding rules.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32).
2. Is the result measurable? Yes, AC-1 to AC-10.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes, the three siblings are merged into the branch.
6. Are contracts defined? Yes: the variable, the report format, the reason texts, the record's layout and the refusal line, now with its delta.
7. Can two developers interpret this differently? On B1 and B2: each would settle the row count and the T-35 edit in their own way.
8. Are any decisions implicit instead of written? Only those two.
9. Do the tasks fully deliver the intended outcome? Yes for the behavior; task 5.5 cannot be closed as written.
10. What will be discovered too late if implementation starts now? B1 and B2, in phase 5, after the plan's approval.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? B1 and B2, two edits in `tasks.md` 5.5 and `design.md` D-14, then the readiness review and the owner's approval of the revised plan (task 3.1).
- Main risk if ignored? A late edit of an approved plan in phase 5, with a new readiness round and approval.
