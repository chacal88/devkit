<!-- devkit-stage readiness result=failed attempt=16 commit=3145a6fd5b4f0ec8b5137208c149a08d33c454eb -->
# Readiness review: coordination-panels

Round 16, on HEAD `3145a6fd` (plan revision, artifacts at attempt 12) over the phase 4 code of `6d2887f4`.
Read: the whole package as it stands, `git diff 22c5de54 HEAD` of the plan, the code of `6d2887f4`
(`change-panel.ts`, `stage-detail.ts`, `model.ts`, `roadmap-panel.ts`, `text.ts`, `types/index.d.ts`,
`fixtures/flow.ts`), every use of `FLOW_STDOUT` and `FLOW_NOT_APPLICABLE_STDOUT` in the panel's tests,
every English stage title of `plugins/openspec/schemas/devkit/flow.json` in `screens.test.tsx` and
`panel.test.tsx`, and `version-pin.test.mjs`.
The caller's message gave facts only and suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (task 4.3's panel test list only; the rest of phase 4, and 4.3's flow-check part, are ready)

## 2. Scope validation
Classification: correct. This revision adds no scope: four captures instead of two, `parseFlow` folding
the new fields (no type change), and test rows. No findings.

## 3. Proposal review
No findings (only the stage header changed).

## 4. Design review
Re-derived on `6d2887f4`:
- The two Low corrections of round 15 hold: a timeout names the change (`roadmap-panel.ts:28`), a newer
  answer draws `text.ts:185`/`:348`, which names none (design.md:363-365); `stage-detail.ts:22-24` falls
  back to the last phase (design.md:386).
- The fold: `model.ts:121-134` `parseFlow`, `flowStageOf`, and `types/index.d.ts:228-247`
  (`PanelsFlowStage.title`, `.reason`, `PanelsFlow.next.reason`): folding into them needs no type field, as
  D-19 (design.md:543-545, the fold at :544) says.
- `model.test.tsx:112-122` (title `Proposal`, `attempt: 8`) and `:128-131` (the English not-applicable
  reason): the anchors are right, and `JSON.parse(FLOW_STDOUT).stages[4].attempt` reads the same stage.
- `version-pin.test.mjs:169-172` (`readoutJson`) and `:375` (`['previous', 'flow']`, the last two top-level
  keys): true; D-19 adds no top-level key, so "unchanged" holds.
- The recapture source: `compozy-driver-gaps` lives in the sibling worktree
  `compozy-driver-gaps-mac-proof`, with 5.1 and 5.2 still open and readiness passed at attempt 2, so a
  recapture keeps the values the screen tests rely on (`2 tasks pending (5.1, 5.2)`, `na 2ª tentativa`).
- Where the panel draws a flow title: `change-panel.ts:76` (the Now box's `Depois:` names), `:101`, `:120`
  (stage rows), `:143` (the agents' label, `inlineTitle` of the title, `model.ts:192`),
  `stage-detail.ts:82` (the title), `:107` (the file label). Every one reads the parsed `title`, so the fold
  changes all of them on a pt-BR capture.

One failed re-derivation: the `screens.test.tsx` rows of the D-19 table (design.md:576-577) and task 4.3
(tasks.md:240-242) still miss some cases that the fold changes (section 9).

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors. No findings.

## 6. Tasks review
- 4.3's flow-check part, the four captures, the fold, the fallback case and the `model.test.tsx` changes
  are executable as written. Its done-when now includes `version-pin.test.mjs`, which matches the table.
- 4.3's `screens.test.tsx` list: see section 9.
- 4.9's gate: the caller handed over the binary's `plugin test plugins/panel` (356 pass) and
  `python3 scripts/check.py` (pass) on HEAD's code, and `proof/gate-3.txt` for the last `--own-files --direct`.
  This round ran no gate.
- release.md: unchanged since round 15. No findings.

## 7. Omission detection
- Test strategy: the list of pinned panel expectations is incomplete (section 9).
- The rest (contract, compatibility, validation, errors, rollback): no findings. The parsed type question
  of round 15 is answered (the fold).

## 8. Execution risks (top 5 failures)
1. Cause: the agents' labels come from the folded `title` (`change-panel.ts:143`). Impact: the pt-BR agents'
   cases (`screens.test.tsx:704-707`, `:711`, `:728-730`, `:739-741`, `:748`, `:802`) go red with no plan
   row. Prevention: the fix in section 9.
2. Cause: `screens.test.tsx:567-572`, the English Now box, builds `changeView` on the default `FLOW_NA`,
   the pt-BR capture after 4.3. Impact: its `Then: demonstration, code review and delivery.` reads
   Portuguese names; the plan does not move it to `_EN`. Prevention: name it among the `_EN` cases.
3. Cause: `screens.test.tsx:627` finds the row `Delivery` on a pt-BR panel. Impact: the row becomes
   `Entrega`, `lineOf` returns undefined and the assertion fails. Prevention: name it.
4. Cause: task 4.3 says "the agents' cases from `:716`" read `_EN`. Impact: read as "every agents' case from
   line 716 on", it moves the pt-BR cases at `:727-731`, `:737-742`, `:745-749` to the English capture, a pt-BR
   panel drawing English labels. Prevention: name the English agents' lines exactly (`:716-722`, `:732`).
5. Cause: the sibling change moves (5.1 ticked) before the recapture. Impact: `2 tasks pending (5.1, 5.2)`
   and the phase rows shift. Prevention: none needed now. The "twice back to back" rule catches it, and the
   tests' values are read from the captures where the plan says so.

## 9. Mandatory fixes before implementation
- [ ] Medium: `openspec/changes/coordination-panels/design.md:576-577` (the two `screens.test.tsx` rows of
  the D-19 table) and `tasks.md:240-242` (task 4.3's list). The project's rule (`openspec/config.yaml:40`,
  "every test that asserts it is a row of the plan's test table"; `:61`) needs every expectation the fold
  changes. Missing on the pt-BR side: `screens.test.tsx:704-707`, `:711` (the pt-BR agents, `tdd-implementer ·
  implementation`, `plan readiness`, `tasks`), `:728-730`, `:739-741`, `:748`, `:802` (the agents' labels
  `decisions and ADRs`, `screen mock-up`, `requirements`, `plan readiness`), and `:627` (`lineOf(rows,
  'Delivery')`). Missing on the English side: `:567-572` (the English Now box, on the default pt-BR
  `FLOW_NA`). "The agents' cases from `:716`" is open to two readings (point 4 above). Smallest correction:
  add these lines to the pt-BR row with their Portuguese values (`implementação`, `revisão do plano`,
  `tarefas`, `decisões e ADRs`, `mock-up de tela`, `requisitos`, `Entrega`). Add `:567-572` to the `_EN`
  row, and write the English agents' lines as `:716-722`, `:732`. Make the same edit in task 4.3.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] `end.reasonText` and `previous.reasonText`: no panel element draws them.
- [ ] The look on the desktop surface (AC-17's follow-up line), unchanged by this revision.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`flow-check.mjs:614`, `:616`).
2. Is the result measurable? Yes, by the `change-stages` delta's scenarios and the devkit-panel scenario.
3. Are error behaviors defined? Yes: the fallback to `title` and `reason`, with its own `parseFlow` case.
4. Are edge cases covered? Yes. The English cases now have their own captures.
5. Are dependencies clear? Yes: flow-check first, then the captures, the fold, the tests and the drawing.
6. Are contracts defined? Yes: the JSON fields, and the fold with no type change.
7. Can two developers interpret this differently? Only on "the agents' cases from `:716`" (section 9).
8. Are any decisions implicit instead of written? The fate of the pt-BR agents' cases and of `:567-572`, `:627`.
9. Do the tasks fully deliver the intended outcome? Yes, once the list is complete.
10. What will be discovered too late if implementation starts now? About a dozen red panel expectations
    with no plan row, found in the middle of 4.3.

## 13. Final conclusion
- Can we start? Everything except 4.3's panel test edits can start as written.
- What must be fixed? Complete the `screens.test.tsx` lines in D-19's table and in task 4.3 (section 9).
- Main risk if ignored? A review reads the agents' and `Delivery` edits as test changes the plan never
  stated, and the English Now box is left on the pt-BR capture or moved without a plan row.
