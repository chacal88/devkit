<!-- devkit-stage tasks result=passed attempt=27 commit=ebefdde142e1519d66709fdd01547423dfc317ac -->
# Tasks

Change: `coordination-panels` · Date: 2026-11-29 · Owner: Kaue (chacal88) · Plan: [proposal.md](proposal.md),
[design.md](design.md) (D-n below), [specs/](specs/), `ADR 0042`
(`docs/adr/0042-coordination-panels.md`). Plan base `100d2730`; revised at `e8caf4fa` (origin/main `1ec70d1e`
merged in `84451766`) after readiness attempt 1; origin/main `e1a8a7b7` (train 31,
`round-29-link-and-criteria-fixes`, ADR 0040) merged after phase 5; the head of `git-seam-tests`
(`a948641f`, pull request 204) stacked on it in `a415a994`, then its updated head `1f40885e` (ADR 0041,
numbered by hand) merged in `fee40503`, the evidence gate and phase 6's runs taken on that stacked head; pull
request 204 has since landed on main with train 33 (`1a1994d0`), merged into the branch in `7c42e09b`.

Rules for every phase. Test first: each phase's test task comes before its code tasks, its new tests fail
on the code as the phase finds it, and that failing run is saved to
`openspec/changes/coordination-panels/proof/red-<phase>.txt` (the bundled binary's `plugin test
plugins/panel` output for `.test.tsx` files, `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`
for the node test); that run is the task's check, never a gate. A test lands with one case per condition
of the guard it covers, negatives included (D-15). An existing test changes only where one of design.md's tables
says **changed** or **retired**: D-15's "Tests that pin the rules this change touches", "The first panel and
the cases written before it" and "The checks of a `file://` link or a `link` field", D-19's "Tests and
readers that pin flow-check's JSON", or a task that names the check (5.4, 5.5), and the commit message
names its invariant, its layer and its suite. A task that adds or moves a test or a script under a suite
folder edits `scripts/test-map.json` in the same commit. The panel's binary is
`"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")"`,
named so in every gate. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers the
record: `release.md` states the release and the delivery writes it at the merge. The one exception: the
record is numbered `ADR 0042` by hand on the coordinator's order of 2026-11-29 (proposal.md, "The record's
number, an exception": a join that numbers an ADR rewrites its citations inside the change's folder, and the
train's CI refuses that commit; the exception ends with `train-ci-citation-allowlist`), so the delivery
numbers nothing for it. No new file names
`/conduct`. End every task with `git status --short`, leaving no scratch file.

| AC | Tasks |
|---|---|
| AC-1 | 3.1, 3.2, 5.4, 6.1 |
| AC-2 | 2.2, 2.3, 3.1, 3.2, 5.4, 6.1 |
| AC-3 | 1.2, 1.3, 3.1, 3.2, 6.1 |
| AC-4 | 1.2, 1.3, 1.4, 5.9c, 5.9e, 7.1, 7.9 |
| AC-5 | 4.1, 4.2, 5.1, 5.2, 6.1 |
| AC-6 | 4.1, 4.2, 5.1, 5.2, 6.1 |
| AC-7 | 4.1, 4.2, 6.1, 7.2, 7.9 |
| AC-8 | 3.1, 3.2, 5.1, 5.2, 6.1 |
| AC-9 | 1.5, 1.6, 5.1, 5.2, 6.1 |
| AC-10 | 1.6c, 2.2, 2.3, 3.1, 3.2 |
| AC-11 | 5.1, 5.2 |
| AC-12 | 1.5, 1.6, 1.6c, 4.1, 4.2, 4.3, 5.1, 5.2, 5.7d, 5.7e, 5.9c, 6.1 |
| AC-13 | 1.5, 1.6, 1.6b, 1.6c, 1.6d, 1.7, 5.7c, 5.7d, 5.7e, 6.1, 6.2 (the 15 s bound of D-12) |
| AC-14 | 5.1, 5.2, 6.1 |
| AC-15 | 1.5, 1.6, 2.2, 3.1, 3.2 |
| AC-16 | 2.2, 3.1, 4.1, 4.3, 5.1, 5.5, 6.2 |
| AC-17 | 1.7, 5.1, 5.2, 6.1, 6.2 |
| AC-18 | 5.7, 5.7b, 5.8, 6.1 |

## 1. The JSON board and a first live render of the new pane

- [x] 1.1 Before this task the coordinating session commits the plan files (this folder and
  `docs/adr/0042-coordination-panels.md`). `1ec70d1e` is already merged (`84451766`); when
  `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing more is merged; otherwise run
  `git merge --no-ff origin/main`, resolving nothing by hand outside `openspec/`, and re-read what it
  brought against design.md as below. Re-read design.md's Context against the merged
  tree: `git grep -n "function boardRows\|function boardOf\|function statusCmd\|function collectRoadmap" -- plugins/openspec/hooks/roadmap-loop.mjs`,
  `git diff 100d2730 HEAD --stat -- plugins scripts`; a function or test that is not where the design says
  stops the phase for a plan revision (CLAUDE.md). Run the binary's `plugin test --help` and check it
  prints `Run a mod's tests` (else the one `-p "ok" --max-turns 1 --model haiku` run of `CONTRIBUTING.md`).
  Done when the ancestor check exits 0, the greps match, and `openspec validate coordination-panels --type change --strict` passes.
- [x] 1.2 Create `plugins/openspec/hooks/roadmap-board.test.mjs` with T-1 to T-20 of D-15 (T-21 lands in
  5.3), its header naming the invariant (one placing of the lines for both boards; the JSON board's
  fields), the layer (`boardPlaces`, `boardJsonOf` and `status --board` through `RL.main`) and the suite
  (`roadmap-board`). T-9's golden text is `boardOf` on its worlds at the plan base, written into the test
  before 1.3. In the same commit edit `scripts/test-map.json`: add the file to
  `files["plugins/openspec/hooks/roadmap-loop.mjs"]`, `direct["plugins/openspec/hooks/roadmap-loop.mjs"]` and
  `files["plugins/panel/"]` (D-15, "Map edits"). Done when the red run is in `proof/red-1.txt`, T-9's
  golden case passes on the base and the others fail, and `python3 scripts/check.py` passes.
- [x] 1.3 Implement D-1 and D-2 in `plugins/openspec/hooks/roadmap-loop.mjs`: `boardPlaces`, `boardRows`
  built on it, `boardJsonOf`, `collectRoadmap`'s `withDates`, `statusCmd`'s `--board` (with `--json` the
  usage error) and `[--board]` in `USAGE`'s `status` part. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs`
  passes, T-20 excepted (its fixture comes in 1.4).
- [x] 1.4 Run `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` in this worktree
  (the merged tree's six roadmaps: `openspec/roadmap.md` and `openspec/roadmaps/{compozy,coordinator,panels,suite,train}.md`),
  timing it, and commit its stdout as `plugins/panel/hooks/fixtures/board.ts`
  (`export const BOARD_STDOUT = String.raw` and the output in one template literal; no home path in it).
  Add the `status --board` sentence to the roadmap section of `docs/openspec-flow.md` (after the
  `/devkit status` paragraph: the JSON form, its `version` 1, its groups, what reads it), grepping the test
  files for the sentences around it first. Record the run's time and the roadmap count in
  `proof/board-timing.txt`. The time is the input of D-12's refresh bound (at most 15 s on the six roadmaps
  with the 1-minute load average below the core count, the coordinator's decision of 2026-11-29), which
  tasks 1.7 and 6.1 measure on the whole refresh; the cut of D-18 is task 1.6b.
  Done when T-20 passes, the time is recorded (80.8 s at the tick), the fixture holds six boards, and
  `python3 scripts/check.py` passes.
- [x] 1.5 Rewrite `plugins/panel/hooks/panel.test.tsx` for the new wiring (D-15): retire the old-pane
  groups the table marks retired, and change the ones it marks changed for this phase (`D4`, `D4, D6`,
  `D5`, `AC-11 read-only-kept`, the two band-passes cases), each group named in the commit message by its
  real name with its invariant, layer `register.tsx` through the mod harness, suite
  `plugin test plugins/panel`; the `AC-9 band-shows-conducted-change` cases (`:1805`, `:1830`, `:1881`)
  are removed here and replaced in 3.1 and 5.1, as the table says; keep the harness; add the cases: outside a devkit project one line and no process; a devkit project with no scripts folder one
  line; the processes run on open with their argv and `--lang` of the `language` option (pt-BR default,
  en), the board and the listing only for the roadmap panel; no `conduct-check`, `deliver-check`,
  `$.tool.call`, `$.prompt.*` or `$.session.messages`; the refresh rule of D-12 (open, Refresh, a
  main-loop turn end and the 5-minute tick each read while open; none while closed; none at session
  start; none for a subagent's turn; two triggers make one read); the 15-minute pause after a rate-limit
  line in stdout, stderr or an error, its footer line and the read after it; a board read past its time
  limit and a failed states read, each keeping its last good answer drawn under its line while the other
  read's answer stays, and with no earlier answer only the line; a version 2 answer and the
  board's usage error each one line; the band passing to the engine outside a devkit project and under a
  survey; the skeleton's lines. Done when the red run is in `proof/red-1.txt` (appended) and
  `report.test.tsx` still passes under the binary.
- [x] 1.6 Create `plugins/panel/hooks/reads.ts` (D-4), `lines.ts` (the moves of D-3, with `detail.ts` and
  `report.ts` re-exporting), `look.ts` (the palette moved from `pane.tsx`, which imports it), and rewrite
  `plugins/panel/hooks/register.tsx` (D-5, D-12): the registrations, the atoms with the `panels-1` shape,
  the reads, the refresh rule, the band's not-read line, and a skeleton screen of one line per board
  (`<name> · <archived> de <total>`), one line with the number of states read (since 1.6c, one
  `state --change` answer per in-progress id; first built on the listing), and the footer. It imports
  none of `pane.tsx`, `commands.ts`, `conducted.ts`, `detail.ts`, `steps.ts`, `report.ts`, `sessions.ts`.
  Done when the binary's `plugin test plugins/panel` passes and `git grep -n "from './\(pane\|commands\|conducted\|detail\|steps\|report\|sessions\)'" -- plugins/panel/hooks/register.tsx` prints nothing.
- [x] 1.6b The board's shared reads of D-18, done in the working tree by the coordinator's order before
  this revision: `sharedReads`, `askMachines`, and the `shared` and `phases` options of `collectRoadmap` in
  `plugins/openspec/hooks/roadmap-loop.mjs`, `statusBoard` passing `wheres: 'none'` with `phases: true`,
  T-18b in `roadmap-board.test.mjs`, and the second measurement in `proof/board-timing.txt` (6.36 s and
  6.6 s). No file moves, so `scripts/test-map.json` does not change. The coordinating session reads
  `git diff -- plugins/openspec/hooks/` against D-18 and ticks this task; nothing else is done here. Done
  when T-9's golden text, T-18b and T-20 pass and
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs`
  passes.
- [x] 1.6c The per-change state reads of D-4. First add to `plugins/panel/hooks/panel.test.tsx` (its red run
  appended to `proof/red-1.txt`), replacing 1.5's listing cases: one `change-loop.mjs state --change <id>
  --lang <l>` process per id of the boards' `groups.inProgress`, after the board lands; none for a line
  whose `machine` is set; each id once when it is on two boards (the shown or session's change read once when it is also in
  progress is 4.1's case, with the branch read of 2.3); never more than 4 processes at once; none when the board read fails;
  a failed or timed-out state read keeps that change's last good state, or with none only its error line naming the change, while the
  other states stay (the line without dots, stage count or who-acts text and the acting count with a
  stuck line and a line never read, D-13, are 3.1's cases, with the screen of 3.2); no argv anywhere that is `state` without `--change`. Then
  change `plugins/panel/hooks/reads.ts` and `register.tsx` from the listing to those reads (online, no
  `--offline`, D-4) and the view's `states` to `{ <id>: entry }` (D-5). Done when the binary's
  `plugin test plugins/panel` passes and
  `git grep -n -e "'--offline'" -- plugins/panel/hooks/reads.ts plugins/panel/hooks/register.tsx` prints nothing.
- [x] 1.6d Write T-18b's third case in `plugins/openspec/hooks/roadmap-board.test.mjs` (D-15, D-18): with
  neither `shared` nor `phases`, `collectRoadmap` makes the same calls through the injected `gh` and returns
  the same facts as before those options (compared with a call that passes neither on the same world, and
  with the `wheres: 'board'` path giving its `phaseTotals` and where-texts). It is a guard test of
  today's behaviour, so it passes on the tree; its name says so. No file moves, so `scripts/test-map.json`
  does not change. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` passes with the case in it.
- [x] 1.7 Conductor: the first live render on the real host, headless (D-17). In this change's worktree
  start one session of the bundled binary, `-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku`,
  send `/devkit-panel`, then `/devkit-panel status` until its footer reads that the read landed, and close
  the input; record in `proof/live-skeleton.md` the skeleton's lines, the stream's events whole, the refresh time
  from the timestamps of the event carrying `/devkit-panel` and of the first event saying the read landed,
  with `uptime` and `sysctl -n hw.ncpu` at the start (D-12's bound: at most 15 s with the 1-minute load
  average below the core count), whether the headless pane counts as open, and any host refusal. Then find how `en`
  reaches the pack headless (D-17, "Both languages": the settings key the host writes for the plugin's
  `language` option, the settings file restored after) and prove it with the English not-read line of
  `-p "/devkit-panel status" --settings <file> --plugin-dir <this worktree>/plugins/panel --max-turns 1 --model haiku`.
  A host rule the plan did not foresee or no headless way to set `en` stops the phase and goes back to
  the coordinator. A refresh above 15 s is run once more on a calmer machine (no suite running, a lower
  load average); a second miss stops the phase and goes to the coordinator with the numbers. Done when the file
  holds the run, the time and the `en` key.
- [x] 1.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  exits 0; AC-3, AC-4, AC-9, AC-12, AC-13, AC-15, AC-17 (skeleton).

## 2. The panel model and its parsers

- [x] 2.1 Capture the fixtures from real output (D-3): `fixtures/state.ts` (one `state --change <id>
  --lang pt-BR` answer per in-progress id of `fixtures/board.ts`'s six boards on the merged tree, keyed by
  id as the view holds them, D-5, among them one change with `stages` and, when the tree has one, one with
  no `stages`; every `root` rewritten to `/w/<name>`), `fixtures/flow.ts` (`flow-check.mjs <id> --json --lang pt-BR` of the same change, and one
  of a change with a not-applicable stage), `fixtures/phases.ts` (a real `tasks.md` with an open phase and
  a ticked `Gate:` task, from a change of this repository) and `fixtures/config.ts` (this repository's
  `openspec/config.yaml` and one with `tests.e2e` and `delivery.model: two-prs`). Done when
  `git grep -n "/Users/" -- plugins/panel/hooks/fixtures` prints nothing.
- [x] 2.2 Create `plugins/panel/hooks/model.test.tsx` with D-15's model cases (each parser with version 1,
  2 and broken JSON; `whoActs` per state and a missing entry; `stageCount` and `stageMarks` at the first,
  a middle and the last stage and with no `stages`; `actingCount` with an id on two boards; `archivedCut`
  at 0, 20 and 21; `readPhases`; `readProject` per key present and absent; `changeOfBranch` per case;
  `inlineTitle`; the label tables' keys equal and no value empty), and D-15's edge cases: `inProgressSum`,
  `archivedSum` and `totalSum` on one board, on the six boards of `fixtures/board.ts` (the default with
  nothing in progress) and with an id on two boards, one case per sum; `readPhases` on an empty and a
  whitespace-only text, checkbox and `## N.` lines inside a fence, a tilde fence, an unclosed fence and a
  fence closed by a longer run; `readProject` on an empty text, a non-YAML text, an unclosed quote, a
  mapping where a word is expected, a block scalar and a trailing comment. Done when the red run is in
  `proof/red-2.txt`.
- [x] 2.3 Implement `plugins/panel/hooks/model.ts`, `phases.ts` (importing `SECTION_RE` and `TASK_RE` from
  `grammar.ts`), `text.ts` (the `PanelText` type and both tables, the keys D-7 to D-11 name),
  `readProject` and `changeOfBranch` in `project.ts`, and the new view's types in `types/index.d.ts` (the
  old ones marked as the old pane's). Done when the binary's `plugin test plugins/panel` passes and
  `python3 scripts/check.py` passes (`check_panel_parity` included).
- [x] 2.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  exits 0; AC-2, AC-10, AC-15, AC-16 (model).

## 3. The roadmap panel and the band

- [x] 3.1 Create `plugins/panel/hooks/screens.test.tsx` with the roadmap panel's and the band's cases of
  D-15 (every element of D-7 and D-11 from the fixtures, each conditional branch, both languages), and add
  to `panel.test.tsx`: the rendered tree has the Now box as a Box with `backgroundColor`, the wagons as
  chips in a wrapping row, dividers as spacing and no glyph run sized to a column count; the band's line
  for a session on a change's branch (its phase and task counts from that change's own `tasks.md`, read on
  every refresh with the roadmap panel shown too, from `own` of D-5, D-4 step 3's second bullet, with no
  `flow-check` and no `proposal.md` read for it) and for one that is not, and its before-any-read line, in both
  languages (replacing the `AC-9 band-shows-conducted-change` cases `:1830` and `:1881`); the
  several-boards rule of D-13 on `fixtures/board.ts`: the Now box drawn once above the first board with
  every board's counts, the band's roadmap line with the sums (not `0`), each board's own count line; the
  waiting-for-owner count and its first change of D-13, with the spec scenario "A stuck line and a line
  never read" as one case (two waiting, the never-read line counting for nobody, the box naming the stuck
  line of `default` with the board's reason), plus an in-progress line before a stuck line on the same
  board, each with its own reason. Done when the red run is in `proof/red-3.txt`.
  Moved here from 1.6c: an in-progress line whose state was never read is drawn without dots, stage count or who-acts text.
- [x] 3.2 Implement `plugins/panel/hooks/rows.tsx`, `roadmap-panel.ts` and `band.tsx`, and draw them from
  `register.tsx` in place of the skeleton (D-5, D-7, D-11). Done when the binary's
  `plugin test plugins/panel` passes.
- [x] 3.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  exits 0; AC-1, AC-2, AC-3, AC-8, AC-10, AC-15, AC-16 (roadmap panel and band).

## 4. The change panel, the stage detail and the help panel

- [x] 4.1 Add to `screens.test.tsx` the change panel's, stage detail's and help panel's cases of D-15
  (every element of D-8, D-9 and D-10 as their builders `changeRows`, `stageRows` and `helpRows` draw them
  from the fixtures, each conditional branch, both languages, and D-8's and D-9's "as built" rules), and
  to `panel.test.tsx` only what phase 4's `register.tsx` can reach without a shown change panel: "› Como
  usar" on the roadmap panel opens the help panel in the second pane (`devkit-panel-detail`, with `focus`
  and `closeOnEscape`) only on that press, and no refresh, tick or render opens it; the band's change line
  reads `change` when the session's change is shown and `own` otherwise (D-5, D-11 #1), and a failed
  state read of the session's change not shown draws the band's line without the phase and task part.
  Moved here from 1.6c: the shown or the session's change is read once on a refresh when it is also in the
  boards' `groups.inProgress`. The cases that need a change panel drawn by `register.tsx` (D-6's first
  panel and the press on a line, both task 5.2's) are task 5.1's. Done when the red run is in
  `proof/red-4.txt`.
- [x] 4.2 Implement `plugins/panel/hooks/change-panel.ts`, `stage-detail.ts` and `help-panel.ts` (the
  builders), the help panel's second pane in `register.tsx` (the `devkit-panel-detail` pane; the
  `ui.close` hook is task 5.2's, for a close the person raises; the back link's press is tested in 5.1), and the band's `change` or `own` reading. Done when the binary's
  `plugin test plugins/panel` passes.
- [x] 4.3 The stage titles and reasons in the panel's language (the coordinator's decision of
  2026-11-29, design.md D-19, the `change-stages` delta). Test first in
  `plugins/openspec/hooks/flow-check.test.mjs` (red run saved to `proof/red-4.txt`, appended): with
  `--json --lang pt-BR` each stage's `titleText` is the script's Portuguese title (`Requisitos (grill)`)
  and its `reasonText` the Portuguese sentence of its `reasonCode` (a stage title inside it in Portuguese),
  and `next.reasonText` likewise; with `--lang en`, and for a stage whose `flow.json` title has no
  `pt-BR`, `titleText` is the English one; `title` and `reason` stay English and unchanged; `computeFlow`'s
  report has neither field. Change the three checks of that file D-19 names (`:1300`, `:1301`, `:1302`),
  each named in the commit message with its invariant, layer (the CLI's JSON) and suite (`flow-check`).
  Then add `inLanguage(report, flow, lang)` to `plugins/openspec/hooks/flow-check.mjs` and call it on the
  `--json` path only. Then recapture `plugins/panel/hooks/fixtures/flow.ts`: each of task 2.1's two changes
  twice back to back, `FLOW_STDOUT` and `FLOW_NOT_APPLICABLE_STDOUT` with `--lang pt-BR`, `FLOW_STDOUT_EN`
  and `FLOW_NOT_APPLICABLE_STDOUT_EN` with `--lang en`, roots rewritten to `/w/<name>`. Make `parseFlow` in
  `model.ts` fold the fields: the parsed stage's `title` and `reason` (and `next.reason`) are `titleText`
  and `reasonText` when present, else the old fields, so `plugins/panel/types/index.d.ts` gains no field;
  prove the fallback with one `parseFlow` case on an answer with `titleText` and `reasonText` removed. Change
  the existing panel checks D-19's table names, each in the commit message with its invariant, layer and
  suite (`plugin test plugins/panel`): `model.test.tsx:112-122` (the title `Proposta`, the proposal's
  attempt read from the fixture's own JSON instead of the literal `8`) and `:128-131` (the not-applicable
  reason the fixture's own `reasonText`, plus an English case on the `_EN` capture); in `screens.test.tsx`, by D-19's
  table, which lists all 68 of its cases that reach a capture or `parseFlow`'s output (followed through
  `changeView`, `flowWith`, `changeText`, `stageText`, `unreadView`, `unreadLines`): the 13 whose pt-BR text
  changes (`:554-564`, `:591-609`, `:618-628`, `:630-635`, `:645-648`, `:702-714`, `:725-733` pt part,
  `:735-743`, `:745-750`, `:799-803`, `:876-881` pt part, `:970-976`, `:978-988`) take the pt-BR capture's
  own titles, reasons and agent labels; the English renders D-19 lists (21 cases and the English parts of `:725-733` and `:876-881`) move to the `_EN` capture with
  their expectations unchanged; the 34 others stay unchanged. The rule, for any case the list missed: a
  pt-BR case reads the pt-BR capture and expects that capture's own `titleText` and `reasonText` (as
  folded by `parseFlow`); an English case reads the `_EN` capture; no case renders one language over the
  other's capture (a case with both languages renders each over its own). To carry it, `changeView` takes
  the language (default `pt-BR`) and picks `FLOW_NOT_APPLICABLE_STDOUT` or `_EN`, and `flowWith` takes the
  matching base. `version-pin.test.mjs:169-172`, `:375` stay unchanged. Draw
  them where D-19 says (stage rows, the Now box's `Depois:` names, the agents' stage
  labels, the stage detail's title, a not-applicable stage's fact, the stage detail's next reason), with
  new `screens.test.tsx` cases on the pt-BR captures, the English ones on the `_EN` captures. No file moves, so `scripts/test-map.json` does not change.
  Done when `node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/stage-models-spend.test.mjs plugins/openspec/hooks/version-pin.test.mjs`
  and the binary's `plugin test plugins/panel` pass.
- [x] 4.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
  exits 0; AC-5, AC-6, AC-7, AC-12, AC-16 (change panel, detail and help as builders, the help panel's
  second pane, the band, the stage titles in the panel's language).

## 5. Which panel a session sees, the switches, the text form and the documents

- [x] 5.1 First, the harness step (in `panel.test.tsx`'s `world`, before any new case): for a session on a
  change's branch the mod harness answers `flow-check.mjs <id> --json` from `fixtures/flow.ts`
  (`FLOW_NOT_APPLICABLE_STDOUT`, or its `_EN` capture when the pack's language is `en`), where it now
  refuses it as an unexpected command (`:153-170`), and `onFeat` also puts a `proposal.md` (the
  `fixtures/proposal.ts` text) beside `feat`'s `tasks.md`. Then the existing cases that put the session on a
  change's branch, every one of the file's 65 `test(` read for its branch setup (`onFeat` or `w.branch`) at
  `b0f7134f`, each with its fate under D-6's first panel (invariant as named, layer `register.tsx` through
  the mod harness, suite `plugin test plugins/panel`), D-15's table "The first panel and the cases written
  before it":
  - **changed** `:906` "D-4 step 3 the session's change behind the roadmap panel": it presses
    "› Roadmap" before its refresh and checks the reads after that press only (two `feat` state reads
    over the open and the refresh, its `tasks.md` read on each, no `flow-check.mjs` and no `proposal.md`
    after the press); invariant: behind the roadmap panel the session's change gets its state and
    `tasks.md` only. It is the "switched to the roadmap panel" case of this task, so that case is not
    written twice.
  - **changed** `:923` "D-4 step 1 the session's change is read with the board…": its check at `:936`
    reads `/devkit-panel status roadmap` instead of the bare `status` (which now prints the change panel);
    invariant: the session's change is read with the board and once when it is also in progress.
  - **unchanged**, and they must pass with the change panel shown first: `:889` and `:898` (the band's
    change line, now from `change`, D-5), `:939` (the cap of 4 still holds with the shown change's
    flow-check after its state), `:954` (no root: no step-3 read at all), `:964` and `:978` (the band after
    a failed state read, with and without an earlier answer).
  - **unchanged**, no change panel: `:987` (a branch with no change folder), `:997` (a branch read that
    exits non-zero), `:1007` (a failed branch read), and the other 54 cases (the session on `main`).
  The rule for a case this list missed: a session on a change's branch opens on that change's panel; a
  case that checks the roadmap panel's lines or its reads presses "› Roadmap" first or reads
  `/devkit-panel status roadmap`; a case that checks only the band or reads both panels make stays. Then
  add to `panel.test.tsx`: the first panel by the session's branch for each case of D-6 (a change
  folder, `main`, a detached head, a branch with no folder, a failed branch read); a press on an
  in-progress line shows that change's panel and "› Roadmap" the roadmap panel, with no tool call; a line
  on another machine has no press; the band's button opens the pane when closed and leaves it open when
  open, nothing else (the old pane's toggle to `Fechar painel`, whose test task 1.5 removed, does not come
  back); `/devkit-panel` toggles; `/devkit-panel status` and the tool print the shown
  screen's text from the last read, or the not-read line, and run no process; `/devkit-panel status`
  with `roadmap`, `change`, `stage` and `help` prints that screen, switching nothing, `change` and `stage`
  with no change read print the no-change line, and so do they with the roadmap panel shown in a session
  on a change's branch (D-12); with the shown change's state read failed they print the change panel's
  failed-read line, and `stage` the same line (D-12), an unknown word prints the usage line, a screen word
  before any read prints the not-read line, and the bare `status` while the second pane shows the stage
  detail prints the main pane's screen (D-12); the read-only sweep of the
  spec (session start, open, turn end, tick, every press and link of the five screens: no `prompt.fill`,
  `prompt.submit`, `tool.call`, `fs.write`, and no `ui.open` but on the press that asks for it); no row of
  any screen holds a time of day or a duration but the footer (AC-11); none of the old buttons' labels is
  drawn. And, moved from 4.1 because they need a change panel drawn by `register.tsx` (D-6's first panel
  and the press on a line): the change panel's "› Roadmap" with `archivedSum` of `totalSum` on the six
  boards; the shown change's reads in D-4's order (its `state --change <id>` first, for the session's
  change with the board, for a pressed change on the press; then `flow-check.mjs <id> --json` in that
  answer's `root` and `tasks.md` and `proposal.md` under it, none before the answer lands, for a pressed
  change in another worktree too); a state read that fails, times out, gives a newer `version` or gives
  `root: null` starting none of them and drawing the failed-read line with no stage rows ("The shown
  change's files wait for its state"); `flow-check` and `proposal.md` only for the change the change panel
  shows, none of the three reads for a session on no change's branch with the roadmap panel shown; a
  session on a change's branch switched to the roadmap panel reading its own change's state and
  `tasks.md` only, the band drawing its counts from `own` ("The session's change behind the roadmap
  panel"); a pressed change that differs read while shown, `change` and `own` held at once, and no longer
  after "› Roadmap" ("A pressed change is read while it is shown"); the stage detail opened from the
  current stage row, its bar two Boxes with a percentage width, its back link `‹ <id>` whose press
  clears the subject and closes the pane with `$.ui.close({ id: 'devkit-panel-detail' })` (the panel's
  `ui.close` hook does not hear the pane's own call and the engine cannot raise a person's close, so the
  hook is not tested, D-6, D-15); the document screen of D-20 (each of the five documents opened from the
  change panel with its text drawn with the Markdown element and its path as text in the footer, the
  stage file opened from the stage detail in its place with the back link returning to the detail, a
  400-line file with no cut line and a 401-line one cut with `… continua em <path>` / `… continues in
  <path>`, an unreadable file's one line with its path, no `fs.read` of a document without its press or
  on a refresh or a tick, the read under the shown change's `root`, no `file://` href in any tree on the
  desktop or the terminal surface, the specs folder with no press; a 400-line file ending in a newline has
  no cut line; a body over 90,000 characters is cut there with the same line; a body's control characters
  but tab and newline are dropped). And the checks of a
  `file://` link or a `link` field D-15's table "The checks of a `file://` link or a `link` field" lists,
  each changed as that table says and named in the commit message with its invariant, layer and suite:
  `screens.test.tsx` `docLineOf` (`:547-549`), "D-8 #14 the documents whose stage has a result…" (`:858`),
  "D-9 #14 the implementation stage's file is tasks.md…" (`:1013`), "D-9 another stage…" (`:1032`, check
  `:1041`), "D-9 #14 the specs stage's file is the specs folder" (`:1058`, check `:1062`), and the working
  tree's `panel.test.tsx:1659`; a case that list missed follows its rule. Done when the red run is in
  `proof/red-5.txt`.
- [x] 5.2 Implement D-6's first panel and switches (in `rows.tsx` a press `Action` kind that carries the
  change's id, `{ kind: 'change', id }`, and in `roadmap-panel.ts` that press on each in-progress line of
  this clone; a line on another machine gets none), the change panel and the stage detail drawn by
  `register.tsx` with the shown change's reads of D-4, the back links' press that clears the subject and closes the second pane, the `ui.close` hook that
  clears it for a close the person raises (D-6), the document screen of D-20 (`document-screen.ts`; in `rows.tsx` a `markdown` row kind drawn with the
  Markdown element (`RowElements` gains `Markdown`) and a `{ kind: 'document', file, from }` press kind; its
  labels in `text.ts`, the presses in `change-panel.ts` and `stage-detail.ts`, the read in `reads.ts`; the
  Link elements with a `file://` href removed from `rows.tsx` and the builders), the band's button, the command (its screen words and
  `argumentHint`, D-12) and the tool's text form in `register.tsx`. Done when the binary's `plugin test plugins/panel` passes, and its
  `plugin validate plugins/panel` report's `calls:` line names none of `$.prompt.fill`, `$.prompt.submit`,
  `$.prompt.read`, `$.tool.call`, `$.session.messages`, `$.fs.write`, `$.store`, `$.clock.after`,
  `$.session.send` (saved to `proof/validate.txt`).
- [x] 5.3 The documents of D-16: rewrite `plugins/panel/README.md`; the panel section and the reads of
  `docs/openspec-flow.md` (`## The panel: devkit-panel`), both naming `/devkit-panel status
  [roadmap|change|stage|help]` with what each word prints and the per-change state reads; the `devkit-panel` row of `README.md` (`:14`) and the
  `panel` row of `docs/conventions.md` (`:23`); no pack manifest is edited (the description in
  `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` is `coordination-cleanup`'s, so `docs/catalog.md` does not change and `python3 scripts/gen-catalog.py --check` stays green);
  the entry `ADR 0042 the panels read the change state, a JSON board of every roadmap and
  the files of the change shown and of the session's own change, amends 0017` at the end of the `ADRs:` line of
  `openspec/config.yaml`; the line `- Amended by ADR 0042 (0042-coordination-panels.md)` in
  ADR 0017's header after its other `Amended by` lines. Change `guard.test.mjs`'s
  `multi-roadmaps D-14 config` as D-15 says and add T-21 to `roadmap-board.test.mjs`. Grep the test files
  for every sentence replaced first (`git grep -n "<phrase>" -- '*.test.mjs' '*.test.tsx' scripts/check.py`).
  Done when `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check` and
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs`
  pass.
- [x] 5.4 The strip of rounds and the count line, as the coordinator's decision of 2026-11-29 narrows them
  (`requirements.md`, AC-2; design.md D-7 #4 and #9). First add to `plugins/panel/hooks/screens.test.tsx`,
  its red run saved to `proof/red-5.txt` (appended): on `fixtures/board.ts` the `default` board's strip
  holds 4 wagons (`17i`, `25d`, `20b`, `28j`, in file order) under the title `54 de 58 completas`, and no
  wagon of a complete round; a round with no line (`total` 0, which the JSON board still emits, T-11) is
  neither a wagon nor counted in either number of the title; a board whose rounds all have no line draws
  neither title nor strip; a board whose every round with lines is complete draws `Todas as rodadas completas.` /
  `Every round complete.` and no wagon (the spec scenario "Every round complete"); a board with no round
  draws neither title nor strip; the count line reads `Falta 1.` with one line left, `Faltam <n>.`
  otherwise, and `1 left.` in English (the spec scenario "The count line with one left"); both languages.
  Then change `plugins/panel/hooks/roadmap-panel.ts`, `rows.tsx` (only if the wagon row needs it) and
  `text.ts` (the new label in `PT_BR` and `EN`, and the singular). The red run also adds to
  `model.test.tsx` `count(73, 74)` reading `Falta 1.` and `1 left.`. With the code change, the existing checks this changes, each named in the commit message with its invariant, its layer and
  its suite (found by `git grep -n -e Faltam -e completas -e complete -e "left\." -e wagons -- plugins/panel/hooks/panel.test.tsx plugins/panel/hooks/screens.test.tsx plugins/panel/hooks/model.test.tsx` at `b0f7134f`):
  (1) `panel.test.tsx:291` `COUNT_LINES`, read by the test at `:773` ("D-13 several boards: the Now box once above the first board…"): its
  `'0 de 1 changes arquivadas. Faltam 1.'` becomes `'0 de 1 changes arquivadas. Falta 1.'` (invariant: each
  board draws its own count line; layer `register.tsx` through the mod harness), the same constant read
  by "D-4 a board read past its time limit keeps the earlier boards…" (`:614`, check `:625`; invariant: a
  timed-out board keeps every board's own count line drawn; same layer and suite); (2) `panel.test.tsx:779`,
  same test: `'Rodadas 54 de 65 completas'` becomes `'Rodadas 54 de 58 completas'` (invariant: the Now box is
  drawn above the first board's strip; same layer); (3) `panel.test.tsx:853`, test `:843` ("AC-3 AC-12 the
  drawn roadmap panel: the Now box a Box with its tint…"): the chip counts `[65, 1, 2, 2, 2, 1]` become `[4, 1, 2, 2, 2, 1]` (invariant: the
  wagons are chips in a wrapping row, one row per board with an open round; same layer); (4)
  `screens.test.tsx:118`, test `:113` ("D-7 #6 the Now box is drawn once, as a box…"): `'Rodadas · 54 de 65 completas'`
  becomes `'Rodadas · 54 de 58 completas'` (invariant: the Now box sits before the first board's rounds;
  layer the roadmap panel's builder `roadmapRows`); (5) `screens.test.tsx:180-191`, test "D-7 #9 the rounds
  strip: its heading counts complete rounds of all rounds…", renamed for the open rounds: `toHaveLength(65)` becomes 4, the chips are
  `['◐ 17i 1/2', '◐ 25d 4/6', '○ 20b 0/1', '○ 28j 0/1']` (its `✓ 1 1/1`, `chips[38]` `– 22 0/0` checks go:
  no complete or empty round is a chip), and the titles become `Rodadas · 54 de 58 completas` and
  `Rounds · 54 of 58 complete` (invariant: one chip per open round with its glyph and counts; layer
  `roadmapRows`); (6) `screens.test.tsx:193-197`, test "D-7 #9 a board with no round draws the heading and
  no chip row": it becomes "draws neither heading nor chip row", no `Rodadas · 0 de 0 completas` line
  (invariant: a board with no round with lines draws no strip; layer `roadmapRows`). Unchanged and still
  passing: `model.test.tsx:416-417` (`count(68, 86)`, `Faltam 18.` / `18 left.`), `screens.test.tsx:95-97`
  (`Faltam 5.`, `Faltam 3.`, `5 left.`), `panel.test.tsx:723` and `:757` (`Faltam 5.`, `5 left.`); no test
  checks an English count line of one left (`1 left.` reads as before). Every suite here is
  `plugin test plugins/panel`.
  Done when the binary's `plugin test plugins/panel` passes.
- [x] 5.5 The agents' fold in the plural (a wording defect seen in phase 5's run). `text.ts` has
  `change.foldDelivered` with the same Portuguese form for every count, `› <n> que já entregou` (`:257`), and
  the English `› <n> that already delivered` (`:422`).
  Test first in `plugins/panel/hooks/model.test.tsx` (red run appended to `proof/red-5.txt`):
  `PT_BR.change.foldDelivered` reads `› 1 que já entregou` for 1 and
  `› 3 que já entregaram` for 3, and `EN`'s `› 1 that already delivered` and `› 3 that already delivered`.
  The checks that pin the fold's text, each named in the commit message with its invariant (the fold
  counts the roles beyond the three newest, in the panel's language), layer (`change-panel.ts`'s
  `changeRows`) and suite (`plugin test plugins/panel`): `screens.test.tsx:763` and `:767` (test `:757`
  "D-8 #12 #13 the agents…in pt-BR") and `:782` (test `:780` "D-8 #13 unfolded…") change from
  `› 3 que já entregou` to `› 3 que já entregaram`; `:776` (test `:771`, English) and `:787` stay. Then
  change `text.ts`. Done when the binary's `plugin test plugins/panel` passes.
- [x] 5.6 The merge of origin/main `e1a8a7b7` (D-21), done by the merge itself; the conducting session
  ticks it after reading the merge's diff. `boardPlaces` carries the base's rule for a change another
  roadmap lists (`stateRow`'s block, the text `status-roadmap-row`, no JSON group here; one that cannot be
  read stays outside); `collectRoadmap` returns both sides' fields; T-22's six tests in
  `roadmap-board.test.mjs` pin each side of the joined rule (D-21); `guard.test.mjs:2277` says the `ADRs:`
  line holds the multi-roadmaps entry and then the round-29 entry (invariant, layer config text, suite
  guard), and `openspec/config.yaml`'s line ends with ADR 0040's entry then this change's. No file is new,
  so `scripts/test-map.json` does not change. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs`
  passes (run when the suite lock frees).
- [x] 5.7 The `heldBy` loop survives a change it cannot read (D-21, AC-18; coordinator decision of
  2026-11-29). Test first in `plugins/openspec/hooks/roadmap-board.test.mjs` (red run saved to
  `proof/red-5.txt`, appended): a `roundRepo` repository (fake git by default since the stack) whose named roadmap `alpha` lists a change open
  in a worktree whose branch is not the change's id; `RL.main(['status', ...])` exits 0 and prints every
  board with that change a row of "Outside the roadmap" (`not on the roadmap: <where>` /
  `fora do roadmap: <where>`) and in no JSON group of the default board (it exits 3 with
  `no change named <id>, active or archived` before the catch); `status --board` exits 0 and prints the same boards
  before and after the fix (a guard, passing on both); with that worktree the listing roadmap's board has
  the change under `groups.stuck` with the reason "its folder is on a branch with another name" (the
  board's existing rule), and every other board, the `version`, `invalid` and the roadmap names are as
  without the worktree. Then, in `collectRoadmap` of
  `plugins/openspec/hooks/roadmap-loop.mjs`, the `heldBy` loop catches `FlowUsageError` (imported from
  `./flow-check.mjs`) beside `LoopUsageError`, and nothing else. No file is new, so `scripts/test-map.json`
  does not change. Done when `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs`
  passes and `node plugins/openspec/hooks/roadmap-loop.mjs status --lang pt-BR` exits 0 in this repository.
- [x] 5.7b The other side of 5.7's guard (D-15, the one-test-per-guard rule): an error that is neither
  `LoopUsageError` nor `FlowUsageError` still stops `status`. In `plugins/openspec/hooks/roadmap-board.test.mjs`,
  on a `roundRepo` repository (fake git by default) whose default roadmap has no open line and whose only unfinished change is
  listed by the named roadmap `alpha` (so the `heldBy` loop is the only caller of `nextAction`; `whereOf`
  turns its own failure into a `LoopUsageError` that `whereFor` catches), `RL.main(['status', ...])` with an
  injected `openspec` whose call throws a `TypeError` does not answer exit 0: the `TypeError` reaches the
  caller (a guard of the code as 5.7 left it, so it passes on the tree and its name says so). No file is
  new, so `scripts/test-map.json` does not change. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` passes with the case in it.
- [x] 5.7c The board's speed after the merge (D-18's second step). First time `status --board` and its
  parts on a calm machine (`uptime`, `sysctl -n hw.ncpu`; `unfinished`, `archivedDates`, `remoteClaims` with
  its `ls-remote`, its repeated archive read and its GitHub reads, each open line's `nextAction`) and append
  them to `proof/board-timing.txt`. Then, test first in `roadmap-board.test.mjs` (T-18b's new case: with
  `shared`, the archive listing is asked once per board, `remoteClaims` included), give `remoteClaims` the
  shared `archivedDates` (a new `archived` option; without it, as today) in `change-loop.mjs` and
  `roadmap-loop.mjs`; take back any other repeated read the timing shows only when the output stays
  identical. Done when T-9, T-18b, T-20 and the fixture comparison pass and the new numbers are appended.
- [x] 5.7d The state entry on the board's in-progress rows (D-22). Test first in `roadmap-board.test.mjs`
  (red run appended to `proof/red-5.txt`): T-23 to T-26 of D-15 (the test worlds' actions carry `script`,
  `root`, `branch` and `stages`, so the entry's types match the composed fixture's real one, and each change is
  recorded in a run file, T-23 holding whichever records it after 5.9c), and the changed T-1, T-12 (`:207-210` and
  `:308`, rows on another machine now with `state: null`), the phases case (`:323`), T-22 (`:573`) and T-20
  (`:505`; `:520-527` holds, every row having the same keys), each named in the commit message with its
  invariant, layer and suite. Then add `stateEntryOf` to `change-loop.mjs` (with `stateEntries` calling it),
  the `stages` option of `collectRoadmap` passed by `statusBoard`, and the `state` key in `boardJsonOf`. Then
  insert the entry into `plugins/panel/hooks/fixtures/board.ts`'s one in-progress row (`coordination-panels`
  on `panels`) from one real `change-loop.mjs state --change coordination-panels --lang pt-BR` run of today,
  roots rewritten to `/w/<name>`, and say so in the fixture's comment. The capture stays the board of
  2026-11-29 before the merge: its other values are unchanged, so no panel check of a board value moves,
  T-20's contract checks the new paths both ways, and today's board is shown by phase 6's runs; a full
  recapture (89 lines, other ready, stuck and wagon values) would move dozens of panel checks for no new
  proof. No file is new, so `scripts/test-map.json` does not change. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-state-stages.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs`
  passes.
- [x] 5.7e The pane reads the entries from the board (D-4 step 2, D-5, D-22). Tests first: the harness's
  board answer fills the `state` of each in-progress row whose `machine` is null from `w.state(id)` (null when
  that answer fails) and gives a row on another machine `state: null`; then the
  `panel.test.tsx` and `model.test.tsx` cases of D-15's table "The panel cases the entry changes", each changed
  or retired as that table says and named in the commit message with its invariant, layer and suite, and
  a case that a row with `state: null` draws without dots and with no error line. Then `model.ts#parseBoard`
  reads `state` as built: an object `state` is mapped with `parseState`'s entry fields, and an absent or
  non-object `state` is null (so `model.test.tsx:69-71`'s input, with no `state` key, parses to `state: null`), `model.ts#stateIdsOf` is removed (its one caller `register.tsx:139`; no test names it),
  `reads.ts` and `register.tsx` drop the `state --change` reads for board ids and take each board id's entry
  from its row (the session's or shown change's own read winning for its id, D-5), and the reads of `docs/openspec-flow.md:412` and
  `plugins/panel/README.md:30-36` say so. Done when the binary's `plugin test plugins/panel` passes and
  `python3 scripts/check.py` passes.
- [x] 5.8 Gate again after the merge and 5.6, 5.7, 5.7b, 5.7c, 5.7d and 5.7e: the 5.9 command below, run on
  the merged head (the evidence gate, since those tasks came after 5.9's green run). Done when it exits 0;
  AC-4, AC-12, AC-13, AC-18.
- [x] 5.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check`
  exits 0 (the evidence gate); AC-8, AC-9, AC-11, AC-14, AC-16 and every AC its earlier phases covered.

- [x] 5.9b The stack of `git-seam-tests` (`a948641f`, pull request 204; its updated head `1f40885e`, ADR 0041,
  merged in `fee40503`; the stack is over: the change landed on main with train 33, pull request 207, and the
  branch sits on main `1a1994d0`, merged in `7c42e09b`, a clean merge of release files only), merged in
  `a415a994` on the coordinator's order and done by that merge; the conducting session ticks it after
  reading the merge's diff. Verified: the one conflict, the import block of
  `plugins/openspec/hooks/roadmap-loop.mjs`, takes `execGit` from the seam beside `FlowUsageError`; this
  branch adds no direct git call; `roadmap-board.test.mjs` turns the fake git on with `fakeGitFile()` and
  passes in both modes (its nine files: 1029 tests, 1029 pass on the fake and with `DEVKIT_SUITE_GIT=real`);
  the panel pack's `git rev-parse` runs through the host's `$.process.run`, outside the seam's scan. The
  evidence gate and phase 6's runs are taken on this stacked head, the gates on the fake git by default. The
  times in `proof/board-timing.txt` and `proof/gate-1*.txt` to `proof/gate-5*.txt` were measured before the
  stack, on real git. The counts are in `proof/stack-runs.txt`. No file is new, so `scripts/test-map.json` does not change.

- [x] 5.9c The board reads the run file that records the change (D-22, AC-4, AC-12; coordinator decision of
  2026-11-29). Test first in `plugins/openspec/hooks/roadmap-board.test.mjs` (fake git by default; red run
  appended to `proof/red-5.txt`): on `roundRepo` repositories where `a`'s line is on the roadmap `alpha`,
  which has no run file, while the default roadmap's run file records `a`, the row's entry in `alpha`'s board
  deep-equals the `changes[0]` of `change-loop.mjs state --change a` on the same repository, in four kinds of
  record, each run file's mode stated (the records of the reviewer's comparison): (1) session mode
  (`changeSessions: true`), the default run naming `a` only by a ticket (as built:
  `tickets: { a: { ticket: '0123456789abcdef', at: AT, claimedBy: null } }`, since `readRun` drops a ticket that is
  not 16 hex digits, `run-file.mjs:98`),
  no place, queue, flight or declaration: fails first in `reason` only (`null` against `ready`, this
  repository's `coordination-panels` case); (2) session mode, `a` queued for a place
  (`queued: { a: { why: 'place' } }`): fails first in `reason`, `stateIcon` and `title`; (3) plain mode
  (`changeSessions: false`), a declared blocked end (`declared: { a: { state: 'blocked', why: 'no-progress', params: { stage: 'implementation' } } }`, the record with its `params` as the real writer stores it):
  fails first in `state`, `reason`, `stateIcon` and `title`; (4) plain mode, an in-flight wait on GitHub
  (`inflight: { a: { kind: 'wait', what: 'merge' } }`): fails first in `state`, `reason`, `stateIcon` and
  `title`; and two guards that pass before and after: `a` recorded in its own roadmap's run file, and in none. Then extract `stateFactsOf` in
  `plugins/openspec/hooks/change-loop.mjs` (with `stateEntries` calling it, its tests unchanged), have
  `collectRoadmap` (given `stages`) return `stateFacts` from it for each open line with an action, and have
  `boardJsonOf` build the entry from `f.stateFacts[id]` in `plugins/openspec/hooks/roadmap-loop.mjs`; the text
  board, `phases` and the groups are unchanged (T-9's golden text and the board tests pass). T-23's
  precondition (the change recorded in its own roadmap's run) goes. Then the real read on this repository:
  the `coordination-panels` row's entry of `status --board --lang pt-BR` deep-equals `change-loop.mjs state
  --change coordination-panels --lang pt-BR`'s (today it differs in `reason`), recorded in
  `proof/board-timing.txt`. No file is new, so `scripts/test-map.json` does not change. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/change-loop-remote-state.test.mjs plugins/openspec/hooks/change-state-stages.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-named.test.mjs plugins/openspec/hooks/change-loop-release-note.test.mjs`
  passes on the fake git and once more with `DEVKIT_SUITE_GIT=real` (`roadmap-named` and
  `change-loop-release-note` also call `stateEntries`). As built: `boardJsonOf` builds the entry only from `f.stateFacts[id]`
  (`null` with no action, no facts or a row on another machine; no fallback to the board's own run facts,
  removed with two T-24 cases, red first), the pure cases reach `stateFacts` through `withStateFacts` in
  `jsonOf`, the board calls `stateFactsOf` once per row, `status --board` measured 9.2 to 9.9 s, the
  `coordination-panels` row deep-equals the state command's entry, and the six files ran 779 tests, 779 pass
  in each git mode.
- [x] 5.9d The guide's `status --board` sentence names the rows' `state` (`docs/openspec-flow.md:380`): each
  in-progress row carries its change's state entry, `null` on a row with no readable action or open on
  another machine. First grep the tests that pin that sentence (`git grep -n "status --board" -- '*.test.mjs'`):
  T-21 (`roadmap-board.test.mjs:787-788`) pins its start only, which stays. Done when
  `python3 scripts/check.py` and `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` pass.
- [x] 5.9e Gate on the stacked head after 5.9b, 5.9c and 5.9d: the 5.9 command above, the evidence gate the
  coordinator runs once the delivery train frees the suite lock. Done when it exits 0; AC-4, AC-12, AC-13,
  AC-18. Then the runs of 6.1 and 6.2 (ticked) are taken again on the final head by the conducting session,
  which refreshes `proof/live-run.md` and `proof/live-run-en.md` and measures the bound of AC-13 again.

## 6. Validation

- [x] 6.1 Conductor: the headless real run of D-17 (AC-17), the pack loaded with
  `--plugin-dir <this worktree>/plugins/panel` from the bundled binary, one live stream-json session per
  run, the pack's `language` at its default `pt-BR`. Run A in this change's worktree (branch
  `coordination-panels`): `/devkit-panel`, `/devkit-panel status` until the read landed, then
  `/devkit-panel status roadmap`, `change`, `stage` and `help`. Run B in a detached checkout of this
  branch's head under `$TMPDIR` (`git worktree add --detach <dir> HEAD`, removed after the run): the same
  messages; its roadmap panel shows the six boards (`default`, `compozy`, `coordinator`, `panels`, `suite`,
  `train`) with the Now box above the first counting every board, and `change` prints the no-change
  line. For each screen record in `proof/live-run.md` the message sent, the text form printed, the read's
  time from the stream's timestamps against D-12's bound (at most 15 s, with `uptime` and
  `sysctl -n hw.ncpu` at the start: the 1-minute load average below the core count), and, run right after
  the read in the same checkout, `roadmap-loop.mjs status --board`, `change-loop.mjs state --change <id>`
  for each in-progress id of that board and, for run A, `flow-check.mjs coordination-panels --json`, with
  the same `--lang`, and `roadmap-loop.mjs status --lang <l>` (the text board, exit 0, AC-18). Both runs' first refresh is measured against the bound (run A's change panel, run B's roadmap panel); above 15 s it is run once more on
  a calmer machine, and a second miss stops the work and goes to the coordinator with the numbers. Done when the file holds every screen of both runs.
- [x] 6.2 Conductor: runs A and B again with `language` set to `en` through `--settings <file>` (the key
  task 1.7 found), recorded in `proof/live-run-en.md` as 6.1 records, the commands run with `--lang en`;
  and the bundled binary's `plugin validate plugins/panel` report in `proof/validate.txt` if 5.2's is
  older than the last panel commit. Done when both files are current.
- [x] 6.3 Conductor: the simulated train join. In a detached worktree of origin/main, run this change's
  `node plugins/openspec/hooks/release-merge.mjs --merge <head> --json` with the change's head, then list the
  files where the joined tree differs from the head. Done when `proof/train-sim.txt` holds a run that exits 0
  and touches only release files, and shows that none of this change's tests pins a text the join rewrites
  (the plan's citations are numbered, no captured fixture holds an unnumbered ADR placeholder). A first run, on
  2026-11-29 at 19:35, was refused for a placeholder in `fixtures/phases.ts`, reworded in `fa87f09f`; the run
  the proof file holds, at 19:38 on that head, resolved and touched only release files, and the proof file
  holds no placeholder.
- [x] 6.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && claude plugin validate . && openspec validate coordination-panels --type change --strict`
  exits 0; AC-17. A verification-only section: no second `--own-files` run.

## 7. Review round 1

- [x] 7.1 Producer-side key paths of the flow and state fixtures (review round 1, test-coverage F1; D-15),
  written by the implementer (in progress). In `plugins/openspec/hooks/flow-check.test.mjs`, T-20 style:
  every key path of each capture of `plugins/panel/hooks/fixtures/flow.ts` is a key path of
  `flow-check.mjs <id> --json`'s output, and the reverse, with the same JSON type. In
  `plugins/openspec/hooks/change-state-stages.test.mjs`, the same for `plugins/panel/hooks/fixtures/state.ts`
  against `change-loop.mjs state --change <id>`. In the same commit, `scripts/test-map.json` adds both test
  files to `files["plugins/panel/"]`. Done when
  `node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/change-state-stages.test.mjs`
  passes on the fake git and with `DEVKIT_SUITE_GIT=real`.
- [x] 7.2 Spec wording of the help panel (review round 1, spec-reviewer F1 and F2): the `devkit-panel` delta
  names the eight command lines as `plugins/panel/hooks/text.ts:290-305` and `:455-470` draw them, and the
  fixed Jira line of "This project" (`help-panel.ts:70`, `text.ts:319`, `:484`); no code changes. Done when
  `openspec validate coordination-panels --type change --strict` passes.
- [ ] 7.3 Conductor: once 7.9 is green on the fixed head, `evidence.md` refreshed by the pr-verifier, and
  review round 2 with the three reviewers that rejected round 1 (adr-reviewer, spec-reviewer,
  test-coverage-reviewer). Done when the round's verdict files are written.
- [ ] 7.9 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check`
  exits 0 on the fixed head after 7.1 and 7.2 (the evidence gate again); AC-4, AC-7 and every AC the earlier
  phases covered.

## Workflow follow-up

- The record was numbered `ADR 0042` by hand (proposal.md, "The record's number, an exception"): at the
  delivery, check that no step renumbers it; if another change has taken 0042 on main when this branch
  merges main, that merge commit takes the next free number, renames the record and every citation of it
  (the plan files, `openspec/config.yaml`, ADR 0017's header, the code comments) and T-21's pins in
  `roadmap-board.test.mjs`, and the session tells the coordinator..

- The pull request opens only after pull request 204 (`git-seam-tests`) is on main: met, it landed with train
  33 (`1a1994d0`) and is merged into the branch in `7c42e09b`; the evidence and review are taken on that head
  as the delivery rules ask.

- At the archive, add to `openspec/roadmaps/panels.md`: `status --board` exits 3 when a roadmap's own open
  line cannot be read (its `nextAction` throws a usage error inside `collectRoadmap`), so the pane draws
  only its failed-read line for every board; the board could keep the other boards and mark that line.

- Before the first review round: `evidence.md` holds the records of 1.7, 6.1 and 6.2 (the pr-verifier's,
  from `proof/`).
- The owner opens the pane once in the desktop app and looks (the desktop surface: colours, tints, the
  band above the prompt box), which the headless run of AC-17 cannot show.
- At the archive, add to `openspec/roadmaps/panels.md` (where this change's line is on the base): the
  board A extras (the five counts, the machine on every card, an Open link to a session, the "who owes"
  foot line, the age of the work); a time in the change state (the mock's times); each stage's result in
  the change state (then the change panel stops running `flow-check`); the state and stage of a change
  open on another machine; the text board's row of a waiting line in a run with a session per change
  (it reads "ready: starts ..." while the panels say it waits, design.md D-2); an unfinished change on no roadmap,
  which the panels show on no board (design.md, Non-Goals).
- Tell `coordination-cleanup` at the archive: `grammar.ts`'s `SECTION_RE` and `TASK_RE` now feed
  `phases.ts`, so the file (or its two expressions and their parity check) stays; `lines.ts` and `look.ts`
  hold the helpers the old files re-export; `report.test.tsx` and the old fixtures go with the old files.
- The PR's own CI (`check`, `devkit-reviews`) is proven on the pull request only.
- At the archive, add to the `coordination-cleanup` roadmap line: the description of `devkit-panel` in
  `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` still names buttons
  that fill the prompt; this change edits no manifest so its pull request rides the delivery train
  (the coordinator's decision of 2026-11-29).
- Archive the change after the review bench and the delivery; the tick lands in the roadmap file that
  lists it.
