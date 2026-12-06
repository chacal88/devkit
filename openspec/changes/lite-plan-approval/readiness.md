<!-- devkit-stage readiness result=passed attempt=3 commit=62ab598f50200c9079a0ea1b2cc4d1e58db3ee7a -->
# Readiness review: lite-plan-approval

Round 3. HEAD `62ab598f` (merge of `origin/main` at `d6be9451`, train 54, the local ref; not fetched). The plan files are uncommitted. The caller asked for no particular verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The edits since round 2 add no scope: the base sentence, one fixture edit in task 1.4, the grep note of task 2.5 and one scenario.

## 3. Proposal review
`proposal.md:6-10` is true: `origin/main` and the merge base are both `d6be9451`; train 54 changes only the Number lines of ADRs 0036, 0037, 0038, 0044 and 0045 and OpenSpec records (`openspec/changes/adr-stale-number-lines/`, `openspec/trains/54.md`). Round 2's item on the base sentence is closed. AC-1 to AC-9 each have a task and a way to be verified.

## 4. Design review
`git diff 7339c939 HEAD` touches no hook, script, schema or page this plan edits. Re-checked at `62ab598f`:
- `violationFor` returns `null` for a flow with no readiness (`guard.mjs:788`);
- `recordApproval` refuses with no readiness hash (`change-loop.mjs:3274-3278`);
- `approvalState(dir, { release })` reads the readiness hash (`deliver-check.mjs:3005-3012`);
- the schema fallback of `planArtifactsOf` leaves out only `requirements` and `readiness` (`conduct-check.mjs:178`);
- `checkScratch` removes release 2 through `installRelease1` and deletes only the `"2"` digests (`version-pin.test.mjs:41-46`, `:945-955`), so the added `"3"` deletion of task 1.4 and of the Tests table row is the needed correction. Closed.

## 5. Specs review
`openspec validate lite-plan-approval --type change --strict` passes (0 errors). The new scenario "The conductor's planning row" (`specs/change-stages/spec.md:174-176`) matches D-6 and T6. Round 2's item is closed. No findings.

## 6. Tasks review
- The grep of task 2.5, run on the base, finds five lines: `plugins/openspec/README.md:19` (task 2.2), `plugins/openspec/schemas/devkit-lite/schema.yaml:3` (task 1.3), `change-loop-declared-ends.test.mjs:820` (task 2.5) and `:833` (task 2.1, T83), and `docs/openspec-flow.md:89` (task 2.1; line 91 is rewritten by the same task). Every hit has a task. Round 2's item is closed.
- On the base: `node scripts/test-suite.mjs --own-files --direct` selects no test file (3 own files, none maps to a test); `python3 scripts/check.py`, `gen-catalog.py --check`, `gen-agents.mjs --check`, `claude plugin validate .` and `openspec schema validate devkit-lite` pass. No test file was run.
- `release.md` has one pack (`devkit-openspec: minor`); no task bumps a version or numbers an ADR.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling edits the same functions. Impact: merge conflicts or a joined condition without a test. Prevention: D-12's narrow edits and the `CLAUDE.md` rule on joined conditions.
2. Cause: the rule reaches a flow of another script. Impact: the `flowV2()` tests go red. Prevention: D-0 keys every reader on `devkit-lite`; the phase 1 gate keeps those tests unedited.
3. Cause: the `ship-change` row loses a pinned phrase or order. Impact: red tests in phase 2. Prevention: the list in D-10 and the check of task 2.2.
4. Cause: T11 writes a refused phrase literally. Impact: the grep of task 2.5 prints the test file. Prevention: task 2.5 says to build the phrases from parts or from patterns that do not hold them.
5. Cause: a plan file is edited after the approval and the first tick. Impact: this change's own readiness and approval go stale. Prevention: settle any plan edit or base merge before the owner approves.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] A readiness stage on the short script; editing `CLAUDE.md`; moving open flow 1/2 changes; `deliver-check --ci`; the CompozyOS kit files.
- [ ] The owner's acceptance of `ADR [lite-plan-approval]` and the D-13 `readerRelease` question flagged for the plan approval.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, AC-1 to AC-9.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes: older and unpinned flows, an unreadable pin, another script's flow of the same shape, edits before and after the start, the release note.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the two helpers, the reader's `byPlan` mode, the record's lines, the guard's reason, the new message key.
7. Can two developers interpret this differently? Not in behaviour.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable; the standing risk is a sibling merge into the same functions.
