<!-- devkit-stage readiness result=passed attempt=10 commit=47710e8eaff44fa713bfe2d9c0fdf9617ca8b64c -->
# Readiness review: git-seam-tests

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes, for phase 4's remaining tasks (4.7 to 4.10)

Round 10 judges the plan as changed since round 9 (`2de5201c`): commit `ced96da9` (task 4.6's record, `proof/fake-count.txt`) and commit `47710e8e` (M-1, M-2, L-1 applied to `specs/test-suite/spec.md`, `proposal.md` AC-7, `design.md` D-9 and D-12, `tasks.md` task 4.7). `openspec validate git-seam-tests --type change --strict --no-interactive` reports the change valid, so the restructured requirement is within strict validation's limits. I ran no test file and no suite.

Blockers: none.

## 2. Scope validation
Classification: correct. The three round-9 fixes add wording only; no task, test or target is added.

## 3. Proposal review
AC-7 now reads "(... worktree creation, git used as a diff tool that reads no repository, and a test of the fake or the seam that compares against real git)". See section 4 for whether this changes the criterion.

## 4. Design review
Question asked: does the AC-7 edit change what the criterion requires, or only name classes the plan already held?

Finding: it only names classes the plan already held, with one qualification.
- Git as a diff tool: `design.md` D-2 and D-7 already hold it (design.md:84 and :219, `install-kit.mjs` line 114, `git diff --no-index`, "reads no repository, so no fake form answers it and none is wanted"; the D-7 row at :530). The class is determined by the code, not chosen: the call is outside any fake. Naming it adds no obligation.
- The fake or the seam against real git (R-differential): the design before task 4.6 named no rule for it (the D-7 text at :538 says so). It is a class task 4.6 added to D-7, so it is new to the design since the approval, but not new to the criterion's meaning. A test whose purpose is comparing the fake with real git cannot run on the fake, so "uses real git with or without the switch" is what the test already is. The edit does not move any converted test back to real; D-7 names the tests (7 in `git-fake.test.mjs`, 5 in `git-seam.test.mjs`) and the AC's outcome (the real layer uses real git, listed by file and test) is unchanged.
- The spec requirement's lead list was already open ("among them", "a git state or form the fake does not hold"); the restructure keeps every earlier class and adds the two. Verified in the diff: no class was dropped.
Qualification: because the edit widens the enumerated wording of AC-7 and of a spec requirement, the plan hash in `approval.md` (`a7b97e14f03f`) no longer matches, and the owner's approval is renewed for this plan, as round 9 already said. This is a form-only renewal; no target, criterion outcome or scope changes.

Other claims re-derived against `proof/fake-count.txt`: it ends `tests with real calls and no D-7 rule: 0`; its head line names the source and the date (task 4.6). The D-12 sentence on `gh` (the count includes the installed `gh`'s `git remote -v`, lower without it, never higher, the pass condition is the one-directional "no test without a rule" check) matches D-7's first R-external row and the round-9 verification of `merge-setup.mjs:37`. I did not re-run the count; the caller owns long runs.

## 5. Spec review
No finding. The requirement "The real layer stays on real git" keeps its scenarios; the new classes are outcomes of the same "SHALL use real git" rule and are covered by the existing scenario of the real layer under the switch and without it. Its text is one long sentence; it reads, and validation passes.

## 6. Task review
No finding. Task 4.7 now states that D-9's converted share is an estimate from the pre-4.6 sample and that its measured figures replace it (L-1 fixed). `release.md` exists; no task bumps a version or numbers an ADR. Gate commands were not re-run.

## 7. Omissions
No findings. M-1 (class names), M-2 (gh machine dependence) and L-1 (D-9 estimate) of round 9 are closed in the files above.

## 8. Execution-readiness test
Doubts for the next phase: 0 major. A developer on 4.7 to 4.10 knows the measurements, the targets, and that the count is not a pass condition by itself.

## 9. Findings
None open. Round 9's M-1, M-2 and L-1 are fixed.

## 10. Simulation and likely failures
1. A machine without `gh` records a lower real-call count; D-12 and the head of the proof file now say so, and the check is one-directional.
2. D-9's 15% gain measures lower; 4.7 reports it as measured against the stated estimate.
3. A merge of main adds a test with real calls and no D-7 rule; 4.6's check, rerun after the last merge, catches it.
4. The owner's approval hash is stale until renewed; the delivery's approval check fails if the renewal is skipped.
5. A future test of the fake is added without the R-differential row; the same one-directional check catches it.

## 11. False-completeness check
D-7's "34 tests in 11 files" and the 11 and 8 of D-8 are counts I did not re-derive; the rules name the tests, and the 4.6 run is the check.

## 12. Mandatory questions
1. Problem defined: yes. 2. Result measurable: yes (4.6, 4.7). 3. Error behaviour: yes. 4. Edge cases: yes, including no `gh`. 5. Dependencies: clear. 6. Contracts: yes. 7. Two readings: no; the classes are named by test. 8. Implicit decisions: none left. 9. Tasks deliver the outcome: yes. 10. Found too late: the measured size of the gain (4.7 reports it).
