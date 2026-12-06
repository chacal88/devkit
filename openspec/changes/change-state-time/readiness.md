<!-- devkit-stage readiness result=failed attempt=1 commit=a7b4a71107c447a40c334dd4b282704a233326cc -->
# Readiness review: change-state-time

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

One narrow blocker (a guard of the plan with no test, section 9). Everything else was re-derived against the code and holds. `openspec validate change-state-time --type change --strict` prints valid. No test suite was run (the caller said not to).

## 2. Scope validation
Classification: correct. The problem (a card and a Now box that cannot say how long a change has been in its state) and the non-goals (no first-time keeping, no claim time, no time in the roadmap Now box, band or stage detail) are explicit. The spec deltas add nothing the proposal does not justify.

## 3. Proposal review
No findings. Capabilities (`change-state` added, `devkit-panel` modified plus added), impact on the two packs, `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`, a title and a body) are present. No task bumps a version or numbers an ADR.

## 4. Design review
Claims about internals re-derived in the code at `a7b4a711`:

- `changeState` branch order and results (`plugins/openspec/hooks/change-loop.mjs:999-1033`): in-flight wait or GitHub end, in-flight stage, declared, S10 owner line, S11 claim, S13 hold (`HELD_OF_HOLD` = `place`, `load`, `after`, line 985), S12, ready fallback. D-1's table matches row by row, and the return at line 1033 ends in `title`, so `since` last is a clean addition.
- `runFactsOf` (`change-loop.mjs:953-965`) hands `hold`, `line`, `inflight` (null while an `after` names the id) and `declared` whole, as the Context says.
- Writers of `declared` in `roadmap-loop.mjs`: exactly three, all listed in D-4 and task 1.3: `recordNameInvalid` (line 1677), the `helperNext` base-only stand-in (line 1773), `replyCmd` (lines 2509-2510). No other writer exists in `plugins/`, `scripts/` or `docs/` (searched by `declared[...] =`; `change-loop.mjs` `declaredStep` writes the deliver-check records, not `run.declared`). `recordNameInvalid` has two callers (lines 1777 and 2130); both pass an ISO `now`, and the same `now` goes to `helperEnd`, so "equal to the hold's time" holds.
- Writers of `inflight` (lines 924, 948, 2525), `holds` and `ownerWaits` (`run-file.mjs` `ownerLine`; `roadmap-loop.mjs` 1429-1863 and others) all write an ISO `at`; the line 1842 spread keeps the line's `at`. `readRun` keeps `inflight` and `declared` as written (`run-file.mjs:127`) and `holds[].at` as `stringOrNull` (line 171).
- `sessionDecide`'s `held` (`roadmap-loop.mjs:1022-1024`) builds the hold with `at: f.now`; `f.now` is an ISO string at the real call (line 1780, `now`) and in the fixture (`AT`, `roadmap-loop-fixtures.mjs:137`), so `sinceOf` passes it unchanged and "since equal to facts' now" is true.
- `stateEntryOf` (line 2202) spreads `changeState`, so no code change there; `nextAction` (line 1780) passes `facts` null, so `since` is `null`.
- Panel: `Row` heading and line shapes (`rows.tsx:42-43`), `rowsText` heading and line cases (lines 94-101), the Now box heading with a pill (`change-panel.ts:85`), `strOrNull` in `model.ts:24`, `leaves` sampling functions by `fn.length` (`model.test.tsx:420`): a `since` group with one-parameter functions keeps "the two label tables have the same keys" and "no label is empty" green, as task 2.2 says.

Drift note (resolved in the plan): AC-4's `state --json` is the state command's own JSON output; the plan says so.

## 5. Specs review
Both deltas use `SHALL`, and every requirement has WHEN/THEN scenarios. Every row of D-1's table and every row of D-7's table has an outcome in a scenario (a stage or wait in flight, owner line, hold, declared end, no record, unreadable time, text board, status line; the units and `en`). The rule "a `since` that cannot be read draws no time" is in the requirement text and in task 2.2's tests but only the `null` case has a scenario of its own: Low, fix during implementation.

## 6. Tasks review
Ordered by dependency (loop, then panel, then merge and proof), checkboxes, each with a `Check:`. Gate commands follow CLAUDE.md (`--own-files --direct` at the phase gates, `--own-files` at the evidence gate, each its own `pass` row). `scripts/test-map.json` is edited in task 1.2's commit. The pinned-test table of design.md was cross-checked:

- State entries by field list: `change-loop-remote-state-budget.test.mjs:1299`, `change-loop-remote-state-locate.test.mjs:270`, `roadmap-board.test.mjs:512` (`STATE_PATHS`) and `:812` (T-26 key list) are the whole-entry or key-list pins, and all four are in the table. The other `stateIcon` or `stageIcon` hits (`status-line.test.mjs`, `change-loop-compozy.test.mjs` `stageIcon` function, `roadmap-loop-followups.test.mjs:1078`) read single fields or a different helper and are correctly left out. `roadmap-loop-upfront-board.test.mjs:199,208` compare key by key without `since`; `:155` compares whole states built with `AT` on both sides, so both `since` are `AT`.
- Declared-record pins: `change-loop-declared-ends.test.mjs:130,139,142,1177`, `roadmap-loop.test.mjs:1174,1179`, `roadmap-loop-conductor.test.mjs:1331` and `:1369,1382` (via `blockedCannotOpen`, line 1357) are all in the table; `change-loop-remote-state-budget.test.mjs:1025` passes a record through `runFactsOf` and is unaffected. No other test compares a `declared` record whole.
- Panel sample tables: the only table that renders every label is `leaves` in `model.test.tsx`, covered above. Panel tests build states through the parser or by spreading the fixtures, so rows without `time` stay as today.

Guards without a test: one, see the blocker below. Every other guard has its own test in 1.2, 1.3, 1.5, 2.1 to 2.5 (each D-1 row with negatives, `sinceOf`'s six input kinds, the three writers, the text board and status line, `null` and unreadable `since`, each D-7 boundary in both languages, another machine and never-read lines, the board's Now box, band and stage rows).

## 7. Omission detection
Validation, error handling, compatibility (old run files read `null`, an older panel ignores the field), rollback and migration are covered in design.md. Retries, permissions and observability do not apply. Idempotency of a repeated hold record is stated as R-1 and accepted. No finding.

## 8. Execution risks (top 5 failures)
1. Cause: the sibling changes and train 66 land first on `roadmap-loop.mjs`, `change-loop.mjs` and the panel card. Impact: merge conflict or a joined condition. Prevention: task 3.1 and the coordinator ordering already in the Workflow follow-up.
2. Cause: a pinned test outside the table fails at the evidence gate. Impact: a red gate late. Prevention: the table was checked here against field lists, whole-entry compares and `declared` records and is complete; task 1.4 runs the conductor file alone.
3. Cause: `since` counts from the last hold write, so a held change reads "agora" after each tick (R-1). Impact: a misleading short time on a held card. Prevention: accepted in the spec wording; the retro line is queued.
4. Cause: `time` on a line row with no `sub` or on a heading with no pill has no stated drawing (blocker below). Impact: two implementers draw or skip it differently. Prevention: the blocker's correction.
5. Cause: the panel gate needs the desktop app's bundled binary (`plugin test`). Impact: a gate that cannot run on another machine. Prevention: the run rule names it; the shell snippet of 1.7, 2.7 and 3.4 is long but explicit.

## 9. Mandatory fixes before implementation
- [ ] Medium — `design.md` D-8 and `tasks.md` tasks 2.3 and 2.5 — D-8 states two guards that no task tests: a line's `time` is "drawn only with a `sub`" (and printed by `rowsText` only after the sub line), and a heading's time sits "left of the pill (or of the right text)" while `rowsText` is given only for the pill form. Two developers can draw a time-only line, or order `<text> · <time> · <right>` differently. — Add to task 2.3's tests: a `line` row with `time` and no `sub` draws and prints no time, and a `heading` with `time` and `right` but no pill draws the time before the right text and `rowsText` prints `<text> · <time> · <right>`; or drop the "(or of the right text)" clause from D-8 if no row needs it.

## 10. Optional improvements (within scope)
- [ ] Add a scenario to the `devkit-panel` delta for an unreadable `since` (it is in the requirement and in task 2.2's tests, not in a scenario).
- [ ] Task 1.2 is long; splitting the D-1 rows from the `sinceOf` cases would map better to issues.

## 11. Explicitly out of scope
- [ ] Keeping the first `at` of a state a tick records again (R-1, a retro line).
- [ ] A time from a claim, file times, git or GitHub; a time in the roadmap Now box, band or stage detail.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: `since`, its sources per branch and the drawn label are exact.
2. Is the result measurable? Yes: ACs 1 to 7 have tests, the real-run proof (3.2) and the gates.
3. Are error behaviors defined? Yes: an absent, null, numeric or unreadable time gives `null` or no label; a negative elapsed gives `agora`.
4. Are edge cases covered? Yes, except the two drawing guards of D-8 (section 9).
5. Are dependencies clear? Yes: phase order, train 66, the siblings and the coordinator's ordering.
6. Are contracts defined? Yes: the entry's key order, `PanelsState.since`, the `PanelText.since` group, `sinceLabel`'s signature.
7. Can two developers interpret this differently? Only on the D-8 guards above.
8. Are any decisions implicit instead of written? No other.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Probably nothing beyond the sibling merge in 3.1.

## 13. Final conclusion
- Can we start? Not yet; the fix is a few lines of task 2.3 or D-8.
- What must be fixed? The one item in section 9.
- Main risk if ignored? A time drawn on a line with no sub text, or a heading time ordered differently from `rowsText`, found at review.
