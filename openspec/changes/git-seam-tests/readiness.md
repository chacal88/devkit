<!-- devkit-stage readiness result=passed attempt=5 commit=1dc3c97ea4f99ffb00ed567b18a66a32520393ba -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 5 re-reads the plan after `1dc3c97e` (design.md D-5 and D-7, proposal.md, spec.md, tasks.md). Round 4's approval holds. `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid. Task 3.3's batch 2 is already committed, so the checks below are against code that exists.

## 2. Scope validation
Classification: correct. The commit only records what task 3.3 found (new real-layer rules, the fake's added forms). It adds no behaviour beyond the proposal.

## 3. Proposal review
`proposal.md:70` (AC-7) lists the real layer as examples ("the guard's git readings, the collectors' contract, the train's and release's merges, worktree creation") and ends "the plan lists them by file and test". The list does not close the set. This matches the change's own earlier rules R-runner, R-external and R-checkout. No finding.

## 4. Design review
Claims re-derived against live code:
- D-7 marks. Each test named by the new rules exists and starts with `realGit(...)`: `conduct-check-rows.test.mjs:419` (R-rebase), `change-loop-release-note.test.mjs:198` and `:213` (R-gitdir), `deliver-check-items.test.mjs:323` and `deliver-check-own-files.test.mjs:149` (R-merge-shape), `deliver-check-cli.test.mjs:635` and `change-loop-compozy.test.mjs:292` (R-checkout).
- The `delivery-train-after` count "32 of 41" matches the file: 41 `test(` and 32 `realGit(` calls.
- D-5's refusals match `scripts/git-fake.mjs`. `rebase` is `cmdRebase` (line 3477 on). It refuses a detached HEAD, a rebase over a merge or empty commit, and `--autostash` on a dirty tree. It keeps no rebase in progress, which is why R-rebase is real. The unrelated-histories refusal answers `fatal` at lines 3283 and 3556. `tag` and `stash` have no handler and so are refused. This agrees with R-gitdir test 5, which uses `git tag`, and with the D-5 list that names `stash`, `bisect`, `tag` and `clean` as refusals.
- The fit of the new rules to the spec is judged in section 5.

## 5. Specs review
Requirement "The real layer stays on real git" (`specs/test-suite/spec.md`): "among them" makes the list illustrative, and its closing clause is "a git state or form the fake does not hold". Rule by rule:
- R-rebase: a rebase in progress is a git state the fake does not hold. Fits.
- R-gitdir: a lock file and `FETCH_HEAD` on disk, and `git tag`. This is a git form and a state the fake does not hold. Fits.
- R-merge-shape: a modify/delete conflict, `--orphan` and `--allow-unrelated-histories`. These are forms the fake refuses. Fits.
- R-checkout: "a read of the suite's own checkout" is named in the spec. Fits.
- R-train, R-worktree and R-external: named in the spec ("the train's and the release's merges, worktree creation and a change's open and push", "a repository another program reads").

AC-7 holds. Every new row is by file and test, and each is a test marked `realGit` that stays real with or without the switch. The scenario "A release merge test without the switch" still covers the mechanism. Per D-7's closing rule, a test goes in the table only with its rule and in the commit that marks it. The tests above are marked in the batch 2 commits.

## 6. Tasks review
`tasks.md` changed by 4 lines in the same commit. They are consistent with D-7, and no task numbers a version or ADR. No finding.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a later batch finds another test that needs real git. Impact: the D-7 table and `proof/fake-count.txt` drift. Prevention: D-7's rule (the commit that marks the test adds the row), and D-12's comparison.
2. Cause: the fake's form table is wider than its tests. Impact: a form answers wrongly. Prevention: D-11 (one test per form).
3. Cause: the counts in D-7 go stale after a merge of main. Impact: a reviewer reads a wrong claim. Prevention: recount at the last merge (project rule).
4. Cause: the suite's time targets are measured with a train running. Prevention: measure on an idle machine after the last merge.
5. Cause: the fake and real git differ on the git version (the `refs/remotes/<remote>/HEAD` write notes "2.48 and later"). Prevention: the real-git leg of every converted file (`DEVKIT_SUITE_GIT=real`).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have: `design.md` D-7 counts ("32 of 41", "24 of 24") are statements about the sampled commit `51ae6d1a`. Recompute them once after the last merge of main, as the project rule asks. I checked only the `delivery-train-after` count (41 tests, 32 `realGit` calls).

## 11. Explicitly out of scope
- [ ] I did not run any test or the suite (shared machine, train running). Evidence rows are the gate's job.

## 12. Mandatory review questions
1. Objectively defined? Yes.
2. Measurable? Yes (D-7 by file and test, `proof/fake-count.txt`).
3. Error behaviors? Yes: the fake's refusal text, status 129, and the per-test hook.
4. Edge cases? Yes: unrelated histories, binary merges, a folder with no `.git`.
5. Dependencies? Clear.
6. Contracts? The fake's form table in D-5.
7. Two developers differ? Unlikely: a new real rule enters only by D-7's rule.
8. Implicit decisions? None found.
9. Tasks deliver the outcome? Yes.
10. Found too late? A form that the fake and real git answer differently, which the real-git leg catches.

## 13. Final conclusion
- Can we start (continue)? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Stale counts in D-7 after the next merge of main.
