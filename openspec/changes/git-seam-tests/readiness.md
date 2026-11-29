<!-- devkit-stage readiness result=passed attempt=4 commit=54a8a8a7a47fd227e1d64c1e418ccc741dac3390 -->
# Readiness review: git-seam-tests

Round 4, a narrow re-review after commit `9e6eab69` (task 3.2, batch 1) added five rows to the D-7 table of `design.md`. No test file was run.

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes, task 3.2 goes on. Two wording fixes below are `Fix during implementation`, to land in the next batch commit that touches D-7.

## 2. Scope validation
Classification: correct. The five rows move 11 tests onto real git. They add no behaviour to the spec delta and no task. Task 3.2 (`tasks.md:140-141`) already says a test that needs real git and is not in the table "is added to D-7's table in the same commit", so adding rows is a planned step.

## 3. Proposal review
AC-7 (`proposal.md:70`) says: "the tests of what reads or changes a repository for real (the guard's git readings, the collectors' contract, the train's and release's merges, worktree creation) use real git with or without the switch; the plan lists them by file and test." The parenthesis gives examples of tests that read or change a repository for real. It does not close the set. `R-runner` (`design.md:416`) and `R-external`, both approved in round 3, already sit outside the parenthesis and rest on the general clause. `R-checkout` is the same case. No proposal edit is needed. See finding F-1.

## 4. Design review
Claims re-derived against live code:
- `deliver-check-cli.test.mjs:637`: `AC-6 instructions-follow` starts with `realGit(t)` and runs `git(repoRoot, 'ls-files')` on the suite's own checkout. The claim holds.
- `change-loop-compozy.test.mjs:289-293`: `repoFiles()` runs `git(REPO_ROOT, 'ls-files', '--cached', '--others', '--exclude-standard', '-z')`, and `change-loop retire: /conduct ...` starts with `realGit(t)`. The claim holds with one imprecision, F-2.
- `scripts/git-fake.mjs:3536` exports `realGit`, and the refusal message at `:237` names `realGit(t)` as the way out. The marks are the sanctioned mechanism.
- `release-note.test.mjs` exists. The `R-release` row names the file and three tests that run `release-merge.mjs` on a both-sides merge. That matches the rule's reason, "the release's merges".
- `openspec validate git-seam-tests --type change --strict --no-interactive`: valid.

Rule by rule:
- `R-checkout`, fit. The fake holds only the repositories a test builds, and the suite's own checkout is not one of them. A test about what the checkout tracks (a documentation claim over every tracked file) is a read of a real repository, which is the general clause of AC-7 and of the spec requirement. Converting it would force the fake to hold a copy of the checkout. That is a different test and breaks "assertions unchanged". Real git is the honest layer.
- `R-collectors` for F-2 (no `git` on `PATH`): fits "the collectors' contract". The fake cannot model a missing binary.
- `R-release` for the three `release-note` tests: fits.
- `R-external` for the shallow clones (`flow-check` F-3 and H-3, `deliver-check-cli` `--ci preflight`): the rule text at `design.md:425` defines `R-external` as tests that build `simGitHub()` or use `gitShim()`. A shallow `git clone` is neither. See F-1.

The measure of AC-3 is unaffected. `design.md:630-631` and `tasks.md:181-182` require every real call to sit beside a D-7 rule, so adding rows keeps the count honest. The cost is that the real-call floor rises by these 11 tests (all small; none is a merge or a remote test that the table did not already count). AC-8 targets derive from `proof/classification.txt` once it is measured, so no number in the plan is stale.

## 5. Specs review
The requirement "The real layer stays on real git" (`specs/test-suite/spec.md:50-51`) lists "the guard's git readings, the collectors' contract, the train's and the release's merges, worktree creation and a change's open and push" after "The tests of what reads or changes a repository for real". Read as examples, `R-checkout` fits. Read as a closed list, so do none of `R-runner`, `R-external` or `R-checkout`, and round 3 approved the first two. The scenario (`spec.md:53-55`) tests only the release-merge case. Both readings leave the implementation unchanged, so this is not a blocker. See F-1 for the one-line widening that removes the doubt.

## 6. Tasks review
Task 3.2 allows the rows (`tasks.md:140-141`). Task 3.x's closing check (`tasks.md:181-182`, `tests with real calls and no D-7 rule: 0`) turns any unlisted real call into a failure. The two together make the new rule label safe: nothing outside D-7 can stay real unnoticed.

## 7. Omission detection
No findings. The rows add no validation, error, rollback or compatibility behaviour.

## 8. Execution risks (top 5 failures)
1. Cause: rule labels grow batch by batch (`R-checkout` is the first new label). Impact: the table drifts from the spec's wording. Prevention: F-1, and each later new label states in its row why the fake cannot take the test, as these rows do.
2. Cause: the `R-checkout` tests read the live checkout, so an untracked scratch file in a worktree changes the second test's input (`--others`). Impact: a flaky failure that the fake never causes. Prevention: F-2 states which of the two reads includes untracked files.
3. Cause: each real test adds real git spawns to a suite that targets a time. Impact: the AC-8 target moves slightly. Prevention: AC-1's classification counts them.
4. Cause: rows are described by test name only. Impact: a renamed test leaves a stale row. Prevention: AC-9 keeps names unchanged.
5. Cause: batches 2 and later may find more tests the fake cannot take. Impact: more labels. Prevention: the rule in `tasks.md:140-141` plus F-1.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] F-1, Low, `Fix during implementation`: `design.md:425` (the `R-external` rule text) and `specs/test-suite/spec.md:51`. Say that `R-external` also covers a test that needs a program the fake does not make (a shallow `git clone`), and add "a read of the suite's own checkout" to the parenthesis, or say "among them". Smallest correction: one clause in each place, in the next batch commit that already edits D-7.
- [ ] F-2, Low, `Fix during implementation`: the `R-checkout` row at `design.md:424` says "tracked list" and "`git ls-files` of the repository", but `change-loop-compozy.test.mjs:289` also lists untracked, non-ignored files (`--others --exclude-standard`). Smallest correction: change the row to "the checkout's file list (`git ls-files`, with untracked files in one test)".

## 11. Explicitly out of scope
- [ ] Rewriting the two `R-checkout` tests to read the file system instead of git. It changes the assertions, which AC-9 and the batch rule forbid.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes, unchanged from round 3.
2. Is the result measurable? Yes. The `tests with real calls and no D-7 rule: 0` check covers the new rows.
3. Are error behaviors defined? Yes. The fake refuses an unknown form and names `realGit(t)`.
4. Are edge cases covered? Yes. A missing `git`, a shallow clone and a both-sides merge are now named as real-layer cases.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes, and the D-7 table lists each test by file and name.
7. Can two developers interpret this differently? Only on whether the spec's parenthesis is closed. F-1 removes it.
8. Are any decisions implicit instead of written? No. The new label states its reason and that it was added by task 3.2.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Further labels in batches 2 and later. The rule for adding them is already in task 3.2.

## 13. Final conclusion
- Can we start? Yes. Task 3.2 continues with the five rows in place.
- What must be fixed? Nothing before implementation. F-1 and F-2 are wording fixes for the next D-7 edit.
- Main risk if ignored? A reader who takes the spec's parenthesis as a closed list will judge `R-runner`, `R-external` and `R-checkout` as out of AC-7 at review.
