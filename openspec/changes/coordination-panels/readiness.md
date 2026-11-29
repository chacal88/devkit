<!-- devkit-stage readiness result=failed attempt=13 commit=f4e817e70005a9778cfdf837c8953d311981f26f -->
# Readiness review: coordination-panels

Round 13, on HEAD `f4e817e7` (plan revision attempt 9: the coordinator's decision of 2026-11-29 narrowing the strip of
rounds and the count line). The whole plan was re-read; the code checks below cover the revision and phase 3's "as built"
statements. The caller's brief suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (one narrow Mandatory fix in `tasks.md` task 5.4 and its D-15 line)

## 2. Scope validation
Classification: correct

The revision narrows one screen element (D-7 #9) and adds the count line's singular (D-7 #4). It is recorded as a
coordinator decision (`requirements.md:108`, under "Coordinator decisions" at `:86`), copied into AC-2
(`requirements.md:100`, `proposal.md:78`) and carried by spec scenarios, D-7, the mock and task 5.4. It adds no new
capability and no read. The band and Now box notes marked "as built in phase 3" describe what phase 3 shipped; they add no scope.

## 3. Proposal review
No findings. AC-2 in `proposal.md:78` is the same text as `requirements.md:100`.

## 4. Design review
Checked against the code at HEAD:

- D-7 #7 (`design.md`, Now box text, "as built in phase 3"): several waiting gives `<id>: <reason>`. It agrees with
  `plugins/panel/hooks/roadmap-panel.ts:66`, and `screens.test.tsx:141` tests it.
- D-11 #1 (band, "as built in phase 3"): a failed read keeps the last good stage and who acts, leaves out the bracket,
  and gives the id alone when there is no earlier answer. It agrees with `register.tsx:111-120` (the last good `own.state`
  is kept, `phases` comes only from this read) and `band.tsx:27` and `:31`. `panel.test.tsx:963` and `:977` test it, and
  `screens.test.tsx:413` and `:429` too.
- D-7 #9: the code still draws the phase-3 strip. `roadmap-panel.ts:134-136` counts complete rounds out of
  `r.rounds.length` and draws one chip per round, and `roundGlyph` at `:80` still has `✓` and `–`. The design
  correctly leaves this to task 5.4.
- D-7 #4: `text.ts:197` and `:360` have no singular yet. Task 5.4 changes them.
- Fixture claim (`mockup.md` item 9, D-15, task 5.4): I re-derived it from `plugins/panel/hooks/fixtures/board.ts`.
  `default` has 65 rounds: 58 with lines, 54 of them complete. Its 4 open rounds are `17i 1/2`, `25d 4/6`, `20b 0/1`
  and `28j 0/1`, in that order. This matches. The other five boards have no complete round and no empty round (1, 2, 2,
  2 and 1 open rounds). `compozy` is `0 of 1`, so it is the board whose count line becomes `Falta 1.`.
- `mock/Manager.dc.html:44-50` shows `54 de 58 completas` and the 4 wagons. `:128` shows the `coordinator` board's
  `0 de 2 completas` with its two wagons. This agrees with D-7 #9.
- D-15 test list (`design.md`, the `screens.test.tsx` part): it lists the task-5.4 cases. It does not list the
  `panel.test.tsx` assertions that pin the old strip and count text (see section 6).

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change 'coordination-panels' is
valid". `python3 scripts/check.py`: all checks passed.

The new scenarios cover D-7 #9's branches and the singular: "Only the open rounds are wagons", "Only rounds with no
line", "Every round complete" and "The count line with one left". So does the band's "The session's change could not be
read". The renamed requirement header "The pane reads the state, the board and the files of the shown and the session's
change" is a MODIFIED header in a capability new to this change, so validation accepts it.

One Low gap: a board with no round at all (D-7 #9, "no round") has no scenario of its own. Task 5.4 still tests it,
and the "Only rounds with no line" scenario carries the same outcome.

## 6. Tasks review
Finding 1. High, Mandatory before implementation. `openspec/changes/coordination-panels/tasks.md` task 5.4
(`:267-281`) names `screens.test.tsx` as the place where the phase-3 strip cases change. It does not name
`plugins/panel/hooks/panel.test.tsx`, which pins three texts that task 5.4 changes:

- `panel.test.tsx:290`: `COUNT_LINES` holds `'0 de 1 changes arquivadas. Faltam 1.'` (the `compozy` board). With the
  singular this becomes `Falta 1.`. Test `D-13 several boards...` (`:772`, its assertion at `:779`) then fails.
- `panel.test.tsx:778`: `pane.indexOf('Rodadas 54 de 65 completas')`. With the new title this becomes `54 de 58`, and
  `indexOf` returns `-1`. The `toBeLessThan` assertion then fails: `6 < -1` is false.
- `panel.test.tsx:852`: `strips.map(...length)` is `[65, 1, 2, 2, 2, 1]`. It becomes `[4, 1, 2, 2, 2, 1]`.

`screens.test.tsx:106`, in the Now box test `D-7 #6`, also pins `Rodadas · 54 de 65 completas`. That test is not a
"strip case", and the task's wording only loosely covers it.

The project rule (`openspec/config.yaml` `rules.tasks`, "A task that changes a text a test pins ... names each test file
that asserts the old text") and the `context` rule "Existing tests" require each of these to be named. If they are not,
the implementer meets a red `plugin test plugins/panel` in a second file. They may then edit a register-level test
without naming its invariant, which the CLAUDE.md test rule forbids.

Smallest correction:
- In task 5.4, name `panel.test.tsx:290` (`COUNT_LINES`, the `compozy` line becomes `Falta 1.`), `:778` (the title
  `54 de 58`) and `:852` (`[4, 1, 2, 2, 2, 1]`), and `screens.test.tsx:106`. For each, give the invariant, the layer and
  the suite, as the task already does for the screens cases.
- Add the same three `panel.test.tsx` changes to D-15's test list in `design.md`.

Otherwise: 5.4 comes before the gate 5.9 (`:282`). Its red run goes to `proof/red-5.txt`. Its done condition names the
suite. AC-1 and AC-2 map to it (`tasks.md` AC table). Ticking 3.9 matches `proof/gate-3.txt`. No task bumps a version or
numbers an ADR (`release.md` is present).

## 7. Omission detection
No findings beyond finding 1. The parser and unterminated-input rules do not apply, because the revision adds no
parser. The JSON keeps emitting empty rounds (T-11), so the board's contract is unchanged, and the filtering stays in
the pane.

## 8. Execution risks (top 5 failures)
1. Cause: task 5.4 is done only in `screens.test.tsx`. Impact: `panel.test.tsx` goes red at 5.4's done check, or its
   numbers are edited without being named. Prevention: finding 1.
2. Cause: the complete-round test keeps counting `r.rounds.length` (empty rounds included). Impact: the title reads
   `54 de 65`. Prevention: task 5.4's case "neither a wagon nor counted in either number".
3. Cause: the singular is added only in pt-BR. Impact: English stays as it is, which is correct (`1 left.`), but a key
   mismatch breaks `model.test.tsx`'s equal-keys test. Prevention: task 5.4 names both tables, and the key-equality
   test exists.
4. Cause: the "every round complete" line is built while the title is dropped. Impact: the result contradicts the
   scenario "N of N complete". Prevention: the spec scenario and the 5.4 case.
5. Cause: `roundGlyph` keeps `✓` and `–`, which can no longer be reached. Impact: dead branches only. Prevention: the
   D-7 #9 glyph list (◐ and ○).

## 9. Mandatory fixes before implementation
- High. `openspec/changes/coordination-panels/tasks.md:267-281` (task 5.4) and `design.md` D-15. The tests that pin
  the old strip and count text in `plugins/panel/hooks/panel.test.tsx` (`:290`, `:778`, `:852`) and
  `screens.test.tsx:106` are not named. Name each one, with its new value, invariant, layer and suite.

## 10. Optional improvements (within scope)
- Low. Add a spec scenario for a board with no round at all (D-7 #9) in `specs/devkit-panel/spec.md`, next to "Only
  rounds with no line".

## 11. Explicitly out of scope
- Board JSON filtering of empty rounds (T-11 keeps them, by design).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. The decision is written in `requirements.md:108`.
2. Is the result measurable? Yes. The fixture gives exact numbers (4 wagons, `54 de 58`).
3. Are error behaviors defined? Yes. The band after a failed read has a scenario, and the code and tests match it.
4. Are edge cases covered? Yes: no round, only empty rounds, all complete, and one left. The first of these is in the
   tasks and design only.
5. Are dependencies clear? Yes. Task 5.4 changes only the panel's own files.
6. Are contracts defined? Yes. The JSON board is unchanged, and the labels are in D-7.
7. Can two developers interpret this differently? Only in which existing tests they update (finding 1).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes, once task 5.4 names the `panel.test.tsx` assertions.
10. What will be discovered too late if implementation starts now? The `panel.test.tsx` failures at task 5.4's done
    check.

## 13. Final conclusion
- Can we start? Not until finding 1 is fixed; it is narrow and changes no behaviour or scope.
- What must be fixed? Name the `panel.test.tsx:290`, `:778` and `:852` and `screens.test.tsx:106` assertions in task
  5.4 and in D-15.
- Main risk if ignored? Register-level tests edited without being named, or a red suite at task 5.4.
