<!-- devkit-stage readiness result=passed attempt=3 commit=fc7c9f58626bc456aeb49cbf74a6f92d16378204 -->
# Readiness review: change-state-time

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The plan was judged afresh at `fc7c9f58` (phase 1 implemented and committed, base merged). `openspec validate change-state-time --type change --strict --no-interactive` prints valid. No test suite was run (the caller said not to).

## 2. Scope validation
Classification: correct. The problem (a card and a Now box that cannot say how long a change has been in its state) and the non-goals (no first-time keeping, no claim time, no time in the roadmap Now box, band or stage detail) are explicit. The spec deltas add nothing the proposal does not justify.

## 3. Proposal review
No findings. Capabilities (`change-state` added, `devkit-panel` modified plus added) and `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`, title and body) are present. No task bumps a version or numbers an ADR.

## 4. Design review
The attempt-2 code claims (`changeState`, `runFactsOf`, the three `declared` writers, `sessionDecide`, the panel `Row` and `rowsText` shapes) were approved at `2173cc0f`. Since then the only plan changes are the phase-1 ticks in `tasks.md` and one new row in `design.md`'s "Existing tests that pin what changes" table (`git diff 2173cc0f HEAD -- openspec/changes/change-state-time`). Phase 1 is committed, so its claims now stand as code.

The new row (`design.md:232`) was checked against the diff of `743a486e` in `plugins/openspec/hooks/test-suite.test.mjs`:
- `KEPT_HUB_READERS['plugins/openspec/hooks/change-loop.mjs']` gained `change-state-since` (diff line 1202 area). The test that reads it is `test-map-hub-links AC-3 the map links .../change-loop.mjs to exactly its kept readers` (`test-suite.test.mjs:1434-1438`), a template-literal title the row abbreviates as "AC-3 ... kept readers". Only the `change-loop.mjs` list changed, as the row says; `roadmap-loop.mjs` has no kept-readers list.
- `DIRECT_ENTRIES` gained `change-state-since` under `change-loop.mjs` and under `roadmap-loop.mjs` (diff line 2160 and 2178 area). The test is `fast-suite AC-8 the repository's map gives each hook script its direct entry` (`test-suite.test.mjs:2373`), which the row abbreviates as "fast-suite AC-8 ... direct entry".
- The row's three edits match the three hunks, and the new test file is listed in `scripts/test-map.json` under both scripts in the same commit, as the CLAUDE.md rule asks.

R-2 (a pinned test outside the table) is what this row was found by, and it is now closed for this test. A row naming the abbreviated titles is enough to locate both tests by `grep`.

## 5. Specs review
Both deltas use `SHALL`, and every requirement has WHEN/THEN scenarios. Every row of D-1's and D-7's tables has an outcome in a scenario. Only the unreadable `since` has no scenario of its own (it is in the requirement text and in task 2.2's tests): Low, fix during implementation.

## 6. Tasks review
Ordered by dependency (loop, then panel, then merge and proof), with checkboxes and a `Check:` each. Phase 1 tasks 1.1 to 1.7 are ticked and committed. Gate commands follow CLAUDE.md (`--own-files --direct` at phase gates, `--own-files` at the evidence gate, each its own `pass` row). `scripts/test-map.json` is edited with the new test file. No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR. Phase 2 and 3 tasks are unchanged since approval.

## 7. Omission detection
Validation, error handling, compatibility (old run files read `null`, an older panel ignores the field), rollback and migration are covered in design.md. Retries, permissions and observability do not apply. Idempotency of a repeated hold record is R-1, accepted. No finding.

## 8. Execution risks (top 5 failures)
1. Cause: sibling changes and train 66 land first on `roadmap-loop.mjs`, `change-loop.mjs` and the panel card. Impact: merge conflict or a joined condition. Prevention: task 3.1 and the coordinator ordering in the Workflow follow-up.
2. Cause: another pinned test outside the table fails at the evidence gate (one was found in phase 1). Impact: a red gate late. Prevention: the table is now longer by that row; task 1.4 ran the conductor file alone, and the `--own-files` gate runs the mapped files.
3. Cause: `since` counts from the last hold write, so a held change reads "agora" after each tick (R-1). Impact: a misleading short time on a held card. Prevention: accepted in the spec wording; the retro line is queued.
4. Cause: the panel gate needs the desktop app's bundled binary. Impact: a gate that cannot run on another machine. Prevention: the run rule names it.
5. Cause: a writer of `declared` added by a sibling after this plan. Impact: a record with no `at`, so no time. Prevention: `since` reads `null` and draws nothing; the merge in 3.1 re-greps the writers.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Add a scenario to the `devkit-panel` delta for an unreadable `since`.
- [ ] Task 1.2 is long; splitting the D-1 rows from the `sinceOf` cases would map better to issues.

## 11. Explicitly out of scope
- [ ] Keeping the first `at` of a state a tick records again (R-1, a retro line).
- [ ] A time from a claim, file times, git or GitHub; a time in the roadmap Now box, band or stage detail.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: ACs 1 to 7 have tests, the real-run proof (3.2) and the gates.
3. Are error behaviors defined? Yes: an absent, null, numeric or unreadable time gives `null` or no label; a negative elapsed gives `agora`.
4. Are edge cases covered? Yes, including the D-8 drawing guards.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: the entry's key order, `PanelsState.since`, the `PanelText.since` group, `sinceLabel`'s signature, the row fields.
7. Can two developers interpret this differently? No material point left.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Probably nothing beyond the sibling merge in 3.1.

## 13. Final conclusion
- Can we start? Yes (phase 2).
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Sibling merge conflicts on the shared loop and panel files.
