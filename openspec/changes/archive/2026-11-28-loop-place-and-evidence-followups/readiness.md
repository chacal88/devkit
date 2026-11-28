<!-- devkit-stage readiness result=passed attempt=2 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Readiness review: loop-place-and-evidence-followups

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The one blocker of round 1 is fixed. No open blocker remains.

## 2. Scope validation
Classification: correct. Three fixes (filtered-gate empty file, guard reads `patch`, stage-1 answers as files), each with a spec delta and a phase. Non-goals are explicit. `openspec validate loop-place-and-evidence-followups --strict` is valid (run this round).

## 3. Proposal review
Unchanged from round 1 except the stage-1 sentence of `SKILL.md` and `docs/openspec-flow.md` now appears in the "What Changes" and impact lists (`proposal.md` lines 38-45, 83). `release.md` is readable (three packs, title, body, fences closed). No task bumps a version or numbers an ADR.

## 4. Design review
Round 1 re-derived the code claims at `34449c21` (`scripts/test-suite.mjs`, `guard.mjs`, `review-round.mjs`, the stand-in event of a filtered file). The base is unchanged: `origin/main` is still `6f03a57c`, and the plan folder is the only difference from `34449c21`. The new text of D-9 (`design.md` lines 267-278) was checked this round:
- `plugins/core/skills/review-change/SKILL.md:67` reads `It writes no file.` and `docs/openspec-flow.md:445` reads `It writes no file.` at the end of the same stage-1 sentence. Both match D-9.
- `grep -rn "It writes no file\|returns its findings"` over the `.mjs`, `.js` and `.py` files of `scripts` and `plugins` prints nothing, as D-9 says. A wider `writes no file` search over code, tests and docs finds only the cases D-9 names and unrelated ones (`finding-verifier` agent text, the panel README, `changes-under-way.test.mjs:120`). No test pins either edited sentence.

## 5. Specs review
Three deltas with normative text and WHEN/THEN scenarios; every decision-table row of D-4, D-6 and D-7 has a scenario. No finding.

## 6. Tasks review
Ordered by dependency; each phase ends in a `Gate:` task; AC-1 to AC-8 each appear in a task. Task 3.2 (`tasks.md` lines 78-85) now names `SKILL.md` line 67 and `docs/openspec-flow.md` line 445, the replacement wording and a `grep` check that prints nothing afterwards. The gate commands exist on the base. The long ones are the caller's to run.

## 7. Omission detection
Validation, error paths, rollback and compatibility are defined. Tests are mapped by invariant and layer, and the map key for the new script is in task 1.2. No findings.

## 8. Execution risks (top 5 failures)
1. `fast-suite` reshapes `runFile` before this change lands. Task 1.1 (D-12) stops and returns to the planner.
2. A `--plugin-dir` run loads the installed `devkit-core`, so AC-8 would prove the old agents. D-11 step 2 reads the `init` event.
3. A Node release changes the stand-in event. The `testsRan` unit test and the script tests run on CI's Node.
4. The default `patch` strip differs between GNU and BSD, giving a rare over-refusal. Every reading is judged (D-6).
5. A subagent cannot write the scratch folder. D-11 proves it before review.

## 9. Mandatory fixes before implementation
None open.

## 10. Optional improvements (within scope)
- [ ] Task 1.2's check uses the relative reporter path `./scripts/test-suite-ran.mjs`. Say "from the worktree root" in the task.

## 11. Explicitly out of scope
- [ ] `git apply`, `python -c`, `node -e`, `dd` and `ed` in the guard.
- [ ] The CompozyOS loop's inline `stage1` (D-9 leaves it).
- [ ] The Workflow path of review-change.

## 12. Mandatory review questions
1. Objectively defined? Yes.
2. Measurable? Yes: exit codes, summary lines, `failed` entries, the AC-8 record.
3. Error behaviors defined? Yes.
4. Edge cases covered? Yes.
5. Dependencies clear? Yes: the base check at task 1.1 and the last merge at task 4.1.
6. Contracts defined? Yes: `answerDir`, `answerFile`, `stage1Files`, the summary suffix, the guard prefix.
7. Can two developers differ? Not materially.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes.
10. Discovered too late? Whether the host loads the edited agents. D-11 proves it before review.

## 13. Final conclusion
- Can we start? Yes, after the owner approves the plan.
- What must be fixed? Nothing.
- Main risk if ignored? Sibling merges (`fast-suite`) changing `runFile`; task 1.1 covers it.
