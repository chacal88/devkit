# Design

Change: `change-state-other-machine` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`requirements.md`, `proposal.md`, `specs/roadmap-coordination/spec.md`,
`specs/devkit-panel/spec.md`, `release.md`, `decisions.md`). Plan base: `57d1def4` on `main` `39087e63`.
Line numbers below are those of the plan base; the merge of task 1.1 moves them, and the implementer
re-locates each edit by its function name.

## Context

Another machine is asked once per board read: `askMachines` (`roadmap-loop.mjs` line 674) sends
`machine-probe.mjs` over SSH (`askMachine`, line 150), which runs the installed pack's `roadmap-loop.mjs
status --json --lang <l>` in the machine's folder and prints its object. `statusJson` (line 2485) builds
that object: `{ version: 1, machine, changes: [{ id, where, icon, waitsForPlace }] }`, one entry per
unfinished change of the clone, from `whereOf` and `nextAction`. The answer lands in `f.machines[i].changes`
(`answered: false` and `changes: []` for a machine that did not answer), which `entriesOf` (line 211, the
`elsewhere` branch, line 222) reads for the text board's `where`.

The JSON board puts a state entry on each in-progress row through `boardJsonOf`'s `stateOf` (line 506):
`stateEntryOf(f.actions[id], f.stateFacts[id], { lang })` when `p.machine === null`, else `null`. ADR 0042
decision 2 wrote that rule ("`null` when ... the row is open on another machine") and its consequence
accepted the gap ("the probe's object, out of scope"). `change-state-stage-results` (merged) added
`stageResults` to the state command's entry and kept it off the board's rows (ADR 0053 decision 1).

The state command's entries are built by `stateEntries(cwd, { id, lang, env, openspec, gh })`
(`change-loop.mjs` line 2306, already exported): every unfinished change and every id a run file names,
in id order, each through `stateEntryOf(..., { stageResults: true })`; it throws when one id cannot be
read.

In the pane, `inProgressRows` (`plugins/panel/hooks/roadmap-panel.ts` line 106) returns for a row with
`machine !== null` one bare line (glyph, id, `sub: where`) and reads nothing else (lines 115 to 118).
`model.ts`'s `inProgressOf` (line 78) already parses any row's `state`. `register.tsx`'s `rowStatesOf`
(line 111) puts only rows with `machine === null` into the pane's `states` map, and every figure reads
that map: `firstWaiting` and `nowBox` (`roadmap-panel.ts` lines 61 and 74), `owedIds`, `actingCount` and
`boardCounts` (`model.ts` lines 152, 162, 174), and the band (`band.tsx` line 38).

## Decisions

**D-1 The probe's `state`.** `statusJson` gains one key per change, `state`, after `waitsForPlace`. A new
function in `roadmap-loop.mjs`, beside `statusJson`:

- `probeStates(ctx, lang)`: one call `stateEntries(ctx.cwd, { lang, env: ctx.env, openspec: ctx.openspec,
  gh: ctx.gh })` in a `try`; returns a `Map` of `entry.change` to `{ ...entry, root: null }` (the key
  keeps its place; `stageResults` is kept, so the value is the state command's entry less its folder,
  A2); on any throw, an empty `Map`.
- `statusJson` calls it once, before its loop, and sets `entry.state = states.get(u.id) ?? null` after
  the existing `try` blocks. The listing's other ids (a run file's starts or declared ends that are not
  unfinished changes) are not printed: `changes` keeps today's ids and order.
- `stateEntries` is added to the import list from `./change-loop.mjs` (line 49); `change-loop.mjs` is not
  edited.

One call means a change that cannot be read makes every `state` of that answer `null` (the state
command fails as a whole the same way); `where`, `icon` and `waitsForPlace` keep their own per-change
`try` and print as today (AC-1). Rejected: a `stateEntries(..., { id })` call per change in its own `try`
(each call reads the run index and the roadmaps again, and an unplaced id reads the archive dates
again, over a probe whose machine-side limit is 15 s; the coordinator's design asks one call); building
the entry from `statusJson`'s own `nextAction` (a second copy of the entry builder, without the state
command's unplaced and archived stand-ins or its run-facts lookup, against ADR 0017 decision 1); dropping
`stageResults` from the probe (AC-1 says the entry as the state command prints it; the board drops it,
D-2).

**D-2 One rule for a row's state.** Two exported functions in `roadmap-loop.mjs`, right before
`boardJsonOf`:

- `remoteStateOf(f, host, id)`: `const s = f.machines?.find((m) => m.host === host)?.changes?.find((c) =>
  c.id === id)?.state`; when `isObject(s)` it returns `s` without its `stageResults` key and with `root:
  null` (every other key in the order the probe printed it), else `null`. A machine that did not answer
  has `changes: []`, an older probe prints no `state`, a probe that could not read its states prints
  `null`: each reads `null` (AC-3). It reads the same place `entriesOf` reads `known` from (line 223);
  `entriesOf` is not edited.
- `rowStateOf(f, p, lang)`: `p.machine === null` gives today's `stateOf` value, `stateEntryOf(f.actions[p.id],
  f.stateFacts[p.id], { lang })` when both exist, else `null` (AC-4, byte-identical); any other `p.machine`
  gives `remoteStateOf(f, p.machine, p.id)`.

`boardJsonOf`'s inline `stateOf` (line 506) is replaced by `rowStateOf(f, p, lang)`; its header comment
(lines 501 to 502) says a remote row carries its machine's answer. After the merge of
`board-change-outside-roadmaps` (task 1.1), its `outsideJsonOf` takes each entry's state through
`rowStateOf` too, so a change outside the roadmaps that is open on another machine follows the same rule
with no second copy. Rejected: passing the probe's entry whole (the board's rows would carry
`stageResults` and another machine's folder, against AC-2 and ADR 0053 decision 1); rebuilding the entry
here from the probe's `where` and `icon` (a second builder, and no stages to draw).

**D-3 What stays.** The text board (`boardRows`, `remoteText`, line 576), `entriesOf`, `boardPlaces`'s
remote branch (line 456: `machine: far.machine ?? null`, so a claim with no machine name stays a row with
`machine: null` and no state, as today), `askMachines`, `askMachine`, `machine-probe.mjs`, the `machines`
setting and the claim on `origin` are not edited (A1, A5). The machines are asked once each per board
read, as before, and no row adds an SSH call (AC-4).

**D-4 The remote line in the pane.** In `plugins/panel/hooks/roadmap-panel.ts`, the drawing of a state
(lines 126 to 142) moves into one helper, `stateLine(state, line, text, ctx)`, which returns the fields a
line takes from a state: `glyph` (`◐` in `MOCK.accent` for the owner, else `MOCK.done`), `right` (the
stage count when `stageCount` is defined and `stages` is not null), the sub text `${stage}${who}` (the
stage title inlined with its phase when `state.phase` and `line.phases` are not null), `time` (from
`sinceLabel`), `marks` and `tint`. Both branches of `inProgressRows` call it:

- A row of this clone: as today, the helper's fields plus `press` and `machine`; its error line and its
  never-read row unchanged. Its rows are deep-equal to today's for every state.
- A row with `machine !== null`: `where` as today (`otherMachine(machine)`, or `anotherMachine` for `''`);
  with `line.state === null`, today's row exactly (AC-5's "no state"); with a state, the helper's fields
  with `sub: \`${where} · ${sub}\`` (for example `aberta em avell · implementação · Claude age`, then the
  time ` · 12 min` the row draws after the sub), no `press`, no `machine`, no error line (AC-5). It reads
  `line.state` only, never the pane's `states` map.

The mock of these cards is `mock/in-progress-group.html`; `mockup.md` maps each of its elements (id, sub,
stage count, dots, time, glyph, tint, absent press and absent machine row) to the field and function above.
Card 3 (`state` null) is today's row: the tests that pin it compare against the current output and are not
edited. Card 2b's accent moves neither the owes line nor the Now box: test S2 is that one guard.
The words lead the sub so the time stays next to who acts, as on a card of this clone. The glyph and tint
follow who acts, as on a card of this clone; the figures do not (D-5). `changePress`'s comment ("A line
on another machine has none") and `inProgressRows`' comment (line 105) say so. No label is added: the
words are `text.roadmap.otherMachine` and `anotherMachine`, the rest the labels a card of this clone uses.
Rejected: the words on a machine row with no Open press (the requirements and the current spec keep a
remote card with no machine row); a remote row in the `states` map (the Now box and the counts would
count it, against AC-6).

**D-5 The figures stay with this clone (AC-6).** `rowStatesOf` (`register.tsx` line 111) keeps its
`l.machine === null` filter and is not edited; `nowBox`, `firstWaiting`, `owedIds`, `actingCount`,
`boardCounts`, `inProgressSum` and the band are not edited. So a remote row never counts as waiting for
the owner whatever its state says, and keeps counting where it counted before (in progress, and working
in the counts and owes lines, as the spec's "Two boards" scenario reads today). `model.ts`'s parser is
not edited: `inProgressOf` already reads a remote row's state with `stateEntryOf`, a missing
`stageResults` as `null`.

**D-6 Comments and types.** `plugins/panel/types/index.d.ts` line 7: `PanelsInProgress`' comment says
the state is `null` with no readable action, and on another machine when that machine did not answer or
printed no state; a remote row's entry has no `stageResults` and a null `root`. The code comments of
`statusJson` (line 2483), `boardJsonOf` (lines 499 to 502) and the usage comment of line 17 (`status
--json` is what another machine's probe runs) gain the `state` key where they list the object.

**D-7 Siblings on the same functions.** Coordinator's order, 2026-12-06: `board-change-outside-roadmaps`
lands first and this change second; `change-state-stage-results` is merged (archive pending). The
functions this change edits or relies on, by name:

| Function | File | This change | `board-change-outside-roadmaps` (as the coordinator describes it) |
|---|---|---|---|
| `statusJson` | `roadmap-loop.mjs` | edits (D-1) | none |
| `probeStates` | `roadmap-loop.mjs` | new (D-1) | none |
| `remoteStateOf`, `rowStateOf` | `roadmap-loop.mjs` | new (D-2) | none |
| `boardJsonOf` (`stateOf`) | `roadmap-loop.mjs` | edits (D-2) | may edit (the top-level `outside` key) |
| `outsideJsonOf` | `roadmap-loop.mjs` | edits after the merge: its state through `rowStateOf` (D-2) | new |
| `boardPlaces`, `collectRoadmap`, `statusBoard` | `roadmap-loop.mjs` | read, not edited | edits |
| `entriesOf`, `askMachines`, `askMachine` | `roadmap-loop.mjs` | read, not edited | none |
| `stateEntries`, `stateEntryOf` | `change-loop.mjs` | called, not edited | none |
| `inProgressRows`, new `stateLine` | `roadmap-panel.ts` | edits (D-4) | `outsideRows` reuses `inProgressRows` |
| `rowStatesOf` | `register.tsx` | read, not edited (D-5) | edits |
| `parseBoard`, `inProgressOf` | `model.ts` | read, not edited | edits `parseBoard` |
| `boardCounts`, `owedIds`, `actingCount` | `model.ts` | read, not edited | edits `boardCounts` |
| `boardWith` (test helper) | `panel.test.tsx` | edits (H1) | unknown |
| `fixtures/board.ts` | panel fixtures | not edited | edits |

Since `outsideRows` reuses `inProgressRows`, an outside row open on another machine draws through D-4
with no edit there. Task 1.1 merges `origin/main` after the sibling lands, before the first gate, and in
the same commit moves this file's line numbers, the test table and the spec deltas' MODIFIED texts onto
what the sibling left (CLAUDE.md, base merges). If the merged `outsideJsonOf` gives an entry no
`machine` (so no outside entry can be open on another machine), the implementer stops and reports: test
O1 and D-2's last paragraph change, which is a plan revision.

**D-8 The decision record.** ADR 0042 decision 2 says an in-progress row's state is `null` when "the row
is open on another machine", and its consequences accept "A change open only on another machine has no
state on this clone ... (Accepted: the probe's object, out of scope)". This change reverses that, so it
carries `docs/adr/change-state-other-machine.md` (status `proposed`, unnumbered, ADR 0034), listed by
`decisions.md`, amending that part of decision 2 and that consequence; ADR 0042 is not edited. ADR 0053
decision 1 (the rows carry no `stageResults`) holds for a remote row too. The project keeps no ADR index
file and `openspec/config.yaml`'s ADR list is not edited (as `change-state-stage-results` did). The owner
accepts the record before the first review round; the delivery numbers it and runs the train-head step
(ADR 0046).

**D-9 Documents.**

- `docs/openspec-flow.md` line 326 ("Other machines"), after the sentence that begins "`/devkit status`
  lists what is open on each machine": one sentence saying that each machine's answer also carries each
  of its changes' state entry (`status --json`'s `state`, its folder left out), so the JSON board's row
  and the roadmap panel show a remote change's stage, who acts and time; a machine that does not answer
  or runs an older devkit-openspec shows the row as before.
- `docs/openspec-flow.md` line 360 ("What it reads"): "whose in-progress rows carry each change's state
  entry" gains "(a row open on another machine, the entry its machine answered)".
- `plugins/panel/README.md` line 20: "A line open on another machine says so and has no press and no
  machine row." becomes: it says so and, when its machine answered with its state, shows its stage, who
  acts, the stage count, the dots and the time; it has no press and no machine row, and the Now box and
  the counts never count it as waiting for you. Line 32's "(a row with no entry, or open on another
  machine, is drawn with no state)" becomes "(a row open on another machine carries the entry its
  machine's probe answered, less its stage results and its folder; a row with no entry is drawn with no
  state)".
- No test reads these sentences (searched: `says so and has no press`, `open on another machine, is
  drawn`, `lists what is open on each machine`, `whose in-progress rows carry each change`, in
  `plugins/`, `scripts/` and `.compozy/`).

**D-10 The real runs.** Two, both in phase 1, saved under `proof/` as extracted lines (home folder written
`~`, no raw transcript):

- `proof/real-run-probe.txt`: in this worktree, `node plugins/openspec/hooks/roadmap-loop.mjs status
  --json --lang en` on the branch and on the base's pack (`git archive 39087e63 plugins/openspec` into the
  scratchpad), each timed with `/usr/bin/time -p`; the lines kept: each change's keys, `state.change`,
  `state.root`, the count of `stageResults`, and the two `real` times. The probe's own limit is 15 s
  (`machine-probe.mjs` `STATE_TIMEOUT_MS`); a branch time above 10 s is reported to the coordinator
  before the gate.
- `proof/real-run-board.txt`: a scratch script (scratchpad, never in the tree) builds the two clones of
  `remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel' })` and opens `bbb` on the main clone (the
  fixtures of `roadmap-loop-upfront-fixtures.mjs`, real git), then runs through `roadmap-loop.mjs`'s
  `main` with an injected ssh: (1) `localSsh`, the real `machine-probe.mjs` piping the real `status
  --json` of the other clone; (2) `silentSsh`; (3) an ssh that runs the base pack's probe (an
  `installed_plugins.json` pointing at the base copy), the older probe with no `state`; (4) `localSsh`
  after `aaa`'s `.openspec.yaml` is made a directory in the other clone, the failure path. Each run
  prints `status --board --lang en --machines <avel>`'s rows of `aaa` and `bbb` and the ssh calls; run
  (1) also prints `change-loop.mjs state --change aaa --lang en` in the other clone and a deep-equal check
  of the row against it less `stageResults`, `root` null. Run (1)'s board stdout, folders rewritten to
  `/w/...`, becomes `plugins/panel/hooks/fixtures/remote-run.ts` (`REMOTE_BOARD_STDOUT`, a String.raw
  literal) for test S5.

## Rollback

Revert the merge. The probe's `state` and a remote row's state are additive; an older board reader or
panel ignores them, and a reverted board prints `null` on remote rows again. Nothing is stored.

## Implementation plan

Dependency order: the merge of the sibling (task 1.1); the probe and the board in `roadmap-loop.mjs`,
their tests and the real runs (phase 1); then the pane's drawing, its tests and the capture (phase 2),
which reads what phase 1 prints.

**Per surface.**

- `plugins/openspec`: D-1 to D-3, D-6; tests J1 to J3, C1 to C3, B1 to B7, O1, edit E1, comment edits E2
  and E3; `docs/openspec-flow.md` lines 326 and 360.
- `plugins/panel`: D-4 to D-6; tests M1, S1 to S6, P1, helper edit H1, fixture `remote-run.ts`;
  `plugins/panel/README.md` lines 20 and 32; `types/index.d.ts` line 7.

**Files.**

| Action | Path |
|---|---|
| Modify | `plugins/openspec/hooks/roadmap-loop.mjs` (D-1, D-2, D-6) |
| Modify | `plugins/openspec/hooks/roadmap-board.test.mjs` (B1 to B7, O1, E2, E3) |
| Modify | `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` (J1 to J3, C1 to C3) |
| Modify | `plugins/openspec/hooks/roadmap-named.test.mjs` (E1) |
| Modify | `docs/openspec-flow.md` (lines 326 and 360) |
| Modify | `plugins/panel/hooks/roadmap-panel.ts` (D-4), `plugins/panel/types/index.d.ts` (D-6) |
| Create | `plugins/panel/hooks/fixtures/remote-run.ts` (D-10, S5) |
| Modify | `plugins/panel/hooks/model.test.tsx` (M1), `screens.test.tsx` (S1 to S6), `panel.test.tsx` (P1, H1) |
| Modify | `plugins/panel/README.md` (lines 20 and 32) |
| Create (plan) | `docs/adr/change-state-other-machine.md`, this change's `decisions.md` |
| Not edited | `plugins/openspec/hooks/change-loop.mjs` (`stateEntries` is already exported), `machine-probe.mjs`, `plugins/panel/hooks/model.ts`, `register.tsx`, `band.tsx`, `text.ts` (no new label), `fixtures/board.ts`, `scripts/test-map.json` (no file added or moved under the suite's folders; `plugins/panel/` is one prefix key), ADR 0042, `openspec/config.yaml`, `plugins/openspec/README.md` (names no field of the probe; searched) |

## Tests

**Search of the replaced rules and pinned shapes.** Searched every `*.test.mjs`, `*.test.tsx` and fixture
under `plugins/`, `scripts/` and `.compozy/` for `waitsForPlace`, `status', '--json'`, `machine:` with
`avell`/`avel`/`''`, `anotherMachine`, `otherMachine`, `aberta em`, `open on `, `state: null`, `machine
!== null`, `STATE_PATHS`, `printedBoard`, `machinesWorld`, `answered(`, `avelAnswers`, `rowStatesOf`,
`boardWith(`, and the doc sentences of D-9. Every hit that asserts a touched shape is a row below. Read
and found not to pin it: `roadmap-loop-upfront-board.test.mjs` (machines answers with no `state`, text
board only), `change-loop-remote-worker.test.mjs` (claims, no probe keys), `status-line.test.mjs`.

**Invariant, layer, suite.** The openspec rows run in the node suite (`node scripts/test-suite.mjs`, the
fake git by default, ADR 0041; the files of `roadmap-loop.mjs`'s `direct` map entry run at the phase
gate, `roadmap-named.test.mjs` only at the evidence gate); the panel rows run in the pack's own suite
(`claude plugin test plugins/panel`, the bundled binary of `CONTRIBUTING.md`), which the node suite does
not read (ADR 0026 decision 6). "Before" is the plan base.

| Id | File and test | Invariant | AC (variant) | Before | After |
|---|---|---|---|---|---|
| J1 | `roadmap-loop-upfront-check.test.mjs`, new: `change-state-other-machine AC-1 status --json carries after its four keys each change's state, the entry state --change prints with root null` (the AC-12 setup: `xxx` opened in `t.other`; `cmd(t.other, ['status', '--json', '--lang', 'en'])` beside change-loop's `main(['state', '--change', 'xxx', '--lang', 'en'])` in `t.other`) | keys `id, where, icon, waitsForPlace, state` in that order; `state` deep-equals the command's entry with `root: null`; the command's own `root` is not null; `stageResults` kept | AC-1 (a readable change; the other keys unchanged) | fails | passes |
| J2 | same file, new: `... AC-1 a change whose state cannot be read has state null, and status --json still exits 0 with its other keys` (two open changes; one's `.openspec.yaml` made a directory, as `roadmap-named.test.mjs` line 1299 does) | exit 0; that change's `where` is `''` and `icon` `null` as today; every `state` is `null` (the one read failed, D-1), asserted for both ids | AC-1 (unreadable) | fails | passes |
| J3 | same file, new: `... AC-1 the probe through the injected ssh carries the other clone's state, root null` (`askMachine` with `localSsh`, the real `machine-probe.mjs` and `status --json`) | `data.changes[0].state.change` is `xxx`, `root` null, `stageResults` an array | AC-1 (through the probe) | fails | passes |
| C1 | same file, new: `... AC-2 AC-4 status --board with a machine that answered: the remote row carries its state less stageResults, root null, and avel is asked once` (`remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel' })`, `bbb` opened on `t.main`; `cmd(t.main, ['status', '--board', '--lang', 'en', '--machines', <avel at t.other>], { ssh: localSsh(calls) })`) | `aaa`'s row `state` deep-equals `state --change aaa` in `t.other` less `stageResults`, `root: null`; `bbb`'s row equals `state --change bbb` in `t.main` less `stageResults`; the ssh calls are exactly one `state` call to `avel` | AC-2, AC-4 (no probe per row) | fails | passes |
| C2 | same file, new: `... AC-3 status --board with a machine that does not answer: the remote row's state is null` (`silentSsh`) | `aaa`'s row `{ id, machine: 'avel', phases: null, state: null }` | AC-3 (no answer) | passes | passes |
| C3 | same file, new: `... AC-3 an older probe with no state: the remote row's state is null and the text board reads its where as before` (an ssh answering `{"version":1,"machine":"avel","changes":[{"id":"aaa","where":"Proposal","icon":null,"waitsForPlace":false}]}`) | JSON row `state: null`; `status`'s text row of `aaa` reads `Proposal · avel` | AC-3 (no `state`) | passes | passes |
| B1 | `roadmap-board.test.mjs`, new beside T-25: `change-state-other-machine AC-2 a remote row whose machine answered with a state carries it less stageResults, root null, keys in the probe's order` (pure: `machinesWorld()` with `bbb`'s answer gaining `state`, an entry with `stageResults` and `root: '/x/bbb'`) | the row's state equals the answer less `stageResults`, `root: null`; its keys are `entryOf`'s keys | AC-2 | fails | passes |
| B2 | same file, new: `... AC-3 a remote row of a machine that did not answer carries state null` (`answered: false, changes: []`) | null | AC-3 (no answer) | passes | passes |
| B3 | same file, new: `... AC-3 a remote row whose machine's answer has no state key carries state null` (`machinesWorld()` as is: `bbb` answered with no `state`) | null | AC-3 (no `state`) | passes | passes |
| B4 | same file, new: `... AC-3 a state null, a string or an array in the answer reads null` (one assert per value) | `isObject` guard | AC-3 (probe failed) | passes | passes |
| B5 | same file, new: `... AC-3 a remote row its machine's answer does not list carries state null` (`ccc` of `machinesWorld`, with `bbb` answering a state) | lookup by id | AC-3 | passes | passes |
| B6 | same file, new: `... AC-3 AC-4 a state in the answer changes neither the text board nor the row of this clone` (`boardOf` of the world with and without `bbb`'s `state` equal; `aaa`'s row equals `entryOf(f, 'aaa')` in both) | text board and local row unchanged | AC-3 (otherwise the same), AC-4 | passes | passes |
| B7 | same file, new: `... rowStateOf: a row of this clone is stateEntryOf of its action and facts, or null without them; a remote row is remoteStateOf` (three conditions, one assert each) | the one rule (D-2) | AC-2, AC-4 | fails | passes |
| O1 | same file, new after task 1.1: `... an outside entry open on another machine takes its state by rowStateOf, as an in-progress row does` (the merged `outsideJsonOf` on a world with an outside change whose `machine` is `avell` and whose answer carries a state) | the outside block follows D-2 | AC-2 (outside block) | fails | passes |
| E1 | `roadmap-named.test.mjs` lines 1314 to 1322, edited: the key list becomes `['id', 'where', 'icon', 'waitsForPlace', 'state']`, the title `... and status --json keeps its four fields and adds state` | the probe's key list | AC-1 (other keys unchanged) | passes | fails until edited |
| E2 | `roadmap-board.test.mjs` lines 647 to 651, comment only: the invariant says a row open on another machine carries its machine's answer less `stageResults`, `null` without one | none (comment) | none | passes | passes |
| E3 | `roadmap-board.test.mjs` lines 1097 to 1100, comment only: "a row open on another machine keeps `state: null`" gains "when its machine's answer carries none" | none (comment) | none | passes | passes |
| K1 | `roadmap-board.test.mjs` T-12 pure (line 233), T-25 (line 810), T-27 (line 1116), not edited: `machinesWorld`'s answers carry no `state` | an older answer gives null | AC-3 | passes | passes |
| K2 | `roadmap-board.test.mjs` T-12 on repositories (line 343), not edited: no `machines` setting, so no probe | no answer, null | AC-3 | passes | passes |
| K3 | `roadmap-board.test.mjs` T-20 (lines 520 to 571), `GOLDEN` (line 87 on), T-26 (lines 816 to 830), not edited: `printedBoard` and the golden texts use `machinesWorld` as is | the board's key paths and text | AC-3, AC-4 | passes | passes |
| K4 | `roadmap-loop-upfront-check.test.mjs` lines 169 to 197 (remote AC-5 status), 262 to 283, 293 to 310 (remote AC-12 probe), not edited | text board and the probe's other keys | AC-3, AC-1 | passes | passes |
| M1 | `model.test.tsx`, new beside line 79: `change-state-other-machine parseBoard reads a remote row's state as an entry, stageResults null and root null` | the parser takes a remote state | AC-2, AC-5 | passes | passes |
| K5 | `model.test.tsx` lines 79 to 80, 300 to 325 (boardCounts counts a remote id as working), 367, not edited | figures as today | AC-6 | passes | passes |
| S1 | `screens.test.tsx`, new: `change-state-other-machine AC-5 a line on another machine with a state reads open on it, then its stage and who acts, with the stage count, the marks and the time, in both languages` (`ONE({ inProgress: [{ id: 's', machine: 'avell', phases: 6, state: stateOf('s', { since: <12 min ago> }) }] })`, no `states` entry for `s`) | sub `aberta em avell · implementação, fase 2 de 6 · Claude age` (en, from an entry whose `stageTitle` is `Implementation`: `open on avell · implementation, phase 2 of 6 · Claude acts`), `right` the stage count, the marks of `stageMarks`, time `12 min`, no `press`, no `machine` | AC-5 (with state, named machine, both languages) | fails | passes |
| S2 | same file, new: `... AC-5 AC-6 a line on another machine waiting for the owner has the accent and the tint, and the Now box, the counts and the owes line do not count it` (one board: `a` running of this clone with its state in `states`, `s` on `avell` whose row state is `waiting-for-owner`) | the line's glyph `MOCK.accent`, `tint: true`, sub ends `você age`; the Now box's headline `text.now.nothingWaits`; the counts line `esperando você 0`; the owes line `você (0)` | AC-5 (owner), AC-6 | fails | passes |
| S3 | same file, new: `... AC-5 a line on a machine with no name and a state reads open on another machine first` (`machine: ''`) | sub starts `aberta em outra máquina · ` (en `open on another machine · `) | AC-5 (unnamed machine) | fails | passes |
| S4 | same file, new: `... AC-5 a line on another machine draws its row's state only, never the pane's states map` (row state at `proposal`, `states.s` at `implementation`) | the sub and count are the row's | AC-5, AC-6 | fails | passes |
| S5 | same file, new: `... AC-5 the real board of D-10 draws the remote card of aaa from avel's answer` (`fixtures/remote-run.ts`) | the `aaa` card's sub starts `open on avel · ` and its count and marks equal those `stageMarks` gives for the captured state; no press | AC-5 (real run) | fails | passes |
| S6 | `screens.test.tsx` lines 1553 to 1558, title edited only: `... a card on another machine with no state on its row carries no time, whatever the pane's states map says`; body unchanged | a remote card ignores the `states` map | AC-5 (no state) | passes | passes |
| K6 | `screens.test.tsx` lines 296 to 307 (D-7 #13), 355 to 364 (panels-board-extras 2.4), 462 to 500 (`TWO_BOARDS_VIEW`), not edited: their remote rows carry no state | today's row and figures | AC-5 (no state), AC-6 | passes | passes |
| H1 | `panel.test.tsx` lines 72 to 83, `boardWith` edited: an in-progress item may carry `state`, written only when given, so every existing call prints the same JSON | helper | none | passes | passes |
| P1 | `panel.test.tsx`, new: `change-state-other-machine AC-5 AC-6 the pane draws a remote row's state without a state read, no press, and the Now box and the band count nothing waiting` (the world's board: `a` of this clone running, `s` on `avell` with a `waiting-for-owner` state) | no `state --change s` run; no `change:s` or `open:s` press; the card's sub starts `aberta em avell · `; the Now box reads nothing waits; the band's waiting count is 0 | AC-5, AC-6 (end to end) | fails | passes |
| K7 | `panel.test.tsx` lines 1310 to 1320, 2124 to 2137, 2214 to 2224, not edited | no press, no machine Box on a remote card | AC-5 | passes | passes |

Each AC variant and its proof: AC-1 readable J1, unreadable J2, through the probe J3 and
`proof/real-run-probe.txt`, other keys unchanged J1 and E1; AC-2 B1, C1, B7, O1 and
`proof/real-run-board.txt` run (1); AC-3 no answer B2, C2 and run (2), no `state` B3, C3 and run (3),
failed state B4 and run (4), unlisted B5, otherwise the same B6; AC-4 B6, B7, C1 (one SSH call); AC-5
with state S1, S5, P1, owner S2, unnamed S3, row state only S4, no state K6, S6; AC-6 S2, P1, K5.

## Estimate

Optimistic 6 h, likely 9 h, pessimistic 13 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Merge of the sibling, the moved lines and deltas (1.1) | 1 | Integration | MEDIUM |
| openspec tests J1 to J3, C1 to C3, B1 to B7, O1, E1 to E3 and the red run (1.2, 1.3) | 2 | Testing | MEDIUM |
| `probeStates`, `remoteStateOf`, `rowStateOf`, `statusJson`, `boardJsonOf` (1.4) | 1 | Core | LOW |
| Doc lines of `docs/openspec-flow.md` (1.5) | 0.25 | Documentation | LOW |
| Real runs and the capture (1.6, 1.7) | 1.5 | Testing | MEDIUM |
| Panel tests M1, S1 to S6, P1, H1 and the red run (2.1, 2.2) | 1.5 | Testing | LOW |
| `stateLine`, `inProgressRows`, the type comment (2.3) | 0.75 | Core | LOW |
| README lines (2.4) | 0.25 | Documentation | LOW |
| Gates, the real-git rows and the scope check (1.9, 2.5, 2.6, 2.9) | 0.75 | Testing | LOW |

## Risks

| Risk | P × I | Mitigation |
|---|---|---|
| The sibling's merge reshapes `boardJsonOf` or `inProgressRows` more than described | MEDIUM × MEDIUM | task 1.1 re-locates by name and moves the table and deltas in the merge commit; an `outsideJsonOf` with no `machine` stops the implementer (D-7) |
| `status --json` grows past the probe's 15 s limit on a machine with many changes, so that machine reads as not answering | LOW × HIGH | D-10 times it before and after on this repository; above 10 s the coordinator is told before the gate |
| One unreadable change hides every state of its machine's answer (D-1) | LOW × LOW | accepted and tested (J2, run (4)); `where` and `icon` keep their per-change reads, so the text board is unchanged |
| The two machines' clocks differ, so a remote time is off by their skew | LOW × LOW | accepted: the time is in whole minutes and the clocks are kept by the system |
| The bundled `claude` binary refuses `plugin test` (rollout switch) | MEDIUM × LOW | `CONTRIBUTING.md`'s recipe (one `-p "ok"` call, then `--help` again) |
| A reviewer reads the tinted remote card as owed while the figures say 0 | LOW × LOW | D-4 and D-5 state it; the spec scenario of AC-6 says it |

## Assumptions

- `stateEntries` throws on a change it cannot read and returns entries keyed by `change` in id order
  (`change-loop.mjs` lines 2306 to 2333). If not, J2 fails and the implementer stops and reports.
- The probe of the other machine is the same devkit-openspec version (ADR 0020, "Every machine needs the
  same devkit-openspec version" in `docs/openspec-flow.md` line 326); an older one prints no `state` and
  reads as today (AC-3).
- `board-change-outside-roadmaps` lands with an `outside` entry shaped as an in-progress row (`id`,
  `machine`, `phases`, `state`), as the coordinator described on 2026-12-06; D-7 says what happens if not.
- `plugins/panel/` is one prefix key of `scripts/test-map.json`, so the new fixture needs no map edit.

## Dependencies

- ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0017, ADR 0020, ADR 0053: read; ADR 0042 is
  amended by ADR [change-state-other-machine].
- `remote-worker` (archived 2026-11-23): `askMachines`, `machine-probe.mjs`, `status --json`.
- `coordination-panels` (archived 2026-11-29): D-6 (no press on a remote line), D-22 (the row's entry).
- `change-state-stage-results` (merged, archive pending): `stageResults`, and the text of its
  `roadmap-coordination` delta this plan's MODIFIED requirement starts from.
- `board-change-outside-roadmaps` (lands first): the `outside` block, `outsideJsonOf`, `outsideRows`.
- ADR 0034 (release note, unnumbered ADR), ADR 0036 and ADR 0037 (the gates), ADR 0041 (the fake git),
  ADR 0046 (the train-head step).
