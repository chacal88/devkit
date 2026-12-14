<!-- devkit-stage readiness result=passed attempt=9 commit=37eb73a87d61acffe78b3c725eabea01ea232d05 -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Round 9, checked at `37eb73a8`, with `origin/main` `0390a133` (local ref, not fetched; already merged by `4cc8e4c1`). Tasks 1.1 to 2.10 are ticked. Run again here: `openspec validate suite-lock-in-runner --type change --strict` (valid), `python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0). No test file and no `scripts/test-suite.mjs` was run, as the caller required, so no gate was run at the base and `proof/` was read, not reproduced. That is why confidence is medium.

Since round 8 (`e508bf72`) one commit, `37eb73a8`, changes the plan by one sentence: `specs/test-suite/spec.md:61`, the requirement "A runner does not wait for its own caller", now opens "Save for a whole run under only gates". It also commits round 8's report. `git diff --stat e508bf72 HEAD` names no other file, so the code checks of round 8 are carried over.

The new opening is right. It matches `test-slots.mjs#callerPlan` (lines 109-115): a suite slot of an ancestor gives "run under it" for both kinds, a gate slot of an ancestor does so for a gate run only, and a whole run under gates alone drops them and takes its own. "Only gates" keeps a whole run under an ancestor's suite and gate inside the requirement, as the scenario "Under an ancestor's suite and an ancestor's gate" needs. It closes round 8's optional item on this requirement.

The two texts round 8 judged (`e508bf72`) stand: the count 38 in tasks 1.4 and 2.8, and "starts another selective run" (`specs/test-suite/spec.md:84`).

## 2. Scope validation
Classification: correct. The edit adds no behaviour. AC-1 to AC-8 keep their tasks and ways to be verified.

## 3. Proposal review
No findings. `proposal.md` is unchanged since the approval commit `55aa5dd6`.

## 4. Design review
No findings. `design.md` is unchanged since `55aa5dd6`. Claims re-derived at HEAD:
- D-1 and D-2: `test-slots.mjs:25` (`suiteWaiting` in the empty ledger), `:120-162` (the order of causes and W-5), `:166-178` (release).
- D-3 and D-4: `test-slots.mjs:98-115` (`ancestorPids`, `callerPlan`), `:123-126` (the callers' gates dropped).
- D-6: `scripts/test-suite.mjs#machineSlot` and `#main` (skip with no `deliver-check.mjs`, train owner, exit 1 on a ledger error, warning on give-back, exit 129).
- D-8: `roadmap-loop.mjs#testRunCmd` (`callerPlan`, release only of an asked slot, SIGHUP).
- After the merge of `main`: `train-loop.mjs#runSuite` still has its three calls with a report folder (723, 765, 837); `train-head.mjs:30` `KEPT_LINE`; `run-file.mjs:52` `DEFAULT_GATES` 2; the only ledger readers outside the module are `roadmap-loop.mjs`, `run-file.mjs` and the runner.
- D-10: the map's entry for `test-slots.mjs` holds 5 files. The branch changes exactly the eleven files of the implementation plan, plus the ADR and the change folder.

## 5. Specs review
No findings. The requirement and the one on a whole run under its callers' gates (line 91) now agree, as does the `roadmap-conductor` delta.

## 6. Tasks review
- G-1 to G-4 and G-6 give the named counts at HEAD. Every hit of the G-5 grep falls under a verdict task 2.8 names; `proof/greps.txt` is task 2.8's to write.
- Task 2.2's counts hold (11 new tests, 166 `^test(`), as do the `depart-failures` diff (exit 0) and the absent T-25 lines.
- One Low finding (section 10): a count in ticked task 1.1 is out of date since the merge.
- Tasks 2.11 to 2.13 name their command, their proof file and their evidence row.

## 7. Omission detection
- Ordering rules and their combined real runs, all in `proof/real-run.txt`: the order of wait lines (R-9 a and b), the train before a waiting whole suite (R-8), no file over the wait (R-10), an ancestor's suite over an ancestor's gate (R-11). R-11's last line is a driver `KeyError` (the installed 0.72.3 writes no `suiteWaiting`), explained in the proof's header; the lines above it show the pass condition.
- "A slot that cannot be given back keeps the exit code" is error handling, held by S-11, and is not counted as an ordering rule.
- Errors, signals, stale entries, older packs, rollback: no findings.
- `release.md` reads (`devkit-openspec: minor`, a title and a body); its digest matches the one in `approval.md`. No task bumps a version or numbers an ADR.

## 8. Execution risks (top 5 failures)
1. Cause: a test starts a runner with no state folder of its own. Impact: it takes or waits on the user's real ledger. Prevention: D-9 and G-5.
2. Cause: an installed pack older than this change writes the ledger. Impact: a waiting whole suite's entry is erased until the next round rewrites it. Accepted in the ADR; stated in `release.md`.
3. Cause: a third selective run on a busy machine. Impact: it waits. Accepted in the ADR.
4. Cause: the merge of task 2.11 changes a file task 2.2 compares with `origin/main`, a G-5 hit or a G-6 count. Impact: a plan edit and a new approval. Prevention: task 2.11 runs 2.7 and 2.8 again.
5. Cause: a ledger that cannot be used. Impact: the run exits 1 before any test file, with one line on stderr. Intended (ADR decision 4; S-11).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have. `tasks.md:63` (task 1.1) says `grep -c "^test("` in `roadmap-loop-conductor.test.mjs` gives 177; it gives 145 (177 before the merge `4cc8e4c1`, which moved tests out; `origin/main` has 144). The author keeps it as the historical check of a ticked task. No open task runs it again, so nothing depends on it.

## 11. Explicitly out of scope
- [ ] A lock across machines, the hand-kept `whole-suite.lock`, the CompozyOS loops.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No difference in observable behaviour found.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found beyond the risks of section 8.

## 13. Final conclusion
- Can we start? Yes; the open tasks (2.8, 2.11 to 2.13) can continue once the owner renews the approval.
- What must be fixed? Nothing that blocks. `approval.md` records the plan digest of `55aa5dd6`; since then `e508bf72` and `37eb73a8` edited `specs/test-suite/spec.md`, and `e508bf72` edited `tasks.md` beyond ticks, so the owner's plan approval has to be renewed.
- Main risk if ignored? Work continues on a plan the owner has not approved in its current text.
