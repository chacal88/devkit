<!-- devkit-stage readiness result=failed attempt=4 commit=c63103897de0664edfe701a52d4b8480d5ce627a -->
# Readiness review: train-failure-record

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Two narrow mandatory fixes (section 9). The plan's claims about the code merged from `origin/main` at `d2ca7f80` hold, and phases 3 and 4 can be built from it once the two are made. The caller gave no verdict instruction.

Resolved package: `openspec/changes/train-failure-record/` (`proposal.md`, `design.md`, `tasks.md`, `requirements.md`, `decisions.md`, `release.md`, `proof/sibling-shape.md`, three spec deltas) and `docs/adr/train-failure-record.md`. `openspec validate train-failure-record --type change --strict` exits 0. Stage: needs-rework (phases 1 and 2 implemented; phases 3 and 4 next). No `metadata.md`, `roadmap.md` or `current-state.md` is used by this package.

## 2. Scope validation
Classification: correct. Problem, ten acceptance criteria and non-goals are explicit, and the revision after the merge adds no scope. One effect of the scope on a landed spec requirement is not carried by the deltas (B1).

## 3. Proposal review
- `proposal.md` (Order with the siblings and the base) says the `reviews-check` delta modifies neither "The train's own commits change only releases, the roadmap and its record" nor the sibling's requirement. The second half leaves the sibling's scenario false (B1).
- `proposal.md` (Exit criteria) asks one mutation row per new test in `proof/mutations.md`; the file does not exist and no task covers the tests of phases 1 and 2 (B2).

## 4. Design review
Claims re-derived at `c6310389`, all holding:

- `departTrain` (`plugins/openspec/hooks/train-loop.mjs:535-629`): the `nothing` end (`:546`), `held`/`kept`/`left` (`:547-553`), the `test` closure with no report folder (`:557-561`), `emptied()` as the one writer and its two calls (`:564-579`), `findCulprit` without `redRun` (`:583-589`), the `base-red` return with no record and `left: []` (`:590-598`), the passed end (`:607-622`).
- `updateTrain` (`:632-659`), `build` over `joinHead` (`:518-526`), `leftOf` (`:530`), `writeTrainRecord` (`:243-263`), `emptyRecordFile` (`:358`).
- Phase 2 helpers: `runSuite` (`:80-87`), `readReport` and D-1's `why` texts (`:109-142`), `keepDetails` (`:153`), `copyTaps` (`:181`), `renderDetails` (`:217`), `readFailureDetails` (`:284`), `findCulprit` (`:313`).
- `parseTrainRecord` (`plugins/openspec/hooks/deliver-check.mjs:1370-1430`) accepts `held` and matches only `Failure of` followed by a backtick; `trainOwnAccepts` has six items with the stated ids and `says` (`:4052-4062`); the refusal is built from them in `trainCheck`; `CITATION_PATHSPEC` and its exclusions (`:39-40`); `trainHeadRow` (`:753`).
- `train-base-red` (`plugins/openspec/hooks/change-loop.mjs:278`, `:600`); no document or agent file under `plugins/`, `docs/`, `.compozy/` quotes the refusal list; the three sentences D-11 and D-12 extend are on `docs/openspec-flow.md`.
- `scripts/test-map.json`: the diff over `d2ca7f80` is the key `scripts/test-suite-failed.mjs` alone; the selections of D-13 for `train-loop.mjs` match.
- `train-head.mjs` takes `--output <file>` only, as D-16 and task 5.8 use it.

Failed:

- D-14 rows "T-1 to T-6" and "T-17, T-19, T-20, T-21" say "done in phase 1" and "done in phase 2" in the Mutation column. `proof/` holds `base-tests.txt`, `gate-phase-1.txt`, `gate-phase-2.txt` and `sibling-shape.md` only, no file there mentions a mutation, and the plan the phases were built from (`b24a68ed`) had no mutation rule (B2).
- D-11 and "The siblings, as landed" do not account for the literal refusal in the main spec (B1).

## 5. Specs review
- `specs/reviews-check/spec.md` holds ADDED only. `openspec/specs/reviews-check/spec.md:564-566`, scenario "The refusal says what the train's own commits may change" of the landed requirement "The train's citation rewrites are judged line by line" (`:517`), states the refusal in full: `... the roadmap files, openspec/trains/2.md and the citations of an ADR numbered at the join`. D-11 and T-28 change that line to `... openspec/trains/2.md, its folder openspec/trains/2/ and the citations ...` (B1).
- The `delivery-train` and `test-suite` deltas: no mandatory finding. The rows of D-4's table and the limits of D-5 have scenarios, and no landed `delivery-train` scenario read for this round contradicts the added requirements.

## 6. Tasks review
- AC-1 to AC-10 each have a task and a test or a run; each phase ends with a gate; no criterion needs a step after the merge.
- Phase gate run on this HEAD: `TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --direct --concurrency=3` exited 0, `suite: 12 files, 864 tests, 864 pass, 0 fail, 164.5s, concurrency 3`; `python3 scripts/check.py` passed. The whole suite was not run.
- The name patterns of tasks 3.3 to 4.6 match the landed test names in the files they name.
- Task 5.5 counts the mutation rows of phases 3 and 4 only (B2).
- `release.md` parses with `parseReleaseNote` (`devkit-openspec: minor`); no task bumps a version or numbers the ADR.

## 7. Omission detection
- D-9 counts the kept raw text of earlier owners against the 40,000 characters on a rewrite, and a rewrite at the bound names no new test. No row of D-14 tests either: T-9e is a departure, T-16 asserts that the text is kept, T-15, T-24 and T-25 do not reach the bound (section 10).
- Validation, error handling, limits, older records, rollback and test strategy are otherwise defined.

## 8. Execution risks (top 5 failures)
1. Cause: the change is archived with the sibling's scenario unchanged. Impact: the main `reviews-check` spec states a refusal the code no longer prints, and the spec review rejects the round or the contradiction lands. Prevention: B1.
2. Cause: the first review reads "one mutation row per new test" and finds none for phases 1 and 2. Impact: a rejected round, then a re-merge and evidence cycle. Prevention: B2.
3. Cause: `writeTrainRecord` does not count the kept `#### ` blocks on a rewrite. Impact: a record over the pull request body's limit after updates, with no red test. Prevention: section 10, first item.
4. Cause: a project's ignore rules cover `*.tap`. Impact: the record names a file that is not committed. Prevention: D-4's `git add -f`.
5. Cause: the base moves again and touches `departTrain` or `trainOwnAccepts`. Impact: phase 3 or 4 edits stale shapes. Prevention: task 5.4 and the risk row of `design.md`. The local `origin/main` is `d2ca7f80` today; nothing was fetched.

## 9. Mandatory fixes before implementation
- [ ] B1. High, mandatory before implementation. `specs/reviews-check/spec.md` (line 4 on, ADDED only), against `openspec/specs/reviews-check/spec.md:517` and `:564-566`. After phase 4 the landed scenario's exact refusal is false (the test that pins it, `delivery-train citations AC-4: the refusal line reads in full`, `plugins/openspec/hooks/delivery-train-after.test.mjs:677`, is changed by T-28), and the archive would leave two contradicting statements. Smallest correction: add a `## MODIFIED Requirements` block with "The train's citation rewrites are judged line by line", copied whole as it stands at `d2ca7f80`, its last scenario's THEN carrying `openspec/trains/2.md, its folder openspec/trains/2/ and the citations of an ADR numbered at the join`; edit in the same revision the sentences that say the delta leaves it untouched (`proposal.md`, Order with the siblings and Capabilities; `design.md`, the "A MODIFIED delta" row of Alternatives, whose reason covers the other requirement only, and "The siblings, as landed").
- [ ] B2. High, mandatory before implementation. `design.md` D-14, rows "T-1 to T-6" and "T-17, T-19, T-20, T-21" ("done in phase 1/2" under Mutation), `proposal.md` Exit criteria ("one mutation row per new test in `proof/mutations.md`") and `tasks.md` 5.5 (phases 3 and 4 only). No `proof/mutations.md` and no record of a mutation run exist, so the claim is not true at this commit (`openspec/config.yaml`, proposal rule on facts) and the exit criterion has no task for ten tests. Smallest correction, one of the two: (a) replace "done in phase 1/2" in the Mutation column with the edit each test is to be proved with, and add a task that proves them into `proof/mutations.md`, counted by 5.5; or (b) say in D-14, in the proposal's exit criterion and in the proof rules of `tasks.md` that the mutation rule covers the new tests of phases 3 and 4 only, and that T-1 to T-6, T-17, T-19, T-20 and T-21 have no mutation row.

## 10. Optional improvements (within scope)
- [ ] Medium, best made in the same revision. `design.md` D-9 and D-14: add one test for the rewrite at the bound (a `depart --update` or a `writeTrainRecord` call whose kept `#### ` blocks already reach 40,000 characters: the kept text is whole, no new test is named, all are counted), with its mutation (the kept text not counted), and count it in the task that holds it.
- [ ] Low. `tasks.md` 3.1: its Check `git log -1 --format=%P` stops showing the merge after any later commit; name the merge, `git log -1 --format=%P c6310389`.

## 11. Explicitly out of scope
- [ ] Failures of parts of the command that write no report, the `rejoin-train` brief, the bisection and the boarding rules.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (train 32).
2. Is the result measurable? Yes, AC-1 to AC-10.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes, apart from the untested rewrite at the size bound (section 10).
5. Are dependencies clear? Yes, the three siblings are merged into the branch.
6. Are contracts defined? Yes; one landed contract (the refusal line in the main spec) is changed without a delta (B1).
7. Can two developers interpret this differently? On B2: one would write mutation rows for phases 1 and 2, another would not.
8. Are any decisions implicit instead of written? Whether the mutation rule reaches the finished phases (B2).
9. Do the tasks fully deliver the intended outcome? The behavior yes; the exit criterion on mutation rows no.
10. What will be discovered too late if implementation starts now? The contradicting spec scenario and the missing mutation rows, both at the first review round or at the archive.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? B1 and B2, then the readiness review again and the owner's approval of the revised plan (task 3.1).
- Main risk if ignored? A rejected review round after phases 3 and 4, or a main spec that contradicts the code after the archive.
