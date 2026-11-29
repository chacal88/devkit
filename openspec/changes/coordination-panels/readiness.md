<!-- devkit-stage readiness result=passed attempt=14 commit=09250df57e265436f0f150097e212e0e938f0479 -->
# Readiness review: coordination-panels

Round 14, on HEAD `09250df5` (plan revision attempt 10). This revision answers round 13's only blocker. I re-read the
whole plan and checked the revision's code claims against the test files at HEAD. `git diff f4e817e7 HEAD -- plugins`
is empty, so the cited line numbers are current. The caller's brief suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (one Low note, nothing Mandatory)

## 2. Scope validation
Classification: correct

The revision adds no behaviour. Task 5.4 and D-15 now name the six existing checks that phase 5's strip and count-line
change alters. The spec gains the scenario "A board with no round", which carries an outcome D-7 #9 and task 5.4
already stated (it was round 13's Low optional item).

## 3. Proposal review
No findings. The header bump is the only edit to `proposal.md`.

## 4. Design review
No findings. `design.md:574-577` (D-15, the `screens.test.tsx` part) names the six checks and points to task 5.4 for
their new values, invariants and layers. The design says that the "Tests that pin the rules this change touches" table
(`design.md:605`) gets no row for them, because phase 3 of this change wrote them. Section 10 has a Low note on that.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change 'coordination-panels' is
valid". `python3 scripts/check.py`: "all checks passed".

`specs/devkit-panel/spec.md:66-68`, the new scenario "A board with no round", reads: WHEN a roadmap file has no `## `
heading, THEN the board draws neither title nor wagon, and its count line and groups are still drawn. It agrees with
D-7 #9 and task 5.4, and with the existing `ONE({})` fixture used at `screens.test.tsx:182`. D-7 #9 now has a scenario
for every branch: open rounds only, no round, only rounds with no line, every round complete. The count line with one
left has its own scenario.

## 6. Tasks review
No findings. I checked task 5.4 (`tasks.md:267-302`) against the code at HEAD:

- (1) `panel.test.tsx:290`: `COUNT_LINES` holds `'0 de 1 changes arquivadas. Faltam 1.'`. The test that reads it
  through `only(pane, COUNT_LINES)` is `:772` ("D-13 several boards"), at `:780`. Confirmed.
- (2) `panel.test.tsx:778`: `pane.indexOf('Rodadas 54 de 65 completas')`. Same test. Confirmed.
- (3) `panel.test.tsx:852`: `[65, 1, 2, 2, 2, 1]`, in test `:842` ("AC-3 AC-12 the drawn roadmap panel"). Confirmed.
  The new value `[4, 1, 2, 2, 2, 1]` matches the fixture counts I re-derived in round 13.
- (4) `screens.test.tsx:106`: `'Rodadas · 54 de 65 completas'`, in test `:101` ("D-7 #6"). Confirmed.
- (5) `screens.test.tsx:168-179`: `toHaveLength(65)`, `✓ 1 1/1`, `chips[20]`, `chips[36]`, `chips[38]` `– 22 0/0`,
  and the pt-BR and English titles. Confirmed. The new chip list (`17i`, `25d`, `20b`, `28j`) replaces every
  index check.
- (6) `screens.test.tsx:181-185`: "a board with no round draws the heading and no chip row", with
  `Rodadas · 0 de 0 completas`. Confirmed.
- The "unchanged" list is also confirmed: `model.test.tsx:390-391`, `screens.test.tsx:83-85`, and `panel.test.tsx:722`
  and `:756`.

I re-ran the task's grep (`Faltam|completas|complete|left\.|wagons`) over the three panel test files at HEAD. Every hit
is either one of the six checks, an item on the unchanged list, or unrelated (`turn.complete` at `panel.test.tsx:220`
and `:229`, and the test name at `:842`). A wider grep over `plugins/panel` for `de 65`, `of 65`, `0 de 0`, `'✓ ` and
`'– ` found nothing else in the panel tests. `report.test.tsx` holds only `✓ Copiado` and `✓ Copied`, which are
unrelated. No test pins `1 left`, so the plan's claim that English reads as before holds.

Each check names its invariant, its layer and its suite (`plugin test plugins/panel`), which satisfies `rules.tasks`
("names each test file that asserts the old text"). The red run adds `model.test.tsx` `count(73, 74)`. The order still
holds: 5.4 comes before the gate 5.9, its red run goes to `proof/red-5.txt`, and AC-1 and AC-2 map to it. `release.md`
is present, and no task bumps a version or numbers an ADR.

## 7. Omission detection
No findings. The revision adds no parser, no read and no contract. The JSON board still emits empty rounds (T-11).

## 8. Execution risks (top 5 failures)
1. Cause: the complete-round count keeps `r.rounds.length` (`roadmap-panel.ts:134-136`). Impact: the title reads
   `54 de 65`. Prevention: task 5.4's "neither a wagon nor counted in either number" case and check (5).
2. Cause: the singular is added in `PT_BR` only, with its signature changed. Impact: the label-table key-equality test
   in `model.test.tsx` fails. Prevention: task 5.4 names both tables, and `count(73, 74)` checks both languages.
3. Cause: the "every round complete" line is drawn together with the title. Impact: the screen contradicts the spec.
   Prevention: the scenario "Every round complete" and the 5.4 case.
4. Cause: check (6) is renamed but still asserts a title line. Impact: a stale assertion. Prevention: task 5.4 item
   (6) says there is no `Rodadas · 0 de 0 completas` line.
5. Cause: `roundGlyph` keeps `✓` and `–`, which can no longer be reached. Impact: dead branches only. Prevention: the
   D-7 #9 glyph list.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- Low, Nice to have. The `openspec/config.yaml` `context` rule "Existing tests" asks that every test asserting a changed
  text be a row of the plan's test table. `design.md:576` instead names the six checks in D-15's prose and in task 5.4,
  and gives them no row in the table at `design.md:605`, on the grounds that this change's phase 3 wrote them. The
  rule's purpose is met: the grep was run and each check is named with its fate. A one-row entry in the table would
  satisfy the rule's wording too.

## 11. Explicitly out of scope
- Filtering empty rounds out of the board JSON (T-11 keeps them, by design).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`requirements.md:108`, AC-2).
2. Is the result measurable? Yes: 4 wagons, `54 de 58`, `[4, 1, 2, 2, 2, 1]`, `Falta 1.`.
3. Are error behaviors defined? Yes. The revision adds none.
4. Are edge cases covered? Yes. No round, only empty rounds, every round complete and one left each have a scenario and
   a 5.4 case.
5. Are dependencies clear? Yes. Task 5.4 touches only the panel's own files.
6. Are contracts defined? Yes. The board JSON is unchanged, and the labels are in D-7.
7. Can two developers interpret this differently? No. Every changed check has its new value.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found. No other test pins the old strip or
    count text.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? None open. The Low table-row note does not affect implementation.
