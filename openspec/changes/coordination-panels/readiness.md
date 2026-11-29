<!-- devkit-stage readiness result=failed attempt=18 commit=b0f7134fb0496da66f29ca1819e757fe176b61ce -->
# Readiness review: coordination-panels

Round 18, on HEAD `b0f7134f` (phase 4 implemented: tasks 4.1 to 4.3 ticked, 4.9 open). Read: the whole
package as it stands, `git diff ba0c406a HEAD` of `tasks.md` and `approval.md`, tasks 5.1 to 5.4, D-4,
D-5, D-6, D-8, D-9, D-11, D-12, D-15 and D-16 with particular care, the devkit-panel spec delta's
status, close and read-only requirements, `register.tsx`, `band.tsx`, `rows.tsx`'s `Action`, the
builders' presses, every `test(` of `panel.test.tsx` that sets a change's branch, the host's `ui.close`
contract in the pack's generated types, and the test files that read the documents of task 5.3. No suite
file and no panel test was run (the caller's phase 4 gate is running in this worktree). The caller's
message gave facts only and suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no (phase 5; one mandatory fix, narrow)

## 2. Scope validation
Classification: correct. The one form edit since attempt 17 moves the second pane's `ui.close` hook from
task 4.2 to task 5.2, which adds no scope: D-6 already states the hook and D-15 already tests it through
the stage detail's back link. No findings.

## 3. Proposal review
No findings.

## 4. Design review
Re-derived on HEAD:
- The moved `ui.close` can be tested as the plan says. The host's `$.ui.close` doc ("Every close raises
  `ui.close`, `e.origin` naming whose it is: this call (`plugin`), the person's mark or key (`person`)",
  `plugins/panel/.claude-plugin/types/claude-code/index.d.ts`, the `close:` member near `:3110`, and
  `PaneCloseOrigin` at `:9602`) means a back-link press that calls `$.ui.close({ id: DETAIL })` raises the
  same hook Esc raises. The stage detail's back link already carries `{ kind: 'close' }`
  (`stage-detail.ts:71`, pinned at `screens.test.tsx:895`), and the harness records closes
  (`panel.test.tsx:200-204`). Today `register.tsx:181-192` has no `ui.close` hook and handles only the
  `refresh`, `unfold` and `help` presses, as the moved task implies.
- D-6's switches need a press on an in-progress line, which no builder emits yet: `rows.tsx:19`'s
  `Action` has no "show change" kind and `roadmap-panel.ts` gives in-progress lines no press. See 10.
- D-12 and the spec ("The status command and tool print the last read") agree on every word and on the
  bare command while the detail is open; `text.ts:336`, `:499` already hold `noChange` and `usage`.

## 5. Specs review
`openspec validate coordination-panels --type change --strict --no-interactive`: "Change
'coordination-panels' is valid", no errors. No findings.

## 6. Tasks review
- Blocker 1, below (tasks 5.1 and 5.2 against the phase 3 and 4 tests on a change's branch).
- Task 5.3's documents: the only test anchored to the end of the `ADRs:` line is
  `guard.test.mjs:2276-2280` (`\)$`), which the task names; the other readers of that line
  (`guard.test.mjs:1170`, `roadmap-loop-upfront-board.test.mjs:572`, `roadmap-loop-followups.test.mjs:160`,
  `:946`, `deliver-check-archive-summary.test.mjs:536`) use `includes` or unanchored matches. No test
  pins a sentence of `plugins/panel/README.md`, of the panel section of `docs/openspec-flow.md` or of the
  `README.md` row (searched for their distinctive phrases); `guard.test.mjs:626` pins the next heading,
  `Where the hooks act`, which the rewrite keeps. The scans that read every tracked file
  (`deliver-check-cli.test.mjs:633-645` `OLD_ORDER`, `test-suite.test.mjs:518-540`) are D-15's "passing" rows.
- Task 5.4's anchors drifted by phase 4 (see 10); its checks are named by test, value and commit.
- release.md: unchanged; no task bumps a version or numbers the record.

## 7. Omission detection
No findings beyond blocker 1.

## 8. Execution risks (top 5 failures)
1. Cause: D-6's first panel on a change's branch turns the existing branch tests' roadmap panel into the
   change panel. Impact: `panel.test.tsx:906` and `:936` fail, and the rule "an existing test changes only
   where the table says" forbids the fix. Prevention: blocker 1.
2. Cause: the harness's `process.run` denies any command it does not know (`panel.test.tsx:166`), and
   flow-check is one. Impact: every `onFeat` case draws a flow-check error once the change panel is shown
   first. Prevention: the world answers `flow-check.mjs` (a helper edit, named in blocker 1's correction).
3. Cause: the back-link press clears `detail` itself instead of letting the `ui.close` hook do it. Impact:
   the 5.1 case passes while Esc (origin `person`) leaves the subject set. Prevention: see 10.
4. Cause: the band reads `change` once the session's change is shown (`band.tsx:23`). Impact: a failed
   state read that keeps `change.phases` shows the phase part that D-11 #1 drops (`panel.test.tsx:975`).
   Prevention: the shown change's phases come from this read only, as `own`'s do (`register.tsx:122-125`).
5. Cause: the line press touches `rows.tsx` and `roadmap-panel.ts`, which 5.2 does not list. Impact: small,
   the implementer finds them. Prevention: see 10.

## 9. Mandatory fixes before implementation
- [ ] **1. High, Mandatory before implementation.** `tasks.md` task 5.1 (`:262-291`) and 5.2
  (`:292-297`), with design.md D-15 (`:679-706`, the table, or a list in the task as 5.4 does for the
  checks phase 3 wrote). Task 5.2 implements D-6's first panel: a session whose branch has a change
  folder starts on that change's panel, which reads flow-check and `proposal.md` (D-4 step 3, first
  bullet). Two existing cases, written in phases 3 and 4, assume the roadmap panel is shown on such a
  branch without any switch, which cannot happen once 5.2 lands:
  - `panel.test.tsx:906` "D-4 step 3 the session's change behind the roadmap panel": after `onFeat` and
    the open it asserts no `flow-check.mjs` run (`:917`) and no `proposal.md` read (`:918`); with the
    change panel shown first both happen.
  - `panel.test.tsx:923`, its check at `:936`: `after(await statusLines($), '◐ feat · 1 de 2 etapas ›')`
    reads a roadmap panel line from the bare `/devkit-panel status`, which then prints the change panel.
  Neither the D-15 table nor any phase 5 task names them, and the rule at `tasks.md:15-17` allows an
  existing test to change only where the table says **changed** or **retired**, so the implementer cannot
  make the gate green without breaking the plan's own rule or guessing the new form. The other `onFeat`
  cases (`:889`, `:898`, `:954`, `:964`, `:978`, `:999`) keep their assertions but now run with the change
  panel shown (the band reading `change`, D-5), and the harness at `:153-170` denies `flow-check.mjs`.
  Smallest correction: name in task 5.1 (or as rows of D-15's table) `:906` as changed (it first presses
  "› Roadmap", so it is the 5.1 case "a session on a change's branch switched to the roadmap panel"; or 5.1
  drops that case as duplicate), `:936` as changed (reads `/devkit-panel status roadmap`, or presses
  "› Roadmap" first), each with its invariant, layer `register.tsx` through the mod harness and suite
  `plugin test plugins/panel`; state that `:889`, `:898`, `:954`, `:964`, `:978`, `:999` stay unchanged and
  must pass with the change panel shown first; and say the harness's `process.run` gains a
  `flow-check.mjs` answer (a capture of `fixtures/flow.ts`).

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation: task 5.2 lists only `register.tsx`, but a press on an in-progress
  line needs a new `Action` kind carrying the id (`rows.tsx:19`) and the press on the line in
  `roadmap-panel.ts`. Smallest correction: name both files in 5.2. (`screens.test.tsx:262` "no press" on a
  remote line checks only its text; 5.1's register case covers the press.)
- [ ] Low, Fix during implementation: task 5.1's back-link case proves the D-6 hook only if the press
  calls `$.ui.close` and the hook, not the press handler, clears `detail`. Smallest correction: say so in
  5.1 ("the press calls `$.ui.close({ id: 'devkit-panel-detail' })`; the subject is cleared by the
  `ui.close` hook, whatever its origin").
- [ ] Low, Nice to have: D-12 (`:450-452`) says `change` prints `Nenhuma change lida.` when "nothing was
  read" for the shown change, while D-4 (`:241-243`) has a change panel whose state read failed draw its
  failed-read line, and a stage detail opened on it show the same line. A shown change whose first state
  read failed could print either. Smallest correction: one clause in D-12 (for example: a failed read
  prints the panel with its failed-read line; only no answer and no failure prints the no-change line).
- [ ] Low, Nice to have: task 5.4's line numbers are at `f4e817e7` and phase 4 moved them: at HEAD
  `panel.test.tsx:291` (`COUNT_LINES`), test `:773` with its check `:779`, test `:843` with `:853`;
  `screens.test.tsx` test `:113` with `:118`, `:180-191`, `:193-197`; `model.test.tsx:416-417`;
  `screens.test.tsx:95-97`; `panel.test.tsx:723`, `:757`. Every check is also named by test and value, so
  the implementer cannot miss one.
- [ ] Low, Nice to have: task 5.1 says it replaces `AC-9 band-shows-conducted-change` `:1805`, which task 1.5
  already removed; and task 5.3's "`devkit-panel` row" of `docs/conventions.md` is the `panel` row at `:23`.

## 11. Explicitly out of scope
- [ ] Esc itself (origin `person`), which the test engine cannot raise (D-15); the spec scenario "Esc"
  rests on the host's documented close and the hook's test through the back link.
- [ ] The look on the desktop surface (AC-17's follow-up line).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by the spec scenarios and the listed cases.
3. Are error behaviors defined? Yes, with one Low gap (a failed shown-change read under `status change`).
4. Are edge cases covered? Yes, except the existing tests whose precondition D-6 removes (blocker 1).
5. Are dependencies clear? Yes: 5.1 before 5.2, then 5.3, 5.4 and the 5.9 gate.
6. Are contracts defined? Yes: the command words, the view, the host's `ui.close`.
7. Can two developers interpret this differently? Yes, on `panel.test.tsx:906` and `:936`: fix them,
   delete them, or leave the gate red.
8. Are any decisions implicit instead of written? The fate of those two tests.
9. Do the tasks fully deliver the intended outcome? Yes, once blocker 1 is written.
10. What will be discovered too late if implementation starts now? Two red cases in 5.2's own run that the
    plan's test rule forbids fixing.

## 13. Final conclusion
- Can we start? Not yet; one narrow plan edit.
- What must be fixed? Blocker 1: name `panel.test.tsx:906` and `:936` as changed (and the harness's
  flow-check answer) in task 5.1 or D-15.
- Main risk if ignored? Phase 5's gate goes red on tests the plan does not allow the implementer to change.
