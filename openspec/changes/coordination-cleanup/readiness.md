<!-- devkit-stage readiness result=passed attempt=4 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The removal, the move of the delivery row, the kit, the panel and the documents match `requirements.md`; non-goals are explicit.

Stage: ready for implementation. Package: `proposal.md`, `design.md` and `tasks.md` (attempt 4), `decisions.md`, `release.md`, `requirements.md`, `docs/adr/coordination-cleanup.md`, six spec deltas.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

This is a fourth round. `design.md`, "Authorized fourth readiness round", records an owner authorization relayed by the coordinating session; this review relies on no part of it for the verdict, which follows the same gate as any round.

## 3. Proposal review
No findings.

## 4. Design review
Claims checked against the code at `e6493c37`.

The blocker and both optional items of attempt 3 are fixed:
- D-4 builds each harness row as `conduct-check.mjs:639-640` does (`schema`, `deliver`), imports the shared `roundRepo` under another name so the copied helpers call the wrapper, and has the new test files import it from `delivery-row-fixtures.mjs`; task 1.5 checks it.
- D-13 G-13 states the `FileNotFoundError` failure.
- D-11 and tasks 4.1 and 4.3 rewrite both header lines of `lines.ts`.

Trials in scratch copies, built from the design's text:
- The move in its phase 2 state (`delivery-row.mjs` of D-1 and D-3, the D-4 harness, the moved tests and local helpers with the three splits, `conduct-check.mjs` and the old `state()` gone): the two new test files pass, 30 of 30 and 15 of 15 (the first file's script copy held one moved test twice, so 44 distinct tests), with unchanged assertions.
- Every file-local helper D-4 lists is used only by moved tests or moved helpers, so the trimmed conduct files lose nothing they still call.
- D-5's `ROW_SCRIPT`: the test that reads `conductRow` (`delivery-train-after.test.mjs`, `delivery-train AC-12: the real run`) passes with it.
- D-7's map and pins: `test-suite.test.mjs` passes, 118 of 118.
- D-11: the panel pack with the old pane removed passes `plugin test`, 348 pass, 0 fail (run at attempt 3).
- D-14 R-1: the three cases exit 0 with the stated values (run at attempt 3; D-14 unchanged since).
- D-6: with the old harness made to throw, only the six tests D-6 lists in `roadmap-named.test.mjs` and `version-pin.test.mjs` reach it, over 40 test files (run at attempt 3).

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`; no Status line changes. Release note: `release.md` reads.

## 5. Specs review
No findings. Scenarios of the replaced requirements are kept except the ones the deltas say they drop; no behaviour is added.

## 6. Tasks review
Every AC has a task and a stated proof; each phase has a gate; no task bumps a version or numbers an ADR.

Gate parts run on this tree (plan files only, no product edit): `python3 scripts/check.py` exit 0; `gen-catalog.py --check` exit 0; `gen-agents.mjs --check` up to date; `node scripts/test-suite.mjs --own-files --direct` selected no test file; panel `plugin test` 417 pass, 0 fail; `claude plugin validate .` passed with warnings. No whole suite and no full `--own-files` run.

## 7. Omission detection
No findings. Rollback, migration and compatibility are written.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling merges a new importer of `conduct-check.mjs` or a new reader of the old `state()` before the delivery. Impact: a module or suite fails to load. Prevention: written (Risks table: the AC-2 search runs again after the merge of `main`; `conductState` is in S-1).
2. Cause: a `test-suite.test.mjs` pin line is missed. Impact: the phase 2 gate fails. Prevention: written (D-7: grep every hit; task 2.3's check).
3. Cause: a sibling adds a test file under the suite's folders. Impact: map pins and counts differ from D-7. Prevention: `--own-files` refuses a map that misses a file; the plan files are edited with the merge.
4. Cause: a document edit moves a phrase a reader slices at. Impact: phase 5 gate fails. Prevention: written (D-12 names the phrases; tasks 5.1 and 5.2 run the readers alone).
5. Cause: the `claude -p` login is expired at R-2. Impact: AC-1's real run waits. Prevention: written (one probe first).

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low — `tasks.md` 1.6 check: it says the diff of the retargeted files shows "import lines, the named test names, the helper and the G-9 lines only"; D-5 also changes the `read('conduct-check.mjs')` line (`change-loop-next.test.mjs:560`), which the task names by line number. Read that line as expected in the diff.

## 11. Explicitly out of scope
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).
- [ ] Trimming `deliver-check.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Yes; guard negatives are listed in D-13.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in a way that changes behaviour or scope.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; a sibling merged before the delivery is the open exposure, and the plan re-searches for it.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? Not applicable; the remaining item is a wording note on one check.
