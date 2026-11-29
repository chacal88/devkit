<!-- devkit-stage readiness result=passed attempt=17 commit=e87d8a608c3710fec95f51a417fa321365027eae -->
# Readiness review: coordination-panels

Round 17, on HEAD `e87d8a60` (plan revision, artifacts at attempt 13) over the phase 4 code of `6d2887f4`.
Read: the whole package as it stands, `git diff 3145a6fd HEAD` of the plan, every `test(` of
`plugins/panel/hooks/screens.test.tsx` from `:505` to `:1036` and its helpers (`:472-503`, `:665`, `:866`),
the `parseFlow` cases of `model.test.tsx`, `change-panel.ts`, `stage-detail.ts`, `band.tsx`, the stage
titles of `plugins/openspec/schemas/devkit/flow.json`, and `panel.test.tsx`'s flow-check lines.
The caller's message gave facts only and suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (task 4.3 and the rest of phase 4)

## 2. Scope validation
Classification: correct. This revision adds no scope: it completes the test table and states the rule for
a case the list missed. No findings.

## 3. Proposal review
No findings (only the stage header changed).

## 4. Design review
Re-derived on HEAD:
- The count. `screens.test.tsx` has 139 cases; 69 start between `:505` and `:1036`. Without `:849` (the
  roadmap panel's help link, which builds no change view) that is 68, and design.md:576-578 lists all 68
  once: 13 changed, 21 English renders and 34 unchanged. Every start line in the three rows matches a
  `test(` line of the file. With `model.test.tsx`'s four `parseFlow` cases (`:111`, `:128`, `:134`,
  `:138`, design.md:574-575, :579) the total is the 72 the caller named.
- The 13 changed cases, checked one by one against the drawing code: flow titles reach the Now box's
  `Depois:` (`change-panel.ts:76`), the stage rows and their `(x)` fact (`:101`, `:120`), the not-applicable
  fact (`:97`), the agents' labels (`:143`), the stage detail's title (`stage-detail.ts:82`) and a
  non-implementation file label (`:107`, `docLabel` first). Each pt-BR expectation built on these is in a
  listed case: `:560`, `:593-607`, `:620`, `:626-627`, `:633-634`, `:647`, `:705-707`, `:711`, `:728-730`,
  `:739-741`, `:748-749`, `:802`, `:878`, `:972`, `:982`, `:984-986`. The round 16 gaps (`:704-711`,
  `:728-730`, `:739-741`, `:748`, `:802`, `:627`, `:567-572`) are all closed.
- The Portuguese values the plan names match `flow.json`'s `pt-BR` titles (`Mock-up de tela`, `Decisões e
  ADRs`, `Revisão do plano`, `Implementação`, `Testes unitários`, `Testes E2E`, `Demonstração`, `Revisão de
  código`, `Entrega`, `Retro e arquivo`; `Specs` and `Design` the same in both languages, so `:637-643`
  and `:995-1000` stay true).
- The unchanged cases are right to stay. The Now headline is the state's `stageTitle` (`change-panel.ts:66`).
  The band reads `state.stageTitle` (`band.tsx:33`). The documents and `:959-964` use `docLabel`. The
  cases at `:650`, `:694`, `:752`, `:756`, `:775`, `:1002`, `:1021` build no flow, and `:1026-1032`
  replaces `next` after the fold.
- `panel.test.tsx:364`, `:906` only check that flow-check does not run, as design.md:580 says.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors. No findings.

## 6. Tasks review
- Task 4.3 (tasks.md:239-253) carries the same 13 ranges, the 21 English renders, the 34 unchanged cases,
  the rule for a case the list missed, and the `changeView` language argument with `flowWith`'s matching
  base. The rule settles the mixed cases: their pt part keeps the pt-BR capture and their EN part reads
  `_EN`. Executable as written.
- 4.9's gate: no gate was run this round (the plan changed, the code did not); the results the caller gave
  in round 16 still apply.
- release.md: unchanged. No findings.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a mixed case's EN part is left on the default capture. Impact: an English render of pt-BR names.
   Prevention: task 4.3's rule ("a case with both languages renders each over its own").
2. Cause: the recapture of `compozy-driver-gaps` after its 5.1 ticks. Impact: `2 tasks pending (5.1, 5.2)`
   and the phase counts shift. Prevention: the plan's "twice back to back" capture and its reading of the
   values from the fixture's JSON.
3. Cause: `inlineTitle` of `Requisitos (grill)`. Impact: the label could keep the `(grill)`. Prevention:
   `titleParts` runs first (`change-panel.ts:143`), as it does in English today.
4. Cause: the fold only covers `next.reason`. Impact: a test that overrides `next` (`:1029`) bypasses it.
   Prevention: none needed; the plan lists it as unchanged, and that is correct.
5. Cause: an older devkit-openspec without `titleText`. Impact: English names in the panel. Prevention: the
   fallback case in `model.test.tsx` the plan adds.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have: design.md:576 names `:748` inside the `:745-750` case but not `:749`
  (`○ change-planner · tasks`, which becomes `tarefas`). The case is listed whole and `tarefas` is among
  the named labels, so the implementer cannot miss it. Smallest correction: write `(:748-749)`.
- [ ] Low, Nice to have: design.md:577 counts `:694-700` among the English renders moved to `_EN`, but the
  case sets `flow: undefined`, so the move changes nothing. No correction is needed.

## 11. Explicitly out of scope
- [ ] `end.reasonText` and `previous.reasonText`: no panel element draws them.
- [ ] The look on the desktop surface (AC-17's follow-up line), unchanged by this revision.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`flow-check.mjs:614`, `:616`).
2. Is the result measurable? Yes, by the `change-stages` and devkit-panel scenarios and the listed cases.
3. Are error behaviors defined? Yes: the fallback to `title` and `reason`, with its own `parseFlow` case.
4. Are edge cases covered? Yes. Mixed-language cases have an explicit rule.
5. Are dependencies clear? Yes: flow-check first, then the captures, the fold, the tests and the drawing.
6. Are contracts defined? Yes: the JSON fields, and the fold with no type change.
7. Can two developers interpret this differently? No. Every case is listed, and the rule covers anything missed.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing beyond the recapture values
    (risk 2), which the plan already reads from the fixtures.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory; two Low notes in section 10.
- Main risk if ignored? None blocking.
