<!-- devkit-stage design result=passed attempt=1 commit=0a4efc431a1b3e9bce2a6f0700066160d8eea8b0 -->
# Design

- Change: `change-state-time`
- Date: 2026-12-06
- Owner: the repository owner
- Links: [proposal.md](proposal.md), [requirements.md](requirements.md), [decisions.md](decisions.md),
  [mockup.md](mockup.md), spec deltas under [specs/](specs/)

## Context

See proposal.md, Why. The facts below are the base at `0a4efc43`; train 66
(`board-survives-unreadable-line`) will land board code of `roadmap-loop.mjs` on `origin/main` before
this change merges, so the plan merges `origin/main` before its final verify (task 3.1).

- `changeState(action, facts, { lang, id })` (`plugins/openspec/hooks/change-loop.mjs`, the section "the
  state of a change") is the one place a state is derived (ADR 0017 decision 1). With `facts` (the
  result of `runFactsOf`) it walks the run file's facts, first match wins: an in-flight entry (a wait,
  or a stage), a declared end, then in a conducted run an owner line (S10), a live claim (S11), a hold
  for a place, the load or a dependency (S13), a gate no line names yet (S12), and the ready fallback.
  It returns `{ state, reason, stage, stageTitle, phase, stageIcon, stateIcon, title }` and reads no
  clock.
- `runFactsOf(run, id, { onRoadmap })` (same file) hands `changeState` the run file's records of one
  change whole: `hold: run.holds[id]`, `line: run.ownerWaits[id]`, `inflight: run.inflight[id]` (null
  while an `after` names the id), `declared: run.declared[id]`, plus `conducted`, `claimed`, `waits`.
- The records already carry a time: `inflight[id].at` (written by `conductedAgent`, the agent hand-off
  of `roadmapAgentDecision`, and by `waitCmd`, all in `plugins/openspec/hooks/roadmap-loop.mjs`),
  `holds[id].at` and `ownerWaits[id].at` (`helperEnd`, `ownerLine` of `run-file.mjs`, the sweep). A
  declared end has none: `replyCmd` writes `{ state, why, params }`, as do `recordNameInvalid` and the
  base-only stand-in of `helperNext`. `readRun` (`plugins/openspec/hooks/run-file.mjs`) keeps
  `inflight` and `declared` as written, `holds` with `at` as a string or null, `ownerWaits` as written.
- `stateEntryOf(action, facts)` (`change-loop.mjs`) spreads `changeState`'s fields between `change` and
  `script, root, branch, stages`; the state command (`stateEntries`) and the JSON board's in-progress
  rows (`boardJsonOf` in `roadmap-loop.mjs`, `stateOf`) both build their entry with it. `nextAction`
  sets `action.state = changeState(action, null)`; `sessionDecide` (`roadmap-loop.mjs`) gives a held
  action the state of a hold it builds with `at: f.now`.
- The text outputs read the state but print no time: the text board (`stateRow`, `boardRows` in
  `roadmap-loop.mjs`), the session title (`title`), and the status line
  (`plugins/openspec/hooks/status-line.mjs`, which reads the state command's entries).
- The panel pack parses the state with `stateEntryOf` of `plugins/panel/hooks/model.ts` into
  `PanelsState` (`plugins/panel/types/index.d.ts`), draws the card under In progress in
  `inProgressRows` of `plugins/panel/hooks/roadmap-panel.ts` and the change panel's Now box in `nowBox`
  of `plugins/panel/hooks/change-panel.ts`, as `Row`s of `plugins/panel/hooks/rows.tsx`, drawn by
  `renderRows` (elements) and `rowsText` (the plain text of `/devkit-panel status`). The labels of both
  languages are the `PanelText` tables of `plugins/panel/hooks/text.ts`; `plugins/panel/hooks/i18n.ts`
  holds only `Lang` and `langOf` and does not change. The builders get the pane's clock as `ctx.now`
  (`RoadmapCtx`), which `register.tsx` reads from `$.clock.now()` at each render.

**Drift resolved without asking.** AC-4 names `change-loop.mjs state --json`: the state command has no
`--json` flag, its only output is JSON (`runState` prints `{ version: 1, changes }`). The plan reads
AC-4 as "the state command's entries", and "the text outputs of `state`" as the text it carries, the
session title `title`, which does not change. Requirements name `i18n.ts` tables; the tables are in
`text.ts` (above).

## Goals / Non-Goals

**Goals:**

- One derived field, `since`, set by the same branch of `changeState` that sets the state, from the
  record that branch read; no clock read in the derivation.
- `at` on every declared end, at the three places that write one.
- The time drawn exactly where the approved mock draws it, with the pane's clock, in both languages.

**Non-Goals:**

- Keeping the first time of a state that a tick records again (see Risks, R-1): the record's `at` is
  what the state reads, as the requirements fix the sources.
- A time from a claim (S11), a run's task, file times, git or GitHub.
- A time in the roadmap panel's Now box, the band, the stage detail or the stage rows.

## Decisions

### D-1 The source of `since` per branch of `changeState`

`changeState` keeps `done` and adds `since`, set in the same branch. Each row below is one guard and gets
its own test, negatives included (task 1.2).

| Branch (existing order) | State it gives | `since` |
| --- | --- | --- |
| no `facts` (outside a run, `next`'s action) | the action's | `null` |
| `inflight` of kind `wait`, or any `inflight` while the action waits on GitHub | `waiting-on-github` | `inflight.at` |
| `inflight` (a stage in flight) | `running` at that stage | `inflight.at` |
| `declared` | the declared end | `declared.at` |
| S10 conducted with an owner line | `waiting-for-owner` | `line.at` |
| S11 conducted with a live claim | `running`, or the action's end | `null` |
| S13 conducted with a hold `place`, `load` or `after` | `running`, held | `hold.at` |
| S12 conducted, a gate no line names | `running`, ready | `null` |
| a start waiting, no action, action `none` | `running`, ready | `null` |
| facts with no branch matching | the action's | `null` |

A claim is not a source: its `at` is when a tick took the change, not when its state began, and the
requirements list only in-flight entries, owner lines, holds and declared ends.

### D-2 `sinceOf(at)`: the value written

One helper in `change-loop.mjs` beside `changeState`, `sinceOf(at)`: a string that `Date.parse` reads
gives `new Date(Date.parse(at)).toISOString()`; anything else (absent, null, a number, an unreadable
string) gives `null`. Every record the loop writes holds `new Date().toISOString()`, so a written value
passes through unchanged (AC-1 "equal to that record's time"); a hand-edited or older record never
yields an invented time (AC-2). Exported for the tests, and the one `changeState` calls.

### D-3 The shape: last field of the state

`changeState` returns `{ state, reason, stage, stageTitle, phase, stageIcon, stateIcon, title, since }`.
So a state entry's keys read `change, state, reason, stage, stageTitle, phase, stageIcon, stateIcon,
title, since, script, root, branch, stages`, on the state command, the JSON board's in-progress rows and
`next`'s `action.state` (always `null` there: `nextAction` passes no facts). A held action of
`sessionDecide` carries `since` equal to `f.now`, the `at` of the hold it builds, which is the hold the
drive then records. `stateEntryOf` and `boardJsonOf` are unchanged in code.

### D-4 A declared end records `at`

The three writers in `roadmap-loop.mjs` add `at`, and nothing else changes in what they write or print:

- `replyCmd`: `{ state, why, params, at: new Date().toISOString() }` for both shapes (blocked and
  waiting-for-owner), still under the run file's lock, still clearing `inflight[id]`; stdout unchanged.
- `recordNameInvalid(run, id, end, now)`: `at: now`, the same `now` its `helperEnd` call gives the hold
  and the owner line (the precheck caller passes `new Date().toISOString()`, `helperNext` its `now`).
- `helperNext`'s base-only stand-in: `at: now`, the same write as its hold and owner line.

The run-file shape comment at the head of `roadmap-loop.mjs` (`declared - { <id>: { state, why, params } }`)
gains `at`. A record written before this change has no `at` and reads `since: null`.

### D-5 The board: JSON carries it, text ignores it

`boardJsonOf` keeps building the in-progress row's `state` with `stateEntryOf`, so the row carries
`since` with no code change; a row of another machine keeps `state: null`. `stateRow` reads only
`state`, `reason`, `stageTitle` and `phase`, so the text board does not change; a test pins that the
text board of a world whose records carry `at` equals the same world with every `at` removed.

### D-6 The panel contract and parser

`PanelsState` gains `since: string | null` (documented as the state command's ISO time the state began,
or null). `stateEntryOf` of `model.ts` reads it with `strOrNull`, the same mapping for a `state --change`
answer and a board row. A non-string `since` is `null`.

### D-7 The formatter, one helper

`sinceLabel(since: string | null, now: number, text: PanelText): string | undefined`, exported from
`plugins/panel/hooks/roadmap-panel.ts` beside `footerLine` (the other reader of the pane's clock);
`change-panel.ts` imports it. Pure. With `elapsed = now - Date.parse(since)`:

| Input | Label (`pt-BR` / `en`) |
| --- | --- |
| `since` null, or `Date.parse` gives `NaN` | none (`undefined`): nothing is drawn |
| `elapsed` under 60 s, negative included (a record a few ms after the pane's clock) | `agora` / `now` |
| under 60 min | `<floor(elapsed / 1 min)> min` |
| under 24 h | `<floor(elapsed / 1 h)> h` |
| otherwise | `<floor(elapsed / 1 d)> d` |

The labels are a new group of `PanelText`, `since: { now: string; minutes: (n) => string; hours: (n) =>
string; days: (n) => string }`: `agora`, `${n} min`, `${n} h`, `${n} d` and `now`, `${n} min`,
`${n} h`, `${n} d`. The tables keep the same keys (the existing test "the two label tables have the same
keys" in `plugins/panel/hooks/model.test.tsx` covers it).

### D-8 The row model carries the time apart from its text

The mock colours the time apart from the line it ends, so it is a field, not text glued to `sub`:

- `line` rows gain `time?: { text: string; who: Who }`. `renderRows` draws it in the sub row, after the
  sub text, as a second caption `Text` reading ` · <text>`, in `MOCK.body` when Claude acts and
  `MOCK.accent` when the owner acts (`mock/Manager.dc.html`, lines 60, 66, 71); it is drawn only with a
  `sub`. `rowsText` prints the sub line as `  <sub> · <text>`.
- `heading` rows gain `time?: string`. `renderRows` draws it as a dim caption `Text` left of the pill
  (a heading with a pill; the Now box is the only one that carries a time), in a row with a gap (`mock/Main.dc.html`, line 34). `rowsText` prints
  `<text> · <time> · <pill>`, so the change panel's Now box reads `Agora · 12 min · Claude age`.
- A row with no `time` is built and drawn exactly as today (no key added).

### D-9 Where the time is drawn

- `inProgressRows` (`roadmap-panel.ts`): a line of this clone whose state was read gets
  `time: { text, who }` when `sinceLabel(state.since, ctx.now, text)` gives a label; `who` is the line's
  own `whoActs`. A line on another machine and a line whose state was never read get none. The board's
  Now box (`nowBox` of `roadmap-panel.ts`) draws none.
- `nowBox` of `change-panel.ts` takes `now` (from `changeRows`' `ctx.now`) and sets the heading row's
  `time` under the same rule.
- `bandLine` (`band.tsx`) and `stageRows` (`stage-detail.ts`) do not change.

### D-10 Fixtures follow the command

`plugins/panel/hooks/fixtures/state.ts` (both entries) and `plugins/panel/hooks/fixtures/board.ts` (the
state of its in-progress row) gain `"since": null`, the value the command prints in their situations
(both captures are ready starts, `starting` with no record time). The capture tests compare key sets
both ways, so the field lands in the fixtures in the same phase as in the command (phase 1). Panel tests
set a time by overriding `since` on a parsed fixture state; no capture holds an invented time.

### D-11 Tests: a new file and the map

The new pure and command tests of the state's time live in
`plugins/openspec/hooks/change-state-since.test.mjs`; the board's in `roadmap-board.test.mjs` (its
world helpers live there); the status line's in `status-line.test.mjs`; the panel's in
`plugins/panel/hooks/model.test.tsx`, `screens.test.tsx` and `panel.test.tsx`. The new file is added to
`scripts/test-map.json` in the same commit: under `files` of `plugins/openspec/hooks/change-loop.mjs` and
`plugins/openspec/hooks/roadmap-loop.mjs`, under `direct` of both, and under `files` of every fixture
module it imports (for example `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`).

### Functions edited: invariant and layer

| Function | File | Layer | Invariant after this change |
| --- | --- | --- | --- |
| `changeState` | `plugins/openspec/hooks/change-loop.mjs` | the state derivation, pure | every field but `since` is what it was for the same inputs; `since` is `sinceOf` of the record of the branch that decided (D-1), else `null`; no clock read |
| `sinceOf` (new) | same | pure helper | a readable time string as ISO UTC, else `null` |
| `runFactsOf` | same | run-file facts, pure | read, not edited: hands the records whole, so their `at` reaches `changeState` (pinned by task 1.2) |
| `stateEntryOf` | same | the state entry, pure | not edited: key order gains `since` after `title` (D-3) |
| `replyCmd` | `plugins/openspec/hooks/roadmap-loop.mjs` | command, writes the run file under its lock | the declared record gains `at`; stdout, the cleared `inflight` and every other write unchanged |
| `recordNameInvalid` | same | the drive, in-lock mutation | the declared record gains `at` equal to the hold's and the owner line's `now` |
| `helperNext` (base-only stand-in) | same | the drive, in-lock mutation | same as above for `base-only` |
| `boardJsonOf` / `stateRow` | same | the board, pure | not edited: the JSON row's `state` carries `since`; the text board ignores it |
| `PanelsState` | `plugins/panel/types/index.d.ts` | the panel contract | `since: string \| null` |
| `stateEntryOf` (parser) | `plugins/panel/hooks/model.ts` | parse, pure | `since` is a string or `null` |
| `PanelText` tables | `plugins/panel/hooks/text.ts` | labels, both languages | a `since` group, same keys in both tables |
| `sinceLabel` (new) | `plugins/panel/hooks/roadmap-panel.ts` | the time formatter, pure | D-7's table |
| `Row`, `renderRows`, `rowsText` | `plugins/panel/hooks/rows.tsx` | the row model and its two drawings | D-8; a row with no `time` draws as today |
| `inProgressRows` | `plugins/panel/hooks/roadmap-panel.ts` | the roadmap panel, pure | D-9 |
| `nowBox`, `changeRows` | `plugins/panel/hooks/change-panel.ts` | the change panel, pure | D-9 |
| `langOf` | `plugins/panel/hooks/i18n.ts` | language | not edited |

### Existing tests that pin what changes

Found by searching every `*.test.mjs` and `*.test.tsx` and the fixtures for the state's field names
(`stageIcon`, `stateIcon`, `stageTitle`), whole-entry `deepEqual`s, `Object.keys` lists, the key-path
tables of the captures, and `declared` records. Each is edited in phase 1 unless noted.

| Test (file, name) | Invariant | Layer / suite | Edit |
| --- | --- | --- | --- |
| `change-loop-remote-state-budget.test.mjs`, "change-state AC-1 command: one change prints its state, reason, stage and title in the person's language" | the state command's stdout, literally | `change-loop.mjs#main` / change-loop-remote-state-budget | add `since: null` after `title` |
| `change-loop-remote-state-locate.test.mjs`, "unlocated 1: state lists an unplaced change blocked and every other change as before" | the unplaced entry, whole | `change-loop.mjs#main` / change-loop-remote-state-locate | add `since: null` after `title` |
| `roadmap-board.test.mjs`, the `STATE_PATHS` table used by the four "T-20 ..." tests | the board's contract paths | `boardJsonOf` / roadmap-board | add `since` |
| `roadmap-board.test.mjs`, "T-26 stateEntryOf is the change id, changeState's fields, then the action's script, root, branch and stages (null when it lists none)" | the entry's key order | `stateEntryOf` / roadmap-board | add `since` after `title` in the key list |
| `roadmap-board.test.mjs`, "T-20 every object of fixtures/board.ts has exactly the keys boardJsonOf prints at its path" and the other T-20 tests | the board fixture follows the command | `boardJsonOf` / roadmap-board | no test edit: `fixtures/board.ts` gains `"since": null` (D-10) |
| `change-state-stages.test.mjs`, "coordination-panels state capture: each entry of fixtures/state.ts has the key paths and types the state command prints, both ways" and "... has exactly the keys the state command prints at its path" | the state fixture follows the command | `change-loop.mjs#main` / change-state-stages | no test edit: `fixtures/state.ts` gains `"since": null` (D-10) |
| `test-suite.test.mjs`, "test-map-hub-links AC-3 ... kept readers" and "fast-suite AC-8 ... direct entry" (found in phase 1, R-2) | the map's hub readers and direct entries name each reader's test file | the suite's own map checks / test-suite | add `change-state-since` to `KEPT_HUB_READERS['change-loop.mjs']` and to `DIRECT_ENTRIES` of `change-loop.mjs` and `roadmap-loop.mjs` |
| `change-loop-declared-ends.test.mjs`, "coordinator-loop-fixes AC-1 T7 roadmap-loop reply waiting-pause records the wait at the gate of a pause" | the declared record | `replyCmd` / change-loop-declared-ends | compare the record without `at`; assert `at` is ISO and within the run's start and end |
| same file, "coordinator-loop-fixes AC-1 T8 roadmap-loop reply waiting-owner-decision records the gate decision, and waiting-pr-decision keeps it" (two records) | same | same | same |
| same file, "blocked-why-held AC-4 roadmap-loop reply blocked why=held records the hold, and changeState reads it blocked, held, under the blocked title" | same | same | same |
| `roadmap-loop.test.mjs`, "roadmap-loop reply: an end key records declared and prints the end line first; the draft-declined key prints the reply alone" (two records) | same | `replyCmd` / roadmap-loop | same |
| `roadmap-loop-conductor.test.mjs`, "conductor AC-19 helper-next: a change its worktree archived on chore/archive-<id> after its merge, ..." (the `base-only` record) | the drive's declared record | `helperNext` / roadmap-loop-conductor | compare without `at`; assert `at` equals the hold's `at` |
| same file, the helper `blockedCannotOpen` of "conductor AC-19 precheck: an id open refuses ..." and "conductor AC-19 helper-next: a claimed id open refuses ..." | same | `recordNameInvalid` / roadmap-loop-conductor | the helper returns the record without `at` and checks `at` equals the hold's `at` |

Checked and unaffected: `change-loop-remote-state-locate.test.mjs` "change-state AC-5 build: ..." and
the silent-GitHub test before it (they compare `next`'s `action.state` with the entry minus identity
fields: both `since: null` outside a run); `roadmap-loop-upfront-board.test.mjs` "upfront AC-10
helper-next: every held end carries the state changeState derives, ..." (`sdFacts` gives `now: AT` and
`heldStateOf` builds its hold with `at: AT`, so both `since` are `AT`) and "upfront AC-10 command: ..."
(compares a key list without `since`); `status-line.test.mjs` (its entries carry no `since` and the
line reads none); `roadmap-loop-upfront-check.test.mjs` (`declared` emptied); `roadmap-named.test.mjs`
(reads `declared.a.state` only); the panel tests' `stateOf` helpers of `model.test.tsx`, `screens.test.tsx`
and `panel.test.tsx` (all go through the parser or spread the fixture, so `since` is `null` and every
existing expected row is unchanged).

### The approved mock, element by element

| Mock element | Where | Drawn by | Task |
| --- | --- | --- | --- |
| card `coordination-panels`, sub `... · Claude age` then ` · agora` in body ink | `mock/Manager.dc.html` line 60 | D-8 line `time`, D-9 `inProgressRows` | 2.3, 2.4 |
| card `compozy-driver-gaps`, ` · 12 min` in body ink | `mock/Manager.dc.html` line 66 | same | 2.3, 2.4 |
| card `helper-conductor` waiting for the owner, accent glyph, `... · você age` then ` · 5 h` in accent | `mock/Manager.dc.html` lines 70-71 | same, `who: 'owner'` | 2.3, 2.4 |
| card `split-roadmaps`, open on `avell`, no time | `mock/Manager.dc.html` lines 75-76 | D-9: another machine draws none | 2.4 |
| board `coordinator`, card `helper-conductor` with no time (no run file) | `mock/Manager.dc.html` lines 141-142 | D-1 `since: null`, D-9 | 1.2, 2.4 |
| board Now box `helper-conductor espera você`, no time | `mock/Manager.dc.html` lines 31-38 | D-9: the board's Now box draws none (existing headline) | 2.4 |
| change panel Now box `12 min` left of the `Claude age` pill | `mock/Main.dc.html` line 34 | D-8 heading `time`, D-9 `nowBox` | 2.3, 2.5 |
| Now box case A: running, `12 min` | `mock/NowBox.dc.html` | same | 2.5 |
| Now box case B: waiting for the owner, `5 h`, accent pill | `mock/NowBox.dc.html` | same | 2.5 |
| Now box case C: `since` null, no time | `mock/NowBox.dc.html` | same | 2.5 |
| `2 d`, the format example not drawn on a screen | `mockup.md`, `mock/canvas.json` note `time` | D-7 | 2.2 (a formatter test) |
| stage detail, band, help: unchanged | `mock/Stage.dc.html`, `mock/Band.dc.html`, `mock/Help.dc.html` | D-9 | 2.5 (negative tests) |

The texts of case B (`Sua aprovação`, its body) are the state's own `reason.text`, as `mockup.md` says;
the plan draws whatever the state gives.

### Alternatives considered

- **A field per state's start kept by the loop (a `stateSince` record per change, written when the state
  changes).** It would give the first time of a state a tick records again (R-1), but it is a stored
  state, which ADR 0017 decision 1 and its rejected "one event log per change" alternative rule out.
  Rejected.
- **The claim's `at` for a claimed change (S11).** Gives a time to more cards, but it is when a tick
  took the change, not when its state began, and the requirements list no claim. Rejected.
- **The time glued into `sub` as text.** No row-model change, but the mock colours the time apart (body
  ink or accent on a dim line), which one string cannot carry. Rejected for a `time` field.
- **Formatting the time in the loop (a `sinceText` field).** The loop has no pane clock; the panel would
  draw a time frozen at the read, up to 5 minutes stale. Rejected: the requirements name the pane's clock.
- **A time read from file modification times or git.** Ruled out by the requirements (a time is never
  read from them).

## Risks / Trade-offs

- [R-1, MEDIUM probability x LOW impact] A held change's hold is written again by each tick that finds
  it still held (`helperEnd`'s `hold`, `at: now`), and each agent hand-off writes a new in-flight
  entry, so `since` counts from the last such write, not from the first time the state began. →
  Accepted and stated in the spec delta's wording ("the time of the record that decided it"); the
  retro may propose keeping the first `at` when a tick writes the same hold again, as its own line.
- [R-2, LOW x MEDIUM] A pinned test outside the table above fails at the evidence gate. → The table
  comes from a mechanical search by field names, whole-entry comparisons, key lists, capture tables
  and `declared` records; the phase gates run the direct tests of both loop files, and the
  conductor file, which the direct tier does not select, runs alone in task 1.4.
- [R-3, MEDIUM x LOW] Train 66 (`board-survives-unreadable-line`) or a sibling on the same code
  (`change-state-stage-results` on the state entry and `PanelsState`, `panels-board-extras` on the
  card) lands first and conflicts. → Task 3.1 merges `origin/main` before the final verify, under the
  CLAUDE.md rules for a merge that moves a file or joins two conditions; the coordinator orders the
  open siblings.
- [R-4, LOW x LOW] A clock skew between the writer and the pane makes `elapsed` negative. → D-7 draws
  `agora`/`now` for anything under a minute, negative included.
- [R-5, LOW x LOW] The pane redraws only on a read or a render, so a drawn `12 min` can be up to one
  read interval old. → Accepted: the footer already says when it read.

## Migration Plan

Additive: old run files read `since: null` for a declared end with no `at`; an older panel ignores the
unknown field; an older devkit-openspec gives no `since` and the new panel parses `null` and draws
nothing. Rollback is reverting the change's commits; the `at` keys a reverted loop leaves in run files
are ignored by `readRun` (`declared` is kept as written and read by `why`, `state`, `params`).

## Implementation plan

Dependency order: the loop's derivation and writers, then the panel. Three phases: phase 1 must be
green before the panel reads the field; phase 3 is the base merge and the evidence gate.

**Per surface.**

- devkit-openspec (`plugins/openspec/hooks/`): D-1 to D-5 in `change-loop.mjs` and `roadmap-loop.mjs`,
  the pinned tests of the table, the new test file, `scripts/test-map.json`, the two panel fixtures
  (D-10, they are the command's captures), `docs/openspec-flow.md`.
- devkit-panel (`plugins/panel/`): D-6 to D-9 and its tests; `README.md`.
- No worker, no integration, no migration script.

**File structure.**

- Create: `plugins/openspec/hooks/change-state-since.test.mjs`.
- Modify: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/roadmap-loop.mjs`,
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`,
  `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`,
  `plugins/openspec/hooks/roadmap-board.test.mjs`, `plugins/openspec/hooks/change-loop-declared-ends.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  `plugins/openspec/hooks/status-line.test.mjs`, `scripts/test-map.json`, `docs/openspec-flow.md`,
  `plugins/panel/types/index.d.ts`, `plugins/panel/hooks/model.ts`, `plugins/panel/hooks/text.ts`,
  `plugins/panel/hooks/rows.tsx`, `plugins/panel/hooks/roadmap-panel.ts`,
  `plugins/panel/hooks/change-panel.ts`, `plugins/panel/hooks/fixtures/state.ts`,
  `plugins/panel/hooks/fixtures/board.ts`, `plugins/panel/hooks/model.test.tsx`,
  `plugins/panel/hooks/screens.test.tsx`, `plugins/panel/hooks/panel.test.tsx`, `plugins/panel/README.md`.
- Delete: none.

**Estimate.** Optimistic 9 h, likely 13 h, pessimistic 19 h (a conflicting sibling merge).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| `since` in `changeState` with `sinceOf` (D-1 to D-3) | 1.5 | Core | LOW |
| `at` on the three declared-end writers (D-4) | 1 | Core | LOW |
| New loop tests (`change-state-since.test.mjs`, board, status line) and the map | 3 | Testing | MEDIUM |
| Pinned test edits and the two fixtures | 1.5 | Testing | MEDIUM |
| `docs/openspec-flow.md`, run-file comment | 0.5 | Documentation | LOW |
| Panel contract, parser, labels, formatter (D-6, D-7) | 1 | Core | LOW |
| Row model and its two drawings (D-8) | 1 | Core | LOW |
| Card and Now box (D-9) | 1 | Core | LOW |
| Panel tests (model, screens, render) | 2 | Testing | MEDIUM |
| Panel README | 0.25 | Documentation | LOW |
| Base merge, evidence gate, real-run proof | 1.5 | Integration | MEDIUM |

**Assumptions.**

- Every run-file writer of `inflight`, `holds` and `ownerWaits` writes `at` as `toISOString()` (read in
  `roadmap-loop.mjs` and `run-file.mjs#ownerLine` at `0a4efc43`); if one writes another form, `sinceOf`
  still gives ISO or `null`.
- The capture situations of `fixtures/state.ts` and `fixtures/board.ts` print `since: null`
  (`change-state-stages.test.mjs` `STATE_SITUATIONS` use `starting` only; the T-20 worlds of
  `roadmap-board.test.mjs` hold no in-flight entry on an in-progress row).
- The desktop app's bundled Claude Code runs `plugin test` (CONTRIBUTING.md, "Testing a mod pack").

**Dependencies.** `coordination-panels` (archived): the JSON board and the panels. ADR 0017, ADR 0042,
ADR 0044 (cited above). Train 66 on `origin/main` before task 3.1.
