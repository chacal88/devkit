# Design

Change: `change-state-stage-results` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`requirements.md`, `proposal.md`, `specs/change-state/spec.md`, `specs/devkit-panel/spec.md`,
`release.md`, `decisions.md`). Plan base: `a4b3617a` on `main` `8bfb36cd`. Line numbers below are those
of the plan base.

## Context

`node plugins/openspec/hooks/change-loop.mjs state --change <id> --lang <l>` prints one entry per change,
built by `stateEntryOf` (`change-loop.mjs` line 2282) from the action `nextAction` returns (line 1702).
`nextAction` already reads the change's facts and flow (`collectFlow`, line 1731) and builds the stage
report (`computeFlow(facts, flow, {})`, line 1732); with its `stages` option, which only `stateEntries`
(line 2317) and the JSON board (`roadmap-loop.mjs` line 2337) pass, it sets `action.stages =
appliedStages(facts, flow)` (line 1812; `appliedStages` is `flow-check.mjs` line 522). The report's
stages hold every field the panel draws, in English; `inLanguage(report, flow, lang)` (`flow-check.mjs`
line 771) adds `titleText` and `reasonText` in the call's language, and is what `flow-check --json`
prints (`main`, line 869).

The change panel (`plugins/panel`) reads `state --change <id>` for the shown change, then runs
`flow-check.mjs <id> --json --lang <l>` in the root the state names (`reads.ts` `readFlow`, line 170;
`readChange`, line 182) and keeps the answer as `PanelsChange.flow` (`register.tsx` line 93). The stage
rows, the Now box, the agents, the documents (`change-panel.ts` lines 42 to 214), the stage detail
(`stage-detail.ts` lines 79 to 101) and the document screen's stage lookup (`document-screen.ts` line
34) read that flow by stage id through `flowStageOf`.

ADR 0042 decision 3 set that second read and its alternatives table rejected carrying the results in
the state; its review trigger named this change. ADR 0017 decision 1 (the panels read the state
command) is the rule this change brings the panel back to.

## Decisions

**D-1 The field.** Each entry of the state command gains `stageResults`, placed right after `stages`:
an array parallel to `stages` (same ids, same order), each object with exactly these keys in this
order: `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode`, `reason`.
`title` and `reason` are `inLanguage`'s `titleText` and `reasonText` for the call's `--lang`; the other
eight are the report stage's own values. `null` wherever `stages` is `null`. The panel's
`PanelsFlowStage` read the same fields plus `n`, which no panel code reads (searched: `\.n\b` in
`plugins/panel/hooks/*.ts`), so `n`, `commit` and `params` are left out. Rejected: the whole
`flow-check --json` report under one key (carries `next`, `end`, `head` and English duplicates no
reader needs; the requirement names the ten fields).

**D-2 One helper, beside `appliedStages`.** `plugins/openspec/hooks/flow-check.mjs` exports
`stageResultsOf(facts, report, flow, lang)`, placed right after `appliedStages`:

- `const ids = appliedStages(facts, flow)`; when `ids` is `null`, it returns `null`.
- Otherwise it takes `inLanguage(report, flow, lang).stages`, keeps those whose `id` is in `ids` (the
  report lists every stage of the flow in flow order, so the kept list is `ids` in order), and maps each
  to the ten keys of D-1, `title: s.titleText`, `reason: s.reasonText`.

It reuses `appliedStages` and `inLanguage` unchanged, so the state's results equal `flow-check --json`'s
by construction; no second mapping of titles or reasons is written. `computeFlow` and `inLanguage` are
not edited, so `flow-check`'s output does not change. Pure, no I/O.

**D-3 Computed only for the state command.** `nextAction` gains the option `stageResults = false`
(beside `stages = false`, line 1702). Right after line 1812 it adds: when `stageResults` is true,
`action.stageResults = stageResultsOf(facts, report, flow, normalizeLang(lang))`. Only `stateEntries`
passes it (line 2317 becomes `{ ..., stages: true, stageResults: true }`). `next`, `wait`, the locks,
`helper-next` and the board pass nothing, so their actions keep their shape and cost. The import line 44
gains `stageResultsOf`.

**D-4 The entry, and the board left as it is.** `stateEntryOf(action, facts, { lang, stageResults =
false })`: with the option, the entry ends `..., stages: action.stages ?? null, stageResults:
action.stageResults ?? null`; without it, the entry is today's, key for key. `stateEntries` (line 2321)
passes `stageResults: true`, so an entry built from an archived stand-in, an unplaced change or a start
with no folder (actions with no `stageResults`) prints `stageResults: null`, and a previous-script or
archived change read by `nextAction` gets `null` from D-2 (AC-3). The JSON board calls `stateEntryOf`
without the option (`roadmap-loop.mjs` line 505), so its rows are byte-identical (AC-4). A row's
entry is therefore the state command's entry less `stageResults`: ADR 0042 decision 2 and the
`roadmap-coordination` requirement "The status command prints every roadmap's board as JSON" said "the
same object", and the spec delta and the ADR say "less its `stageResults`". Rejected: always adding the
key in `stateEntryOf` (the board's rows would carry `stageResults: null`, against AC-4, and the board's
key list pinned by `roadmap-board.test.mjs` T-26 and T-20 would change); carrying the results on the
rows to keep "the same object" (the board would compute every in-progress change's results for no line
that draws them).

**D-5 What follows without code.** The listing (no `--change`) reads each change in a process running
`state --change <id>` (`stateListing`), or in process through `stateEntries`, so each listed entry
carries the field and equals its `--change` entry (the requirement "The listing reads its changes
concurrently" holds unchanged). `next` prints the action, never an entry, so it has no `stageResults`.
`--offline` changes nothing here: the results are those of the report the offline read builds. The
status line, the session title and `machine-probe.mjs` read the entry and ignore the new field; none is
edited.

**D-6 The panel's types and parser.** In `plugins/panel/types/index.d.ts`: `PanelsFlowStage` becomes
`PanelsStageResult` with D-1's ten fields (no `n`); `PanelsState` gains `stageResults:
PanelsStageResult[] | null` after `stages`; `PanelsFlow` and `PanelsChange.flow` are removed; the doc
comments of `PanelsState` and `PanelsChange` say the stage results come in the state. In
`plugins/panel/hooks/model.ts`: `stateEntryOf` (line 47) reads `stageResults`; `drawn`, the JSON
`flowStageOf`, `parseFlow` and the `Flow`/`FlowStage` aliases (lines 13, 14, 112 to 144) are removed;
the header comment drops `flow-check`. `READ_VERSION` stays 1 (the state's `version` stays 1: the field
is additive). The parser's rules for input it does not expect, one per case: `stageResults` missing,
`null`, or not an array (a string, a number, an object) reads `null`; an item that is not an object is
dropped; an item's field that is missing or of another type reads its default (`str` gives `''`,
`strOrNull` and `numOrNull` give `null`, `strings` gives `[]`), as `stateEntryOf` already does for the
entry's own fields. Broken JSON stays `parseState`'s `not-json`. A board row's state, built by the same
function, has no such field and reads `null`.

**D-7 The stage detail's reason line.** `stage-detail.ts` line 101 reads `flow?.next?.reason`; there is
no `next` in the state. It reads instead the `reason` of the current stage's own entry
(`stageResultOf(state, state.stage)?.reason`), drawn under the same rule (not for the implementation,
not when empty). For a pending stage the loop offers, `flow-check`'s `next` is built from that stage's
own code and params (`computeFlow`'s `offer(s.id, raw.reasonCode, raw.params)`, `flow-check.mjs` line
722), so the text is the same. It differs in two cases, accepted and recorded in the ADR: a failed stage
offered again (`next` said the retry's reason, the stage says its failure), and a change that ended
(no `next`, so no line before; now the stage's own reason). Rejected: adding `next` to the state entry
(a second new field the requirements do not name).

**D-8 The panel's reads and drawing.**

- `plugins/panel/hooks/reads.ts`: remove `FLOW_LIMIT_MS` (line 23), `flowArgv` (line 76), `readFlow`
  (lines 169 to 172) and the `parseFlow`/`Flow` imports; `ChangeReads` loses `flow`; `readChange`'s shown
  branch reads `readChangePhases` and `readChangeSummary` only. The header comment drops `flow-check`.
- `plugins/panel/hooks/register.tsx`: `changeOf` drops `flow` (lines 93 and 98; the stage results are
  kept with the state they came in); line 152's `isLimited` drops `d?.flow?.isLimited`; the header
  comment (line 7) drops `flow-check`.
- `plugins/panel/hooks/change-panel.ts`: `flowStageOf(flow, id)` (line 42) becomes
  `stageResultOf(state, id)` (exported, `state.stageResults?.find(s => s.id === id)`); `nowBox`,
  `stageFact`, `stageRowsOf`, `agentRows` and `documentRows` drop their `flow` parameter and read
  through it; `changeRows` (lines 212 to 214) stops reading `change.flow`. Every drawing rule stays.
- `plugins/panel/hooks/stage-detail.ts`: imports `stageResultOf`, reads the stage from the state (lines
  79 and 80) and the reason as D-7 says.
- `plugins/panel/hooks/document-screen.ts` line 34: the stage of a file is found in
  `v.change?.state?.value.stageResults`.

Rejected: building a `PanelsFlow` from the state and keeping the `flow` parameters (its `change`,
`schema` and `next` would be invented or empty, and two names would stand for one source).

**D-9 Fixtures and captures.**

- `plugins/panel/hooks/fixtures/flow.ts` stays (`flow-check.test.mjs` lines 1383 to 1403 pin it to
  `flow-check --json`, whose output does not change). Its header comment says the panel no longer runs
  `flow-check` and the tests project stage results from these captures. It gains one exported function,
  `resultsOfCapture(stdout, ids)`: the capture's stages whose id is in `ids`, in the capture's order,
  each mapped to D-1's ten keys (`titleText` as `title`, `reasonText` as `reason`). The panel tests use
  it to put the captures' results into state entries, so every drawn expectation of the existing tests
  stays as it is (AC-5).
- `plugins/panel/hooks/fixtures/state.ts`: the `coordination-panels` entry gains `stageResults`, its 15
  objects the projection of `FLOW_STDOUT` (the `flow-check` capture of the same change at the same
  stage, `fixtures/flow.ts`) for its 15 `stages`, written as JSON in the literal; `compozy-driver-gaps`
  gains `"stageResults": null`. The header comment says the field was added by that projection in this
  change, since the tree the captures came from is archived. `change-state-stages.test.mjs` lines 265 to
  280 pin these captures' key paths and types to the printed entry, both ways.
- New `plugins/panel/hooks/fixtures/real-run.ts`: the real stdout of `state --change
  change-state-stage-results --lang pt-BR` and of `flow-check.mjs change-state-stage-results --json
  --lang pt-BR`, taken back to back in this change's worktree during phase 2 (task 2.1), each root and
  home folder rewritten to `/w/change-state-stage-results`, as `REAL_STATE_STDOUT` and
  `REAL_FLOW_STDOUT` String.raw literals (AC-7).

**D-10 Siblings on the same functions.** Opened on the same base and not yet planned:
`change-state-other-machine` (publishes the state to another machine; likely `stateEntries`,
`stateEntryOf` and the panel's state parser) and `panels-board-extras` (the roadmap panel, likely
`model.ts` and `types/index.d.ts`). This plan edits `stateEntryOf`, `nextAction`'s options,
`model.ts`'s `stateEntryOf` and the panel types. The coordinator's order: `panels-board-extras` first (on the panel's `inProgressRows`), this change
second (it merges `panels-board-extras` and redoes its gates), `change-state-other-machine` third (it
builds on `stageResults`).

**D-11 The decision record.** ADR 0042 rejected "Add each stage's result ... to `change-loop.mjs
state`" and set the `flow-check` read in its decision 3, so this change carries
`docs/adr/change-state-stage-results.md` (status `proposed`, unnumbered, ADR 0034), listed by
`decisions.md`. It amends ADR 0042 decisions 1 to 4; ADR 0042 is not edited. The project keeps no ADR
index file (`docs/adr/` has none; `openspec/config.yaml`'s ADR list stops at 0046 and recent records did
not add to it), so no index is edited. The owner accepts the record before the first review round; the
delivery numbers it and, as a change that adds an ADR, runs the train-head step (ADR 0046).

## Rollback

Revert the merge. The state's new field is additive; an older panel ignores it, and the reverted panel
runs `flow-check` again. Nothing is stored.

## Implementation plan

Dependency order: the helper (`flow-check.mjs`), the state command (`change-loop.mjs`), its tests and
the state capture (phase 1); then the panel's types, parser, reads, drawing and tests (phase 2), which
read what phase 1 prints.

**Per surface.**

- `plugins/openspec`: D-2 to D-5; tests N1 to N7, F1 to F3, B1, B2 and edits E1 to E5 (table below);
  `docs/openspec-flow.md` line 242.
- `plugins/panel`: D-6 to D-9; tests M1 to M6, S1 to S6, P1 to P9; `plugins/panel/README.md` lines 32,
  33, 34 and 48; `docs/openspec-flow.md` line 358 and `docs/conventions.md` line 23, which say the pane
  runs `flow-check` or that a board row's entry is the one `state --change` prints.

**Files.**

| Action | Path |
|---|---|
| Modify | `plugins/openspec/hooks/flow-check.mjs` (D-2) |
| Modify | `plugins/openspec/hooks/change-loop.mjs` (D-3, D-4) |
| Modify | `plugins/openspec/hooks/change-state-stages.test.mjs` (N1 to N7) |
| Modify | `plugins/openspec/hooks/flow-check.test.mjs` (F1 to F3) |
| Modify | `plugins/openspec/hooks/roadmap-board.test.mjs` (B1, B2, E1, E5) |
| Modify | `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` (E2, E3) |
| Modify | `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` (E4) |
| Modify | `docs/openspec-flow.md` (lines 242 and 358), `docs/conventions.md` (line 23) |
| Modify | `plugins/panel/types/index.d.ts`, `plugins/panel/hooks/model.ts`, `reads.ts`, `register.tsx`, `change-panel.ts`, `stage-detail.ts`, `document-screen.ts` (D-6 to D-8) |
| Modify | `plugins/panel/hooks/fixtures/flow.ts`, `plugins/panel/hooks/fixtures/state.ts` (D-9) |
| Create | `plugins/panel/hooks/fixtures/real-run.ts` (D-9, AC-7) |
| Modify | `plugins/panel/hooks/model.test.tsx`, `screens.test.tsx`, `panel.test.tsx` |
| Modify | `plugins/panel/README.md` (lines 32, 33, 34, 48) |
| Create (plan) | `docs/adr/change-state-stage-results.md`, this change's `decisions.md` |
| Not edited | `plugins/openspec/README.md` (names no field of the entry; searched), `plugins/panel/.claude-plugin/plugin.json` (its description, "read from ... the change's stage results", stays true), `roadmap-loop.mjs`, `status-line.mjs`, `machine-probe.mjs`, `scripts/test-map.json` (no file added or moved under the suite's folders; `plugins/panel/` is one prefix key), ADR 0042, `openspec/config.yaml` |

## Tests

**Search of the replaced rules and pinned shapes.** Searched `plugins/*/hooks`, `plugins/core`,
`plugins/compozy`, `scripts/` and `.compozy/` for `stageResults` (none), `stages: null`,
`'branch', 'stages'`, `NEXT_ONLY`, `stateEntryOf`, `stateEntries`, `stateCmd`, `statePrinted`,
`changes: [{`, `keysTable`, `typesTable`, `captureOf('state.ts'`, `flow-check`, `flowArgv`,
`readFlow`, `parseFlow`, `FLOW_LIMIT_MS`, `PanelsFlow`, `FlowStage`, `flow:`, `next?.reason`,
`next.reason`, `stage:reason`, `stateOfCmd`, `the one \`state --change\` prints`, `same object`,
`status --board`, and the doc sentences of `docs/openspec-flow.md` lines 242 and 358,
`docs/conventions.md` line 23 and `plugins/panel/README.md` lines 32 to 34 and 48 (no test reads any of
them). Every hit that asserts a touched shape
is a row below. Read and found not to pin it: `status-line.test.mjs` (builds entries by hand; the line
reads no new field), `change-state-since.test.mjs`, `roadmap-named.test.mjs` lines 496 to 512 and
`change-state-listing.test.mjs` line 166 (ids and states only, or stubbed answers),
`delivery-train-after.test.mjs` and `roadmap-board.test.mjs` line 80 (other `changes` shapes).

**Invariant, layer, suite.** The openspec rows run in the node suite (`node scripts/test-suite.mjs`, the
fake git by default, ADR 0041); the panel rows run in the pack's own suite (`claude plugin test
plugins/panel`, the bundled binary of `CONTRIBUTING.md`), which the node suite does not read (ADR 0026
decision 6). "Before" is the plan base; "after" is this change.

| Id | File and test | Invariant | AC | Before | After |
|---|---|---|---|---|---|
| N1 | `change-state-stages.test.mjs`, new: `change-state-stage-results AC-1 stageResults: a change at its implementation lists one result per id of stages, each equal to flow-check --json's same stage` (the `coordination-panels` situation of line 236; `flow-check.mjs`'s `main([id, '--json', '--lang', 'en'])` in the entry's `root`, with the same `openspec` and `gh` stubs) | ids equal `stages`; `state`, `result`, `attempt` and the other seven fields equal flow-check's | AC-1 | fails | passes |
| N2 | same file, new: `... AC-1 each result has exactly the ten keys in order, and stageResults follows stages` | the entry's shape | AC-1 | fails | passes |
| N3 | same file, new: `... AC-2 with --lang pt-BR and en each title and reason is in that language, every code and state the same` (titles equal the flow's `title[lang]`, reasons equal flow-check's `reasonText` per language; at least one title differs) | language | AC-2 | fails | passes |
| N4 | same file, new: `... AC-1 a decisions.md header not-applicable keeps its result, with the state not-applicable` | parallel to `stages`, header stage kept | AC-1 | fails | passes |
| N5 | same file, new: `... AC-3 stageResults is null for an archived change, a start with no folder and a previous-script change` (the three setups of line 80, one subtest each) | null where `stages` is null | AC-3 | fails | passes |
| N6 | same file, new: `... AC-4 next prints no stageResults key` | `next` unchanged | AC-4 | passes | passes |
| N7 | same file, new: `... the listing's entry carries the stageResults of its --change entry` (in process, no `--change`) | the listing equals `--change` | AC-1 | fails | passes |
| F1 | `flow-check.test.mjs`, new near line 2595: `stageResultsOf is null for an archived change, no flow and a previous-script change` (one assert per condition) | null cases | AC-3 | fails | passes |
| F2 | same file, new: `stageResultsOf keeps appliedStages' ids in flow order: a header not-applicable stage kept, a rule-flagged stage left out` | parallel to `appliedStages` | AC-1 | fails | passes |
| F3 | same file, new: `stageResultsOf maps inLanguage's stages to the ten fields, titleText as title and reasonText as reason, in pt-BR and in en` | the one mapping | AC-1, AC-2 | fails | passes |
| B1 | `roadmap-board.test.mjs`, new beside T-26: `stateEntryOf with the stageResults option appends the action's results after stages, or null when it has none, and adds no key without it` (three conditions) | the option's guard | AC-3, AC-4 | fails | passes |
| B2 | same file, new: `the JSON board's text holds no stageResults` (`printedBoard()` of line 517, stringified) | board unchanged | AC-4 | passes | passes |
| E1 | `roadmap-board.test.mjs` lines 818 to 825, edited: `stateOfCmd(t.main, 'ph', lang, { whole: true })` (E5), `nextAction(..., { ..., stages: true, stageResults: true })` and `stateEntryOf(action, runFacts, { lang, stageResults: true })` | the state command's entry is `stateEntryOf` of its action, results included | AC-1 | passes | fails until edited, then passes |
| E2 | `change-loop-remote-state-locate.test.mjs` line 31, edited: `NEXT_ONLY` gains `'stageResults'` | `next`'s state equals the entry less its own fields (lines 58, 86, 104) | AC-4 | passes | fails until edited |
| E3 | same file lines 267 to 271, edited: the literal gains `stageResults: null` after `stages: null` | the wrong-branch entry | AC-3 | passes | fails until edited |
| E4 | `change-loop-remote-state-budget.test.mjs` lines 1292 to 1305, edited: the byte-exact literal gains `stageResults`, its value the projection of `flow-check.mjs` `main(['feat', '--json', '--lang', 'en'])` in the same root to D-1's keys | the command's exact output | AC-1 | passes | fails until edited |
| E5 | `roadmap-board.test.mjs` lines 300 to 305, edited: `stateOfCmd(root, id, lang, { whole = false } = {})` asserts the entry holds a `stageResults` key (an array or `null`) and returns the entry less that key, or the whole entry with `whole`; its comment says a board row carries the state command's entry less its stage results (D-4) | a board row equals the command's entry less `stageResults` | AC-4 | passes | fails until edited |
| K1 | `roadmap-board.test.mjs` lines 810 to 816 (T-26 key list), not edited | the board's entry has no new key | AC-4 | passes | passes |
| K2 | `roadmap-board.test.mjs` lines 514 to 515 (`STATE_PATHS`, T-20), not edited | the board's paths | AC-4 | passes | passes |
| K3 | `change-state-stages.test.mjs` lines 80 to 111 (S-5, S-6), not edited | `stages` null; `next` has no `stages` | AC-3, AC-4 | passes | passes |
| K4 | `change-state-stages.test.mjs` lines 250 to 280 (the capture tests), not edited | `fixtures/state.ts` has the printed key paths and types, both ways | AC-1 | passes | fails until `fixtures/state.ts` gains the field (D-9) |
| K5 | `change-state-listing.test.mjs` lines 116 to 125, not edited | each listed entry is its `--change` entry | AC-1 | passes | passes |
| K6 | `flow-check.test.mjs` lines 1383 to 1403 (the `flow.ts` captures), not edited | `flow-check --json` unchanged | AC-4 | passes | passes |
| K7 | `roadmap-board.test.mjs` lines 357, 664 to 677 (T-23 per language), 707 to 731 (T-23 record cases), 1076 to 1083 (T-27), not edited: each compares a board row's `state` with `stateOfCmd` | a row's entry is the command's entry less `stageResults` | AC-4 | passes | fails until E5, then passes |
| M1 | `model.test.tsx` lines 163 to 180, rewritten: `parseState reads the capture's 15 stage results with their ten fields` (the `proposal` and `implementation` objects as lines 168 to 178 check them) | the parser | AC-5 | parseFlow | parseState |
| M2 | lines 182 to 193, rewritten: `parseState reads a not-applicable stage's reason as the state prints it, in pt-BR and in en` (entries built with `resultsOfCapture`) | title and reason taken as printed | AC-2 | parseFlow | parseState |
| M3 | lines 195 to 198 and 200 to 210, removed: the `next` reason and the `titleText` fallback have no counterpart (D-6, D-7) | none | none | passes | removed |
| M4 | lines 212 to 219, removed: `parseFlow`'s version and JSON refusals (`parseState`'s own, lines 155 to 161, stay) | none | none | passes | removed |
| M5 | new: `parseState reads stageResults missing, null, a string, a number or an object as null; drops an item that is not an object; reads a missing or ill-typed field as its default` (one assert per case) | the parser's rules (D-6) | AC-6 | fails | passes |
| M6 | new: `parseBoard reads a row's state with stageResults null` | a board row has no results | AC-4 | fails | passes |
| S1 | `screens.test.tsx` lines 12, 17, 23 and 506 to 540, rewritten helpers: `FLOW_NA`, `FLOW_NA_EN`, `FLOW` become stage-result lists from `resultsOfCapture`; `flowWith` becomes `resultsWith`; `changeView` puts the list into the state's `stageResults`; `unreadView` drops `flow` | the views feed the same results through the state | AC-5 | flow | state |
| S2 | lines 692 to 695, 706, 750 to 754, 801, 808, 812, 831, 871 to 874, 977, 1073, 1092, edited setup only (`flow: undefined` becomes `stageResults: null`; a `flowWith` becomes `resultsWith`); every expected line unchanged | the same rows from the state as from flow-check | AC-5, AC-6 | passes | passes |
| S3 | lines 1036 to 1047 and 1049 to 1056, rewritten: the reason line is the current stage's own reason (`review`'s reason of the capture, in pt-BR and in en), not `NEXT_REASON` | D-7 | AC-5 | next reason | own reason |
| S4 | lines 1094 to 1100, rewritten: `another stage whose own reason is empty draws no reason line` | D-7, empty reason | AC-5 | passes | passes |
| S5 | new: `AC-7 the real state of change-state-stage-results draws the dots flow-check gives for it` (`fixtures/real-run.ts`: each stage row's mark from `changeRows` equals the mark derived from `REAL_FLOW_STDOUT`, passed done, not-applicable na, the flow's `next.stage` now, else todo; and the state's `stageResults` equal `resultsOfCapture(REAL_FLOW_STDOUT, stages)`) | real run | AC-7, AC-1 | fails | passes |
| S6 | new: `AC-6 a state with no stageResults draws its rows by position, no agent, no document, no error line` (pt-BR and en) | old state | AC-6 | fails | passes |
| P1 | `panel.test.tsx` lines 11, 19, 127 to 128, 162 and 209 to 210, edited: the world's `flow` answer and its import go; `world.state` answers entries whose `stageResults` are `resultsOfCapture` of the capture in the run's `--lang`; a `flow-check` run now meets the world's `unexpected command` refusal | the world answers no flow-check | AC-5 | flow | state |
| P2 | lines 410 to 414 and 930 to 947, not edited | no flow-check on the roadmap panel and behind it | AC-5 | passes | passes |
| P3 | lines 1525 to 1547, rewritten: `D-4 the session's change shown: its state read first, with the board, then its tasks.md and proposal.md under the root its state names, and no flow-check` | the reads' order | AC-5 | flow-check run | none |
| P4 | lines 1549 to 1558, rewritten: `D-4 D-19 in English the state read runs with --lang en and its stage results draw the English rows` | language | AC-2, AC-5 | flow-check en | state en |
| P5 | lines 1560 to 1576, rewritten: `D-4 a pressed change: its state read first, on the press and once, then its tasks.md and proposal.md in the other worktree its state names, and no flow-check` | pressed change | AC-5 | flow-check | none |
| P6 | lines 1578 to 1595, not edited (asserts no flow-check after a failed state) | failed state | AC-5 | passes | passes |
| P7 | lines 1596 to 1631, rewritten: `D-4 proposal.md only for the change the change panel shows, and flow-check for none` | per change | AC-5 | flow-check for shown | none |
| P8 | new: `AC-5 no flow-check on open, Refresh, a turn's end and the timer, and the change panel draws the stage rows, Now box, agents and documents of its state's results` (the rows compared with those `changeRows` gives for the same view built with `resultsOfCapture`) | no flow-check on any trigger | AC-5 | fails | passes |
| P9 | new: `AC-6 an older devkit-openspec's state with no stageResults draws the change panel by position, with no error line and no flow-check` | old state end to end | AC-6 | fails | passes |

## Estimate

Optimistic 7 h, likely 10 h, pessimistic 15 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| `stageResultsOf`, the options, the entry (1.4) | 1 | Core | LOW |
| openspec tests N1 to N7, F1 to F3, B1, B2, edits E1 to E5, and the red run (1.2, 1.3) | 2 | Testing | MEDIUM |
| `fixtures/state.ts` projection (1.5) and the doc paragraph (1.6) | 0.5 | Testing, Documentation | MEDIUM |
| Real runs of phase 1 (1.7, 1.8) | 1 | Testing | LOW |
| Panel types, parser, reads, drawing (2.4) | 1.5 | Core | MEDIUM |
| Panel tests M1 to M6, S1 to S6, P1 to P9 and the real-run capture (2.1 to 2.3) | 3 | Testing | MEDIUM |
| Panel README and the two doc lines (2.5) | 0.25 | Documentation | LOW |
| Gates (1.9, 2.9) | 0.75 | Testing | LOW |

## Risks

| Risk | P × I | Mitigation |
|---|---|---|
| The hand projection of `fixtures/state.ts` misses a type the printed situation has (K4 compares types both ways) | MEDIUM × LOW | task 1.5 runs K4 alone and fixes the projection from `FLOW_STDOUT`, never the test |
| A sibling (`change-state-other-machine`, `panels-board-extras`) edits `stateEntryOf` or the panel's state parser first | MEDIUM × MEDIUM | D-10: the coordinator orders them before approval; the second merges the first and redoes its gates |
| The bundled `claude` binary refuses `plugin test` (rollout switch) | MEDIUM × LOW | `CONTRIBUTING.md`'s recipe (one `-p "ok"` call, then check `--help` again) |
| `status --board` differs between two back-to-back runs for a reason outside the change (a GitHub answer) | LOW × LOW | task 1.8 runs the base twice when the two differ, and records both |
| The stage detail's reason line changes for a failed stage or an ended change | LOW × LOW | D-7, stated in the ADR, the release note and S3, S4 |

## Assumptions

- `computeFlow`'s report lists every stage of the flow in flow order for a current change, and `[]` for
  an archived or previous-script change (`flow-check.mjs` lines 622 to 680), so filtering it by
  `appliedStages`' ids gives `stages` in order. If not, N1 fails and the implementer stops and reports.
- The panel's pack and the openspec pack ship together (`release.md`), and an older state draws as AC-6
  says.
- `plugins/panel/` is one prefix key of `scripts/test-map.json`, so the new fixture needs no map edit
  (`node scripts/test-suite.mjs --own-files` refuses a map that misses an own file; the gate proves it).
- The real run of AC-7 is made while this change is at its implementation stage, in the middle of its
  flow.

## Dependencies

- ADR 0042 (`docs/adr/0042-coordination-panels.md`) and ADR 0017: read; amended by
  ADR [change-state-stage-results].
- `coordination-panels` (archived 2026-11-29): the panel and the captures this change edits.
- `change-state-time` (merged, archive pending): the `since` field; this plan's line numbers include it.
- ADR 0034 (release note, unnumbered ADR), ADR 0036 and ADR 0037 (the gates), ADR 0041 (the fake git),
  ADR 0046 (the train-head step for a change that adds an ADR).
