<!-- devkit-stage readiness result=failed attempt=15 commit=22c5de546d7dda49762cd4bd7af8aa68e349df05 -->
# Readiness review: coordination-panels

Round 15, on HEAD `22c5de54` (plan revision, artifacts at attempt 11) over the phase 4 code of `6d2887f4`.
Read: the whole package as it stands, `git diff 09250df5 HEAD` of the plan and the ADR, the code of
`6d2887f4` (`change-panel.ts`, `stage-detail.ts`, `band.tsx`, `roadmap-panel.ts`, `text.ts`, the tests),
`flow-check.mjs`, `flow-check.test.mjs`, and every reader of flow-check's JSON found by
`git grep -n flow-check` over `plugins/` and `scripts/`.
The caller's message gave facts only and suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (phase 4's task 4.3 only; tasks 4.1 and 4.2 and the moves to 5.1 and 5.2 are ready)

## 2. Scope validation
Classification: correct.
The coordinator's decision (requirements.md, "Stage names in the panel's language") is carried into
proposal.md (capability `change-stages`, impact on `flow-check.mjs`), design.md D-19, the new
`specs/change-stages/spec.md`, a devkit-panel scenario, the ADR's decision 3 and release.md. The added
scope is two fields on one CLI path, and the delta says the other readers stay as they are. Nothing
outside the decision was added.

## 3. Proposal review
No findings. The `change-stages` line (proposal.md:161-163) and the `devkit-openspec` impact line
(:171-173) match D-19.

## 4. Design review
Code claims re-derived:
- `flow-check.mjs:614` `title: s.title.en`, `:616` `reason: reasonText('en', …)`, `:767` the readout's
  `s.title[lang] ?? s.title.en`, `:758` and `:784` `reasonText(lang, …)`: true.
- `:627` is the `note` helper; `next` takes its `reason` from it at `:700`. The anchor is close enough.
- `main` (`:856-873`) prints `computeFlow`'s report as is on `--json`, and `--lang` defaults to `pt-BR`
  (`:824`), so `inLanguage(liveReport(root), flow, 'pt-BR')` is the right new expectation for `:1300`.
- Readers of `computeFlow`: `change-loop.mjs:1640`, `:2091`, `:2832`, `project-loop.mjs:333`, `:571`,
  `roadmap-loop.mjs:1086`: true; a `--json`-only addition leaves them unchanged.
- `flow-check.test.mjs:1297`, `:1300`, `:1301`, `:1302`: the top-level keys, the deep equality with
  `liveReport`, the stage keys and `next`'s keys: true. `:1285-1288`, `:1477-1516`, `:1568-1571`,
  `:1623-1625`: only `version`, `error`, `schema`, `end.state`, `stages: []` and stdout equality of two
  runs of the same code: unaffected, as D-19 says.
- `change-loop-compozy.test.mjs:2026` (one stage's `state`) and `stage-models-spend.test.mjs:145` (stdout
  of two `--json` runs compared): unaffected.
- Every stage of the three shipped `flow.json` files has a `pt-BR` title (`devkit` 17, `devkit-lite` 12,
  `devkit-project` 8); the "no translation" scenario needs a fixture flow, which `flow-check.test.mjs`
  can write. `requirements` is `Requisitos (grill)` in `devkit` and `devkit-lite`: the spec example holds.

Phase 4 "as built" statements against `6d2887f4`:
- D-8, the stage row's single fact and its order: `change-panel.ts:93-102` checks, in order, the current
  implementation's phase and tasks, not applicable, failed or stale, the `tasks` totals, an attempt above 1,
  the title's parenthesis: matches.
- D-8, the agents: `change-panel.ts:135` counts up to the current stage, `:142` labels a role by its
  newest stage that applies, `:155` folds every role beyond three: matches.
- D-8, a state read that times out or answers a newer `version` is a failed read with no stage rows:
  `change-panel.ts:54-57` and `:207-208` draw one line and no rows for both. The timeout line names the
  change (`roadmap-panel.ts:28`); the newer line does not (`text.ts:185`, `:348`, "devkit-openspec is newer
  than this panel."), while design.md:363-364 says "the line naming the change". Low, see section 10.
- D-9 #7: `stage-detail.ts:23-24` takes the state's phase when `tasks.md` has it, else the first with a
  task left, else the last; the design states the first two. Low.
- D-9 #13: `stage-detail.ts:18`, `:60` clip to 80: matches.
- D-15: the back link presses `{ kind: 'close' }` (`stage-detail.ts:71`): the close path 5.1 tests exists.
- The band: `band.tsx` reads `change` when it is the session's change, `own` otherwise: matches D-5 and
  task 4.2.

One failed re-derivation, the D-19 test table's completeness (section 9, the blocker): the table says it
was "searched by field and key names across every suite", but it leaves out the panel tests that pin
what the recapture and the new drawing change, and one reader of the JSON.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors.
`specs/change-stages/spec.md` has one ADDED requirement with three scenarios (Portuguese; English and an
untranslated title; the other readers unchanged), each testable by task 4.3's cases. The devkit-panel
scenario "Stage names in Portuguese" covers every place D-19 names. No findings.

## 6. Tasks review
- 4.1 and 4.2 now hold what `register.tsx` can reach in phase 4. The cases that need a drawn change panel
  are in 5.1 (tasks.md:258-273) and their code in 5.2 (:274-275). The AC table (:29-30, :36, :40) follows
  the move. Most of 4.1 is already in `6d2887f4` (`screens.test.tsx` D-8, D-9 and D-10 cases;
  `panel.test.tsx` the help pane's press and "opens only on a press" cases; `proof/red-4.txt`).
- 4.3 (tasks.md:220-237): the flow-check part is executable, its red run and the three named checks
  match the code. Its panel part has the gap in section 9.
- 4.9's gate: `python3 scripts/check.py` ("all checks passed") and the binary's
  `plugin test plugins/panel` (356 pass, 0 fail, 4 files) were run on HEAD in this round.
  `node scripts/test-suite.mjs --own-files --direct` was not run here (several minutes; none of the
  caller's results were handed over).
- release.md: the `packs:` lines are unchanged, the devkit-openspec body gains the fields (release.md:186-187).
  No task bumps a version or numbers an ADR. No findings.

## 7. Omission detection
- Test strategy: the panel tests that pin today's fixture and titles are not in the plan (section 9).
- Compatibility: the fallback to `title` and `reason` for an older devkit-openspec is stated (D-19) and
  tested (4.3's `model.test.tsx` fallback case). `end` and `previous` carry no `reasonText`. The panel draws
  neither, so leaving them out is consistent with the delta.
- Contract: `plugins/panel/types/index.d.ts:228-247` (`PanelsFlowStage`, `PanelsFlow.next`) is the
  parsed shape. 4.3 changes `parseFlow` but does not say whether the type gains `titleText` and
  `reasonText` or `parseFlow` folds them into `title` and `reason`. Low, see section 10.
- The rest (validation, errors, idempotency, rollback, migration) have no new findings.

## 8. Execution risks (top 5 failures)
1. Cause: the recapture of `fixtures/flow.ts` at today's HEAD changes attempts and pending tasks
   (`proposal.md` is now at attempt 11, the fixture says 8). Impact: `model.test.tsx:115` (`attempt: 8`)
   and every test built on the fixture's values goes red with no plan row. Prevention: the blocker's fix.
2. Cause: drawing `titleText` turns the pt-BR screens' stage names to Portuguese. Impact: about twenty
   `screens.test.tsx` expectations of English names on a pt-BR panel fail (`:560`, `:593-607`, `:620`,
   `:626`, `:633-634`, `:878`, `:972`, `:982-986`). Prevention: list them and their new values.
3. Cause: the fixture is captured with `--lang pt-BR` only. Impact: the English screen tests
   (`:611-616`, `:880`, and the English agents' cases) draw Portuguese `titleText` from it, so either
   they fail or an implementer invents an English fixture or a stripping helper. Prevention: the plan
   says which.
4. Cause: `:1300`'s new expectation needs the `flow` that `liveReport` (`flow-check.test.mjs:824-827`)
   discards. Impact: small; the implementer reads `collectFlow` again in the test. Prevention: none needed.
5. Cause: a later reader adds a top-level key to the CLI's JSON. Impact: `version-pin.test.mjs:375`
   pins the last two top-level keys. Prevention: the D-19 table names it (section 10).

## 9. Mandatory fixes before implementation
- [ ] High: `openspec/changes/coordination-panels/design.md:562` (the D-19 table's
  `fixtures/flow.ts` row) and `tasks.md:230-235` (task 4.3's recapture and drawing). The project's rule
  (`openspec/config.yaml` context "Existing tests" and `rules.tasks` "names each test file that asserts the
  old text") requires every test that pins the changed output to be a row of the plan's test table. Two
  sets are missing:
  (a) the tests that read the recaptured fixture's values: `model.test.tsx:112-122`
  (`attempt: 8`, which the recapture at HEAD changes) and `:128-131` (the not-applicable `reason`);
  (b) the `screens.test.tsx` cases that draw English stage names or the English not-applicable reason on a
  pt-BR panel: `:560`, `:591-609`, `:620`, `:626`, `:633-634`, `:878`, `:972`, `:982-986`.
  The plan also does not say what the English screen tests (`:611-616`, `:880`, the English agents' cases
  from `:716`) read once the only fixture carries pt-BR `titleText`. Two implementers would split here
  (a second `--lang en` capture, a helper that drops the new fields, or editing the expectations to
  Portuguese). Smallest correction: add rows to the D-19 table for `model.test.tsx` and
  `screens.test.tsx`, each with its invariant and fate. In task 4.3, name those test files, say whether
  the recapture keeps the other values (or that the listed expectations are updated to the new capture),
  and say what the English cases read: for example, a second capture with `--lang en`, or the pt-BR
  fixture with `titleText` and `reasonText` removed to prove the fallback.

## 10. Optional improvements (within scope)
- [ ] Low: `design.md:362-364`: "the line naming the change" is true of a timeout
  (`roadmap-panel.ts:28`) but not of a newer `version` (`text.ts:185`, `:348`). Say "its one line (for a
  newer answer, the newer line)".
- [ ] Low: `design.md:382` (D-9 #7): add the code's last fallback, the last phase when every phase is
  closed (`stage-detail.ts:24`).
- [ ] Low: the D-19 table (`design.md:551-563`) leaves out `version-pin.test.mjs:169-172`, `:375`, which
  reads the CLI's JSON and pins its last two top-level keys. The outcome is unchanged. Add the row so the
  "every suite" claim holds.
- [ ] Low: task 4.3: say whether `plugins/panel/types/index.d.ts` (`PanelsFlowStage`, `PanelsFlow.next`)
  gains `titleText` and `reasonText` or `parseFlow` folds them into `title` and `reason`.

## 11. Explicitly out of scope
- [ ] `end.reasonText` and `previous.reasonText`: no panel element draws them, and the delta does not
  ask for them.
- [ ] The look on the desktop surface (AC-17's follow-up line), unchanged by this revision.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: English stage names and reasons on a pt-BR panel, with the
   cause at `flow-check.mjs:614`, `:616`.
2. Is the result measurable? Yes, on the CLI (the delta's three scenarios) and on the panel (the
   devkit-panel scenario).
3. Are error behaviors defined? Yes: an older devkit-openspec without the fields falls back to `title` and
   `reason`.
4. Are edge cases covered? On the CLI, yes (an untranslated title, `--lang en`). In the panel's tests, the
   English cases on a pt-BR fixture are not (section 9).
5. Are dependencies clear? Yes: 4.3 changes flow-check first, then the fixture, the parser and the drawing.
6. Are contracts defined? The JSON fields, yes. The parsed type, not quite (section 10).
7. Can two developers interpret this differently? Yes, in how the English screen tests and the
   recaptured values are handled (section 9).
8. Are any decisions implicit instead of written? The fate of the existing panel tests under the
   recapture is implicit.
9. Do the tasks fully deliver the intended outcome? Yes, once the panel test rows are written.
10. What will be discovered too late if implementation starts now? About twenty red panel expectations
    and a choice about the English fixture, made in the middle of 4.3 with no plan row.

## 13. Final conclusion
- Can we start? Tasks 4.1 and 4.2 can be finished as written. Task 4.3 waits for one plan correction.
- What must be fixed? The D-19 test table and task 4.3 must name the `model.test.tsx` and
  `screens.test.tsx` expectations the recapture and the pt-BR titles change, and say what the English
  screen cases read.
- Main risk if ignored? An implementer rewrites about twenty pinned panel expectations, and picks an
  English fixture strategy, outside the approved plan. A review then reads those edits as behaviour the
  plan never stated.
