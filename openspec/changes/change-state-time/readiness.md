<!-- devkit-stage readiness result=passed attempt=2 commit=2173cc0fef19d2cafbfc720aa7ddc20b197b5f44 -->
# Readiness review: change-state-time

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The plan was judged afresh at `2173cc0f`, not on the round-1 fix alone. `openspec validate change-state-time --type change --strict` prints valid. No test suite was run (the caller said not to).

## 2. Scope validation
Classification: correct. The problem (a card and a Now box that cannot say how long a change has been in its state) and the non-goals (no first-time keeping, no claim time, no time in the roadmap Now box, band or stage detail) are explicit. The spec deltas add nothing the proposal does not justify.

## 3. Proposal review
No findings. Capabilities (`change-state` added, `devkit-panel` modified plus added), impact on the two packs and `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`, a title and a body) are present. No task bumps a version or numbers an ADR.

## 4. Design review
Claims about internals were re-derived in the code (round 1, at `a7b4a711`). Only `design.md` D-8 and `tasks.md` task 2.3 changed since (`git diff a7b4a711 HEAD`), so the code claims below still hold:

- `changeState` branch order and results (`plugins/openspec/hooks/change-loop.mjs:999-1033`) match D-1's table row by row; the return ends in `title`, so `since` last is a clean addition.
- `runFactsOf` (`change-loop.mjs:953-965`) hands `hold`, `line`, `inflight` and `declared` whole.
- Writers of `declared` in `roadmap-loop.mjs`: exactly three (`recordNameInvalid` line 1677, the `helperNext` stand-in line 1773, `replyCmd` lines 2509-2510), all in D-4 and task 1.3. Writers of `inflight`, `holds` and `ownerWaits` all write an ISO `at`; `readRun` keeps them as written (`run-file.mjs:127`, `:171`).
- `sessionDecide`'s `held` builds the hold with `at: f.now`, an ISO string at the real call and in the fixture, so "since equal to facts' now" holds. `stateEntryOf` spreads `changeState`; `nextAction` passes `facts` null, so `since` is `null` there.
- Panel: `Row` shapes (`rows.tsx:42-43`), `rowsText` cases (lines 94-101), the Now box heading with a pill (`change-panel.ts:85`), `strOrNull` (`model.ts:24`), and `leaves` sampling by `fn.length` (`model.test.tsx:420`) fit the planned `since` group.

D-8 now scopes the heading time to a heading with a pill (the Now box is the only one that carries a time). That removes the "or of the right text" ambiguity of round 1.

## 5. Specs review
Both deltas use `SHALL`, and every requirement has WHEN/THEN scenarios. Every row of D-1's table and of D-7's table has an outcome in a scenario. Only the unreadable `since` has no scenario of its own (it is in the requirement text and in task 2.2's tests): Low, fix during implementation.

## 6. Tasks review
Ordered by dependency (loop, then panel, then merge and proof), with checkboxes and a `Check:` each. Gate commands follow CLAUDE.md (`--own-files --direct` at phase gates, `--own-files` at the evidence gate, each its own `pass` row). `scripts/test-map.json` is edited in task 1.2's commit. The pinned-test table was cross-checked in round 1 against field lists, whole-entry compares and `declared` records, and is complete.

Task 2.3 now tests both D-8 guards: a `line` row with `time` and no `sub` draws no time `Text`, and `rowsText` of a heading with a time and a pill reads `<text> · <time> · <pill>`. Every guard of the plan now has its own test.

## 7. Omission detection
Validation, error handling, compatibility (old run files read `null`, an older panel ignores the field), rollback and migration are covered in design.md. Retries, permissions and observability do not apply. Idempotency of a repeated hold record is stated as R-1 and accepted. No finding.

## 8. Execution risks (top 5 failures)
1. Cause: sibling changes and train 66 land first on `roadmap-loop.mjs`, `change-loop.mjs` and the panel card. Impact: merge conflict or a joined condition. Prevention: task 3.1 and the coordinator ordering in the Workflow follow-up.
2. Cause: a pinned test outside the table fails at the evidence gate. Impact: a red gate late. Prevention: the table is complete as checked; task 1.4 runs the conductor file alone.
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
- Can we start? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Sibling merge conflicts on the shared loop and panel files.
