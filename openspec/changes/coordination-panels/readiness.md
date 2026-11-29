<!-- devkit-stage readiness result=passed attempt=19 commit=d2379a81083d395f35c867632f64fce9a1eb7a42 -->
# Readiness review: coordination-panels

Round 19, on HEAD `d2379a81` (the plan revision of attempt 14; phases 1 to 4 implemented, phase 5
remaining). Read: the whole package as it stands, `git diff b0f7134f HEAD` of the change's files (no
product file changed since attempt 18), tasks 5.1 to 5.9 and 6.x, D-4, D-5, D-6, D-11, D-12 and D-15 with
particular care, the devkit-panel spec delta's status requirement, and in the code `panel.test.tsx`
(every `test(` and every branch setup), its `world` harness, `register.tsx`'s presses and status text,
`rows.tsx`'s `Action`, the builders' presses, the fixtures, and the anchors task 5.3 names. No suite file
and no panel test was run (the conductor's phase 4 gate runs in this worktree); `python3
scripts/check.py` ("all checks passed") and `python3 scripts/gen-catalog.py --check` (exit 0) were run on
HEAD. The caller's message gave facts only and suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 5)

## 2. Scope validation
Classification: correct. The revision adds a test-fate table, a harness step, one D-12 clause with its
scenario, and names files and anchors; no new behaviour beyond what D-4 already stated (a failed state
read draws the change panel's failed-read line). No findings.

## 3. Proposal review
No findings (header refresh only).

## 4. Design review
Re-derived on HEAD:
- D-15's new table is complete. `panel.test.tsx` holds 65 `test(` definitions (67 matches, two are
  `RegExp.test` calls at `:472`, `:858`). The only branch setups are `onFeat` (`:870-874`, used at `:891`,
  `:900`, `:908`, `:925`, `:941`, `:956`, `:966`, `:980`, `:999`) and `w.branch` at `:989`, `:1000`, `:1009`:
  eleven cases, the table's 2 changed + 9 unchanged, and 65 - 11 = 54 on `main` (the default
  `branch: ok('main\n')`, `:117`).
- Each fate holds against D-4 and D-6: `:906` asserts no flow-check (`:917`) and no `proposal.md`
  (`:918`), which the change panel shown first would break, and the press it gains exists
  (`change-panel.ts:183`, key `roadmap`, action `{ kind: 'roadmap' }`); D-6 gives "› Roadmap" no read, so
  the "two state reads over the open and the refresh" count is determined. `:936` reads a roadmap line
  through the bare `status`, so `status roadmap` is the right fix. `:931` and `:950` count only
  `change-loop.mjs` runs (`stateRuns`, `:233`), so a flow-check run does not move them, and `:939`'s
  hold is on `change-loop.mjs` only, so the shown change's flow-check after its state stays under 4.
  `:954`: D-4 (`:241`) starts no step-3 read on `root: null`. `:964`: D-11 #1 (`design.md:429`) drops the
  phase part on a failed read whichever of `change`/`own` the band reads.
- The harness step is grounded: `process.run` denies unknown commands (`panel.test.tsx:166`);
  `fixtures/flow.ts` exports `FLOW_NOT_APPLICABLE_STDOUT` (`:412`) and `FLOW_NOT_APPLICABLE_STDOUT_EN`
  (`:1204`); `fixtures/proposal.ts` exports `PROPOSAL_TEXT` (`:5`).
- The "texts phase 5 changes" paragraph: `panel.test.tsx:348` checks only the registered names; no test
  file names `argumentHint`; `:1039` and `:1049` run on `main`; `README.md:14` is the `devkit-panel`
  row and `docs/conventions.md:23` the `panel` row; `plugins/openspec/hooks/test-suite.test.mjs:863` names
  the README path only. All confirmed.
- D-12's new clause agrees with D-4 step 3 and with the new spec scenario "A failed read of the shown
  change".
- 5.2's named files: `rows.tsx:19`'s `Action` has no id-carrying kind today and `roadmap-panel.ts` gives
  in-progress lines no press; no `screens.test.tsx` case compares a whole in-progress row (the press
  checks are by field, `:262` by text), so adding the press breaks no existing case. `register.tsx` has no
  `ui.close` hook yet and its `pressed` (`:187-192`) handles `refresh`, `unfold`, `help`, as 5.2 implies.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors. No findings.

## 6. Tasks review
- Task 5.1 now names every affected case with fate, invariant, layer and suite, plus a rule for a missed
  case; the harness step comes first. Task 5.2 names `rows.tsx`, `roadmap-panel.ts` and the `ui.close`
  hook. Task 5.4's anchors match HEAD as attempt 18 listed them.
- Gate parts that can be run here: `check.py` and `gen-catalog.py --check` pass on HEAD; the panel test
  and `--own-files` are the conductor's (running now), not re-run.
- release.md unchanged; no task bumps a version or numbers the record.
- Low notes in 10.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a failed state read of the shown session's change keeps `change.phases` from the last good
   answer (D-4's "keeps the last good answer"). Impact: the band shows the phase part D-11 #1 drops.
   Prevention: `panel.test.tsx:975` pins it and stays unchanged; drop phases on the failed read.
2. Cause: the back-link press clears `detail` itself. Impact: Esc leaves the subject set. Prevention: 5.1
   now says the `ui.close` hook clears it, whatever raised it.
3. Cause: the harness answers flow-check in one language only. Impact: an English case draws Portuguese
   stage facts. Prevention: pick the capture by the argv's `--lang` (see 10).
4. Cause: "› Roadmap" made to start a read. Impact: `:906`'s two-read count fails. Prevention: D-6 gives
   that press no read.
5. Cause: an in-progress line press added on remote lines. Impact: D-6 violated. Prevention: 5.1's "a line
   on another machine has no press" case.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have: `tasks.md:14-16` lets an existing test change only where the table "Tests that
  pin the rules this change touches" says so, while the changed cases of 5.1 (D-15's second table) and
  of 5.4 (the task's list, `design.md:650-653`) sit outside it. The intent is clear from D-15; one clause
  ("or task 5.1's and 5.4's lists") removes the literal conflict.
- [ ] Low, Nice to have: `design.md:650-651` still cites 5.4's checks at the old anchors
  (`panel.test.tsx:290`, `:778`, `:852`, `screens.test.tsx:106`, `:168-179`, `:181-185`); task 5.4 has the
  HEAD ones (`:291`, `:779`, `:853`, `:118`, `:180-191`, `:193-197`).
- [ ] Low, Fix during implementation: `world` (`panel.test.tsx:109`) takes no language, so the
  flow-check answer of 5.1's harness step is chosen from the run's `--lang en` argv, which D-4 puts on
  every run.

## 11. Explicitly out of scope
- [ ] Esc itself (origin `person`), which the test engine cannot raise (D-15).
- [ ] The look on the desktop surface (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by the spec scenarios and the listed cases.
3. Are error behaviors defined? Yes, including a failed shown-change read under `status change|stage`.
4. Are edge cases covered? Yes; the cases D-6 alters are each listed.
5. Are dependencies clear? Yes: 5.1 (harness step first) before 5.2, then 5.3, 5.4 and the 5.9 gate.
6. Are contracts defined? Yes: the command words, the `Action` kind, the view, the host's `ui.close`.
7. Can two developers interpret this differently? Not in a way that changes behaviour.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; the residual risks in 8
    are each pinned by a listed case.

## 13. Final conclusion
- Can we start? Yes, phase 5.
- What must be fixed? Nothing mandatory; three Low notes.
- Main risk if ignored? The literal test rule at `tasks.md:14-16` read against 5.1's list; D-15 settles it.
