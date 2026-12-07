# Design

Change: `change-state-other-machine` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`requirements.md`, `proposal.md`, `specs/roadmap-coordination/spec.md`,
`specs/devkit-panel/spec.md`, `release.md`, `decisions.md`). Plan base: `57d1def4` on `main` `39087e63`.
Task 1.1 merged `origin/main` `64de2284` (train 82, `board-change-outside-roadmaps` included, PR 381) into
this branch: merged head `23d7bd2c`. Line numbers below are those of the merged head; the implementer
still re-locates each edit by its function name.

Plan revision of 2026-12-07 (approved by the coordinator as the owner's delegate; the owner accepted the
second amendment of ADR [change-state-other-machine] decision 1): D-1 now selects the changes the probe
computes a state for (one `stateEntries` call per selected change, which the second revision below
replaces with one read for the selected ids); AC-1, the ADDED requirement of the
`roadmap-coordination` delta, D-9's sentence of line 328, D-10, the rows J1 to J6, C1 and C4, and tasks
1.2 to 1.7 follow. Everything else of the plan stands. Readiness findings F-2 to F-5 (attempt 1, head
`aaa3f4ff`) are folded in: D-10 and task 1.6 compare the idle time with the probe's 15 s limit (F-2);
the tests J7 and J8 and the `runIndex` seam of `contextOf` (D-1) pin the two guards that had none (F-3);
D-1 names the reader of the placed-here side (F-4); task 1.3 says what C3 does on the base and what the
coordinator decides on its result (F-5).

Second revision of 2026-12-07 (the coordinator, as the owner's delegate, chose option (ii) on F-1, the
ADR's consequence against the per-change isolation): the per-change isolation is reverted. `probeStates`
makes one `stateEntries` read for all the selected ids, through a new `ids` option of `stateEntries`
(an edit of `change-loop.mjs`, test N1), and any failure of that read makes every `state` `null`, as
ADR [change-state-other-machine] decision 1's last sentence and its consequence on an unreadable change
say. AC-1's failure clause, the ADDED requirement's text and its scenario "A change that cannot be read",
D-1, D-6, D-7's table, the file table, J5, run (4) of D-10, the risks and tasks 1.2 to 1.4, 1.7 and 2.6
follow. J7, J8, the `runIndex` seam and the fixes of F-2 to F-5 stand.

Third revision of 2026-12-07 (the coordinator, as the owner's delegate, approved the cost bound): AC-7
sets, per selected change, at most 8 cpu-s, 400 git calls and 6 gh calls over the base, the call counts
deciding, measured in `proof/timing-loaded.txt`. D-10's time check, the Risks row on the probe's limit,
a second ADDED requirement of the `roadmap-coordination` delta ("The probe's states cost a bounded
amount per change", one scenario), task 1.6 and
the Workflow follow-up of tasks.md follow. The probe's 15 s limit stays as context only.

Readiness round 3 (head `81a30430`) fixes, artifacts only: the cpu-s deltas of `proof/timing-loaded.txt`
corrected (F-1); D-10's `proof/real-run-probe.txt` and task 1.6 describe the loaded-pair measurement,
with no idle run (F-2, superseding the idle comparison of F-2 of attempt 1 above); the test table's
"Before" column and a new paragraph under it state per test file what is red and green at the base, each
file run alone there by task 1.3b under the `Red at the base` rule of `openspec/config.yaml` (F-3).

## Context

Another machine is asked once per board read: `askMachines` (`roadmap-loop.mjs` line 696) sends
`machine-probe.mjs` over SSH (`askMachine`, line 151), which runs the installed pack's `roadmap-loop.mjs
status --json --lang <l>` in the machine's folder and prints its object. `statusJson` (line 2799) builds
that object: `{ version: 1, machine, changes: [{ id, where, icon, waitsForPlace }] }`, one entry per
unfinished change of the clone, from `whereOf` and `nextAction`. The answer lands in `f.machines[i].changes`
(`answered: false` and `changes: []` for a machine that did not answer), which `entriesOf` (line 212, the
`elsewhere` branch, line 223) reads for the text board's `where`.

The JSON board puts a state entry on each in-progress row through `boardJsonOf`'s `stateOf` (line 508):
`stateEntryOf(f.actions[id], f.stateFacts[id], { lang })` when `p.machine === null`, else `null`. ADR 0042
decision 2 wrote that rule ("`null` when ... the row is open on another machine") and its consequence
accepted the gap ("the probe's object, out of scope"). `change-state-stage-results` (archived
2026-12-06) added `stageResults` to the state command's entry and kept it off the board's rows (ADR 0053
decision 1).

`board-change-outside-roadmaps` (merged in train 82, archive pending) added the board's top-level
`outside` key. `statusBoard` (line 2851) reads the first roadmap's facts with `outside: true`
(`collectRoadmap`'s `outsideFacts`, line 843: `{ actions, stateFacts, phases }` of each unfinished change
no roadmap lists) and calls `outsideJsonOf(first, { listed, remote: shared.outsideClaims.claims })`
(line 2870). `outsideJsonOf` (line 545) builds two kinds of row:

- `own`, the changes of this clone (line 548): `{ id, machine: null, phases, state }`, `state` built
  inline by `stateEntryOf(read.actions[id], read.stateFacts[id], { lang })` from `f.outsideFacts`
  (line 550), null when either is missing;
- `far`, the claims on `origin` (`sharedReads`' `outsideClaims`, line 715, read from the remote-tracking
  refs only) that were read here, that no roadmap lists and that are no row or unfinished change of this
  clone (line 553): `{ id, machine: c.machine ?? null, phases: null, state: null }`, so the machine its
  claim names is carried and the state is always null.

The `first` facts `outsideJsonOf` receives come from `collectRoadmap`, which returns `machines: asked`
(line 868), `asked` being `shared.asked`, the one `askMachines` call of `sharedReads` (line 716). So at
that call site `f.machines` holds every listed machine's answer, the same one the in-progress rows read:
no edit of `statusBoard`, `sharedReads` or `collectRoadmap` is needed for the `outside` rows to read it.

The state command's entries are built by `stateEntries(cwd, { id, lang, env, openspec, gh })`
(`change-loop.mjs` line 2324, already exported): every unfinished change and every id a run file names,
in id order, or only `id` when it is given, each through `stateEntryOf(..., { stageResults: true })`; it
throws when one id cannot be read. It takes no list of ids: one `id` or all (line 2332, `const ids = id
!== null ? [id] : listingIds(...)`). Each call reads the run index and the roadmaps once, then per id
`unplacedAction`, `knownChange` and `nextAction` with its stages and stage results.

Which changes a machine holds, in the code's own terms:

- **Claimed by this machine on `origin`.** `remoteClaims(start, { env, gh })` (`change-loop.mjs` line
  2537), which `statusJson` already calls once (line 2836) for `nextAction`, returns `{ readable, origin,
  claims }`, `claims` a `Map` of id to `{ id, machine, places, placed }` read from each branch's
  `.openspec.yaml` (`claimOfRef`, line 2526; `x-devkit-machine`). `thisMachine()` (line 2509) is this
  machine's name in a claim (the hostname up to its first dot). An open writes `machine ?? thisMachine()`
  (`openChange`, line 2693) and pushes it, so a change opened on this machine is claimed by it. A branch
  this clone could not read has `machine: null` (`placed: null`) and is claimed by no machine;
  `remoteVerdict` (`roadmap-loop.mjs` line 1586) compares `claim.machine` with `thisMachine()` the same way.
- **Placed here.** The board's machine row counts the places this machine took (`boardRows`, lines 601
  to 603): the claims whose machine is this one and whose branch holds the approved plan (`placed: true`,
  a subset of the side above), or, in a conducted run, the ids of the run file's `occupied` record, "the
  places held" (`run-file.mjs` line 135; written by `placeDecision`, line 1099). `runIndexOf(start)`
  (`run-file.mjs` line 94, exported) reads every run file of the clone. The run file's `placed` record is
  not this: it names the changes a run opened for another machine (`decideRoadmap`, line 392), so it is
  not read.

Measured on 2026-12-07 (`proof/base-probe-timeout.txt`, transcribed from the first `proof/real-run-probe.txt`, which task 1.6 replaces): the
base probe (`git archive 39087e63 plugins/openspec`) `status --json` alone took 81.8 s real, 14.1 s user,
12.0 s sys on this repository under load 4 to 20, which exceeds `machine-probe.mjs`' `STATE_TIMEOUT_MS`
(15 s, line 36). It is a defect of `main`, not of this change: the Workflow follow-up of tasks.md names
it, and this plan does not fix it.

In the pane, `inProgressRows` (`plugins/panel/hooks/roadmap-panel.ts` line 107) returns for a row with
`machine !== null` one bare line (glyph, id, `sub: where`) and reads nothing else (lines 116 to 119). The
sibling's `outsideRows` (line 202) draws each `outside` row through `inProgressRows` under the key prefix
`outside`. `model.ts`'s `inProgressOf` (line 78) already parses any row's `state`, and `parseBoard`
(line 98) reads `outside` with it. `register.tsx`'s `rowStatesOf` (line 111) puts only rows with
`machine === null` into the pane's `states` map, the board's in-progress rows and then (line 115) the
`outside` rows, and every figure reads that map: `firstWaiting` and `nowBox` (`roadmap-panel.ts` lines 62
and 75), `owedIds`, `actingCount`, `boardCounts` and the sibling's `owesCounts` (`model.ts` lines 152,
162, 174, 185), and the band (`band.tsx` line 38). `owesCounts` adds each `outside` row by
`whoActs(states[id])`: one waiting for the owner to `you`, any other (a row on another machine included,
since the map never holds it) to `agents`.

## Decisions

**D-1 The probe's `state` (revised 2026-12-07).** `statusJson` gains one key per change, `state`, after
`waitsForPlace`. It holds an entry only for the changes this machine holds, the ones another machine's
board can ask it about (a remote row is found by the claim's machine, D-2); every other change prints
`state: null`. A new function in `roadmap-loop.mjs`, beside `statusJson`:

- `probeStates(ctx, lang, { start, claims, ids })`: `claims` is the `remoteClaims` answer `statusJson`
  already reads (line 2836), `ids` the ids of `unfinished(start, ...)` that `statusJson` prints. The
  selected ids are, in `ids`' order, each `id` for which `claims.claims.get(id)?.machine ===
  thisMachine()` (claimed by this machine on `origin`) or which is a key of the `occupied` record of some
  run file of `runIndexOf(start)` (placed here, Context). When no id is selected, no call is made and
  the `Map` is empty. Otherwise one call `stateEntries(ctx.cwd, { ids: selected, lang, env: ctx.env,
  openspec: ctx.openspec, gh: ctx.gh })` inside one `try`: its entries come back one per selected id, in
  that order, and each goes into a `Map` under its id (the entry's `change`) as `{ ...entry, root: null }`
  (the key keeps its place; `stageResults` is kept, so the value is the state command's entry less its
  folder, A2); a throw leaves the `Map` empty, so every `state` is `null`. The run files are read once,
  by `ctx.runIndex(start)`, inside its own `try` (a throw reads as no place held: only the claimed side
  selects). Returns the `Map`.
- `stateEntries` (`change-loop.mjs` line 2324) gains one option, `ids` (default `null`): line 2332
  becomes `const list = id !== null ? [id] : ids !== null ? ids : listingIds(start, runs, { env, gh })`
  (named as the implementer finds clearest), so `ids` gives the entries of those ids in that order, with
  the run index and the roadmaps read once per call as for one `id` (roadmap-named-nits R1's invariant);
  an id it cannot read throws as today. `id` given wins, as today; with neither, the listing as today, so
  its other callers (`state` command, `change-loop-release-note.test.mjs`, `roadmap-named.test.mjs`) are
  unchanged. Its header comment names the option. Test N1.
- `contextOf` (line 3167) gains one injected reader, `runIndex`, defaulting to `runIndexOf`, so `main(argv,
  { runIndex })` can make the run files unreadable for test J8 without breaking the other reads of
  `status --json` (`whereOf` and `nextAction` read the run files their own way and keep doing so). Only
  `probeStates` reads `ctx.runIndex`; `stateEntries` keeps its own `runIndexOf` call.
- `statusJson` reads `unfinished` once into a list (today it maps it directly), calls `probeStates` once
  with that list's ids, before its loop, and sets `entry.state = states.get(u.id) ?? null` after the
  existing `try` blocks. The listing's other ids (a run file's starts or declared ends that are not
  unfinished changes) are not printed: `changes` keeps today's ids and order. A change of that clone that
  no roadmap lists is an unfinished change there, so it is printed with its `state` like any other when
  its machine holds it (the `outside` rows of D-2 read it).
- `stateEntries` is added to the import list from `./change-loop.mjs` (lines 49 to 53) and `runIndexOf`
  to the import list from `./run-file.mjs` (line 40); `run-file.mjs` is not edited, and `change-loop.mjs`
  only by the `ids` option above.

One read for the selected ids means that when the states cannot be read (one selected change the state
command cannot read, the roadmaps or the run index unreadable), every `state` is `null`: ADR
[change-state-other-machine] decision 1's last sentence ("When the clone's states cannot be read, every
`state` is `null`") and its consequence (one change the machine cannot read makes every state of its
answer `null` for that read, the state command failing as a whole) are true of this rule as written.
When no change is selected (`origin` unreadable, so no change is claimed, and no run file holds a
place), every `state` is `null` too. `where`, `icon` and `waitsForPlace` keep their own per-change `try`
and print as today, and `status --json` exits 0 (AC-1). The cost is one state command's per-change work
for each change the machine holds, about 9.8 s each under load 16 to 20 as measured
(`proof/base-probe-timeout.txt`, from the first real run), with the run index and the roadmaps read once
for all of them, instead of one per unfinished change: the time check of D-10 measures it.

Who reads each side. A board finds a remote row's answer by its machine only: `remoteStateOf(f, host,
id)` looks for the machine whose `host` equals the row's `machine`, which is the machine the claim on
`origin` names as the board's own clone reads it (`boardPlaces` line 458 for a roadmap's in-progress row,
`outsideJsonOf`'s `far` row for the `outside` block), then for `id` in that machine's answer. So:

- the claimed side (the claim this clone reads names `thisMachine()`) is read by any other machine's
  board whose `machines` setting lists this machine under that name, the case ADR 0020 assumes;
- the placed-here side (a run file of this clone holds the place, and the claim this clone reads names
  another machine or no machine) is read by another machine's board only when that board's clone reads
  the claim with the name its `machines` setting lists this machine under. That happens when this clone
  read the claim with no machine (its branch not current here and GitHub unread, while the board's clone
  read it whole: the case test J7 pins on the probe's side) and when the claim names a name this machine
  had at its open and the board's `machines` setting still lists (the hostname changed since, see
  Assumptions). When the claim this clone reads names `thisMachine()`, the change is on the claimed side
  and the placed-here side adds nothing. A change held here whose claim names a machine the board lists
  under another host is asked of that host, and no board reads this machine's entry for it: its
  share of the `stateEntries` read is paid with no reader, bounded by the places a run holds (two or three), and the
  time check of D-10 counts it in `n`.

Rejected: one `stateEntries` call for every change (the first plan; it costs a state for every
unfinished change of the clone, past the probe's 15 s limit as measured); one `stateEntries` call
without `id` and a filter of its entries (the same cost: the state command's work is per change, so
every unfinished change would be computed to keep a few); one `stateEntries` call per selected change,
each in its own `try` (the first revision: it keeps the other states when one change cannot be read,
which the accepted ADR's decision 1 and consequence do not say; the coordinator chose the ADR's words, and
the isolation is a candidate follow-up of tasks.md); selecting by the claim alone (a change placed here whose claim this clone read with
no machine, its branch not current here, would print no state though its run holds its place); reading
the run file's `placed` record (it names the changes opened for another machine, the opposite side);
making the run files unreadable for J8 by a git shim (the shim would also break `whereOf` and
`nextAction`, so the other keys could not be pinned as unchanged); exporting `probeStates` and testing it
alone for J8 (it would not prove that `status --json` still exits 0 with its other keys);
building the entry from `statusJson`'s own `nextAction` (a second copy of the entry builder, without the
state command's unplaced and archived stand-ins or its run-facts lookup, against ADR 0017 decision 1);
dropping `stageResults` from the probe (AC-1 says the entry as the state command prints it; the board
drops it, D-2).

**D-2 One rule for a row's state.** Two exported functions in `roadmap-loop.mjs`, right before
`boardJsonOf`:

- `remoteStateOf(f, host, id)`: `const s = f.machines?.find((m) => m.host === host)?.changes?.find((c) =>
  c.id === id)?.state`; when `isObject(s)` it returns `s` without its `stageResults` key and with `root:
  null` (every other key in the order the probe printed it), else `null`. A machine that did not answer
  has `changes: []`, an older probe prints no `state`, a probe that could not read its states prints
  `null`: each reads `null` (AC-3). It reads the same place `entriesOf` reads `known` from (line 224);
  `entriesOf` is not edited.
- `rowStateOf(f, p, lang, local = f)`: `local` holds the facts of this clone's rows, `{ actions,
  stateFacts }` (the roadmap's `f` itself by default). `p.machine === null` gives `stateEntryOf(
  local.actions[p.id], local.stateFacts[p.id], { lang })` when `local.actions?.[p.id]` and
  `local.stateFacts?.[p.id]` both exist, else `null` (AC-4, byte-identical to today's `stateOf` with the
  default `local`); any other `p.machine` gives `remoteStateOf(f, p.machine, p.id)`.

`boardJsonOf`'s inline `stateOf` (line 508) is replaced by `rowStateOf(f, p, lang)`; its header comment
(lines 501 to 504) says a remote row carries its machine's answer.

The merged `outsideJsonOf` (line 545) takes every row's state through the same `rowStateOf`, with
`local = f.outsideFacts ?? {}`; its inline `stateEntryOf` (line 550) goes, so `rowStateOf` holds the one
`stateEntryOf` call of `roadmap-loop.mjs`:

- an `own` row (`machine: null`) gets the value it gets today: the same `stateEntryOf` of
  `f.outsideFacts`' action and run facts, null when either is missing or `outsideFacts` is absent (the
  sibling's O-2, O-11 to O-13 hold unchanged);
- a `far` row whose claim names a machine gets `remoteStateOf(f, c.machine, id)`: the probe's answer for
  that id in `f.machines`, found by `host === c.machine` and then its `changes` entry by `id`, exactly as
  an in-progress row open on another machine; null when that machine is not listed, did not answer, did
  not list the change or printed no `state` (the sibling's O-4 and O-5, which list no machine, hold);
- a `far` row whose claim names no machine (`machine: null`) takes the `machine === null` branch with
  `f.outsideFacts`, which never holds its id (`far` leaves out every unfinished change of this clone, line
  552), so its state stays null, as D-3 keeps for a roadmap line claimed with no machine name.

`outsideJsonOf`'s selection and order of rows, its `phases` and its header comment's other words are
unchanged; the comment (lines 540 to 544) says a row on another machine carries its machine's answer.
Rejected: passing the probe's entry whole (the board's rows would carry `stageResults` and another
machine's folder, against AC-2 and ADR 0053 decision 1); rebuilding the entry here from the probe's
`where` and `icon` (a second builder, and no stages to draw); routing only the `far` rows through
`rowStateOf` and keeping the inline `stateEntryOf` for the `own` rows (two copies of the local rule, and
task 1.4's count of one `stateEntryOf(` call would fail); a second helper for the `outside` block.

**D-3 What stays.** The text board (`boardRows`, `remoteText`, line 598), `entriesOf`, `boardPlaces`'s
remote branch (line 458: `machine: far.machine ?? null`, so a claim with no machine name stays a row with
`machine: null` and no state, as today), `askMachines`, `askMachine`, `machine-probe.mjs`, the `machines`
setting, the claim on `origin`, `sharedReads`, `collectRoadmap` and `statusBoard` are not edited (A1, A5).
The machines are asked once each per board read, as before, and no row adds an SSH call (AC-4): the
`outside` rows read the same answers.

**D-4 The remote line in the pane.** In `plugins/panel/hooks/roadmap-panel.ts`, the drawing of a state
(lines 127 to 146) moves into one helper, `stateLine(state, line, text, ctx)`, which returns the fields a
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

`outsideRows` (line 202) is not edited: it draws each `outside` row through `inProgressRows`, so a row of
`outside` open on another machine draws through this branch under its `outside:line:<id>` key.

The mock of these cards is `mock/in-progress-group.html`; `mockup.md` maps each of its elements (id, sub,
stage count, dots, time, glyph, tint, absent press and absent machine row) to the field and function above.
Card 3 (`state` null) is today's row: the tests that pin it compare against the current output and are not
edited. Card 2b's accent moves neither the owes line nor the Now box: tests S2 and S7 are those guards.
The words lead the sub so the time stays next to who acts, as on a card of this clone. The glyph and tint
follow who acts, as on a card of this clone; the figures do not (D-5). `changePress`'s comment ("A line
on another machine has none", line 100) and `inProgressRows`' comment (line 106) say so. No label is
added: the words are `text.roadmap.otherMachine` and `anotherMachine`, the rest the labels a card of this
clone uses. Rejected: the words on a machine row with no Open press (the requirements and the current spec
keep a remote card with no machine row); a remote row in the `states` map (the Now box and the counts would
count it, against AC-6).

**D-5 The figures stay with this clone (AC-6).** `rowStatesOf` (`register.tsx` line 111) keeps its two
`l.machine === null` filters (the board's rows and, line 115, the `outside` rows) and is not edited;
`nowBox`, `firstWaiting`, `owedIds`, `actingCount`, `boardCounts`, `owesCounts`, `inProgressSum` and the
band are not edited. So a remote row never counts as waiting for the owner whatever its state says, and
keeps counting where it counted before: a roadmap's remote row in progress and working in the counts and
owes lines (as the spec's "Two boards" scenario reads today), an `outside` remote row among the agents of
the owes line (`owesCounts` reads `states[id]`, which never holds it). The `devkit-panel` delta's MODIFIED
"The roadmap panel ends with who owes the next action" says so, with a scenario. `model.ts`'s parser is not
edited: `inProgressOf` already reads a remote row's state with `stateEntryOf`, a missing `stageResults` as
`null`, in a group and under `outside`.

**D-6 Comments and types.** `plugins/panel/types/index.d.ts` line 7: `PanelsInProgress`' comment says
the state is `null` with no readable action, and on another machine when that machine did not answer or
printed no state; a remote row's entry has no `stageResults` and a null `root`. The code comments of
`statusJson` (lines 2797 to 2798), `boardJsonOf` (lines 501 to 504), `outsideJsonOf` (lines 540 to 544)
and the usage comment of line 17 (`status --json` is what another machine's probe runs) gain the `state`
key where they list the object. `statusJson`'s comment says the `state` is the entry of a change this
machine claims or holds a place for and `null` for any other, and its sentence "It reads no roadmap and
no run file" becomes: it reads the run files only for the places held here (`probeStates`), writes
nothing and probes nothing. `probeStates` carries its own comment: the selection, one `stateEntries` read
for the selected ids, a throw nulls every state (D-1).

**D-7 Siblings on the same functions.** Coordinator's order, 2026-12-06: `board-change-outside-roadmaps`
lands first and this change second. It landed in train 82 (PR 381), and task 1.1 merged it (merged head
`23d7bd2c`); its folder is still under `openspec/changes/` (archive pending). `change-state-stage-results`
is archived (`openspec/changes/archive/2026-12-06-change-state-stage-results/`). What the merge left on
the functions this change edits or relies on, by name:

| Function | File | This change | `board-change-outside-roadmaps` (merged) |
|---|---|---|---|
| `statusJson` | `roadmap-loop.mjs` | edits (D-1) | not edited |
| `probeStates` | `roadmap-loop.mjs` | new (D-1): selects by claim and place, one `stateEntries` read for the selected ids | none |
| `runIndexOf` | `run-file.mjs` | imported, not edited (D-1) | not edited |
| `contextOf` | `roadmap-loop.mjs` | edits: the injected `runIndex`, default `runIndexOf` (D-1, J8) | not edited |
| `remoteClaims`, `thisMachine` | `change-loop.mjs` | already imported, read, not edited (D-1) | not edited |
| `remoteStateOf`, `rowStateOf` | `roadmap-loop.mjs` | new (D-2) | none |
| `boardJsonOf` (`stateOf`) | `roadmap-loop.mjs` | edits (D-2) | not edited (the `outside` key is `statusBoard`'s) |
| `outsideJsonOf` | `roadmap-loop.mjs` | edits: every row's state through `rowStateOf` (D-2) | new: `own` rows `machine: null` with the `outsideFacts` entry, `far` rows `machine: c.machine ?? null` with `state: null` |
| `boardPlaces`, `collectRoadmap`, `sharedReads`, `statusBoard` | `roadmap-loop.mjs` | read, not edited | edited: the `unlisted` flag, `outsideFacts`, `outsideClaims`, the `outside` key; `f.machines` reaches `outsideJsonOf` through `first` |
| `entriesOf`, `askMachines`, `askMachine` | `roadmap-loop.mjs` | read, not edited | not edited |
| `stateEntries` | `change-loop.mjs` | edits: the `ids` option (D-1, N1); called once by `probeStates` | not edited |
| `stateEntryOf` | `change-loop.mjs` | called, not edited | not edited |
| `inProgressRows`, new `stateLine` | `roadmap-panel.ts` | edits (D-4) | not edited; the new `outsideRows` calls `inProgressRows` |
| `rowStatesOf` | `register.tsx` | read, not edited (D-5) | edited: the `outside` rows of this clone added |
| `parseBoard`, `inProgressOf` | `model.ts` | read, not edited | `parseBoard` reads `outside` |
| `boardCounts`, `owedIds`, `actingCount`, `owesCounts` | `model.ts` | read, not edited | new `owesCounts` |
| `boardWith` (test helper) | `panel.test.tsx` | edits (H1) | not edited; new `withOutside` (not edited here) |
| `fixtures/board.ts` | panel fixtures | not edited | edited: one `outside` row of this clone, `state` null |

The merged `outsideJsonOf` gives a `far` entry the machine its claim names, so the stop D-7 planned (an
entry with no `machine`) does not apply: D-2 routes those entries through `rowStateOf`.

Spec deltas: the sibling's deltas add the requirements "The JSON board lists the unfinished changes no
roadmap lists" and "The outside list leaves the text board and the roadmaps' boards as they are"
(`roadmap-coordination`) and "The roadmap panel draws the changes outside the roadmaps" (`devkit-panel`),
and modify "The roadmap panel ends with who owes the next action". This change's deltas MODIFY those four
from the sibling's text, every sentence and scenario kept: a sentence on a row open on another machine,
the WHEN of the scenarios that pin a remote `outside` row's `state: null` narrowed to no machine answering,
and one scenario each for an `outside` row on another machine with its state. `openspec validate --strict`
passes, and notes that archive would refuse the two MODIFIED blocks of requirements the sibling ADDED
until the sibling's archive writes them into `openspec/specs/`: the sibling's archive lands before this
change's archive (Workflow follow-up of tasks.md). The MODIFIED requirements this plan had before the
merge ("The status command prints every roadmap's board as JSON", "The status board names the roadmap of
a named roadmap's open change", and the three `devkit-panel` ones) are not touched by the sibling's deltas
and keep their text, which is the canonical text of this merged tree.

**D-8 The decision record.** ADR 0042 decision 2 says an in-progress row's state is `null` when "the row
is open on another machine", and its consequences accept "A change open only on another machine has no
state on this clone ... (Accepted: the probe's object, out of scope)". This change reverses that, so it
carries `docs/adr/change-state-other-machine.md` (status `proposed`, unnumbered, ADR 0034), listed by
`decisions.md`, amending that part of decision 2 and that consequence; ADR 0042 is not edited. ADR 0053
decision 1 (the rows carry no `stageResults`) holds for a remote row too, in a group or under `outside`.
The project keeps no ADR index file and `openspec/config.yaml`'s ADR list is not edited (as
`change-state-stage-results` did). The owner accepts the record before the first review round; the
delivery numbers it and runs the train-head step (ADR 0046).

**D-9 Documents.**

- `docs/openspec-flow.md` line 328 ("Other machines"), after the sentence that begins "`/devkit status`
  lists what is open on each machine": one sentence saying that each machine's answer also carries the
  state entry of each change that machine claims or holds a place for (`status --json`'s `state`, its
  folder left out; `null` for any other change), so the JSON board's row (in a roadmap's group or under
  `outside`) and the roadmap panel show a remote change's stage, who acts and time; a machine that does
  not answer or runs an older devkit-openspec shows the row as before. Revised 2026-12-07: task 1.5 had
  written "each of its changes' state entry", which the revised D-1 no longer makes true; the task is
  reopened for this sentence only, and line 362 stays as written.
- `docs/openspec-flow.md` line 362 ("What it reads"): "whose in-progress rows and `outside` rows carry
  each change's state entry" gains "(a row open on another machine, the entry its machine answered)".
- `plugins/panel/README.md` line 20: "A line open on another machine says so and has no press and no
  machine row." becomes: it says so and, when its machine answered with its state, shows its stage, who
  acts, the stage count, the dots and the time; it has no press and no machine row, and the Now box and
  the counts never count it as waiting for you. In the same line, the owes sentence's "(one waiting for
  you in n, any other in m; an archived one in neither)" becomes "(one of this clone waiting for you in
  n, any other in m, one open on another machine whatever its state; an archived one of this clone in
  neither)", and the outside block's "one open on another machine says so and has no press" gains "and
  shows its state as under In progress". Line 32's "(the board's `outside` rows of this clone carry their
  entries too; a row with no entry, or open on another machine, is drawn with no state)" becomes "(the
  board's `outside` rows of this clone carry their entries too; a row open on another machine carries the
  entry its machine's probe answered, less its stage results and its folder; a row with no entry is drawn
  with no state)".
- No test reads these sentences (searched on the merged head: `says so and has no press`, `open on
  another machine, is drawn`, `lists what is open on each machine`, `whose in-progress rows`, `one waiting
  for you in n`, in `plugins/`, `scripts/` and `.compozy/`; the hits are code comments of `register.tsx`
  and `panel.test.tsx` line 3, which pin nothing).

**D-10 The real runs.** Two, both in phase 1, saved under `proof/` as extracted lines (home folder written
`~`, no raw transcript):

- `proof/real-run-probe.txt` (revised 2026-12-07 to the loaded-pair measurement the coordinator approved
  as the owner's delegate; the idle three-command run of the first revision is dropped and no idle run is
  owed; the file of the first rule is replaced, its base line kept in `proof/base-probe-timeout.txt`): the
  record of the branch's run in the time check below, the branch2 run of `proof/timing-loaded.txt`
  (`node plugins/openspec/hooks/roadmap-loop.mjs status --json --lang en` at `3aff8c71`, from this
  worktree's root, its stdout and its git and gh call log kept in the scratchpad). A scratch script
  extracts from that stdout and call log, and from the base2 run's stdout of the same pair: per change
  of the branch's answer, whether it is selected, its keys, `state.change`, `state.root` and the length
  of `state.stageResults` or `state null`, and the calls naming it in the base2 and branch2 call logs;
  the count `n` of selected changes; and the base2 run's keys. The run saved no claim (the call log holds
  the commands, not their output), so a change carrying a state is read as selected (claimed by
  `thisMachine()` or placed here) and one with `state null` as unselected; the call counts show the
  branch read no state for an unselected change (as many calls naming it as the base run). The file's
  first line is `# <command> at 3aff8c71602cc018c19bab218ea6056d42893d71` and its last `# exit 0`, as
  every saved output of tasks.md. The checks: every change has the keys `id, where, icon, waitsForPlace,
  state` in that order; a selected change's `state.change` is its id and its `state.root` null; an
  unselected change has `state null` and no more calls naming it than in base2; the base has no `state`.
- The time check (revised 2026-12-07, AC-7): `proof/timing-loaded.txt` holds it, two alternating pairs
  of the base's and the branch's `status --json --lang en` run back to back from this worktree's root,
  each with `real`, `user`, `sys`, the git and gh calls counted by a `PATH` shim, the changes listed, the
  ones carrying a `state`, and the 1/5/15-minute load at its start and end. The machine was not idle
  (load 13 to 45), and the coordinator accepted the loaded pairs: no idle run is owed. The bound,
  approved by the coordinator as the owner's delegate: per selected change, the branch adds at most 8
  cpu-s (user plus sys), 400 git calls and 6 gh calls over the base on the same repository; the git and
  gh call counts decide, the cpu-s is recorded beside them, and a probe on a machine with `n` selected
  changes costs the base plus `n` times that. Each pair's delta divided by its 4 selected changes: pair
  1 cpu 23.4 / 4 = 5.85 s, git 1365 / 4 = 341, gh 17 / 4 = 4.3; pair 2 cpu 27.8 / 4 = 6.95 s, git 1301 / 4
  = 325, gh 22 / 4 = 5.5: every figure is within the bound, so AC-7 passes. The probe's own limit, 15 s
  (`STATE_TIMEOUT_MS`, `machine-probe.mjs` line 36), is context only: the base alone takes 78 to 113 s
  real on this repository, past it without this change (a follow-up of `main`, tasks.md).
- `proof/real-run-board.txt`: a scratch script (scratchpad, never in the tree) builds the two clones of
  `remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: <me>, zzz: <me> })`, `<me>` being `thisMachine()` (`zzz`
  on no roadmap, open on the other clone; both clones run on this host, so a claim the other clone's probe
  reads as its own names this host), and opens `bbb` on the main clone (the fixtures of
  `roadmap-loop-upfront-fixtures.mjs`, real git), then runs through `roadmap-loop.mjs`'s `main` with an
  injected ssh and `--machines '[{"host":<me>,"folder":<other clone>,"places":2}]'`: (1) `localSsh`, the
  real `machine-probe.mjs` piping the real `status --json` of the other clone; (2) `silentSsh`; (3) an ssh
  that runs the base pack's probe (an `installed_plugins.json` pointing at the base copy), the older probe
  with no `state`; (4) `localSsh` after `aaa`'s `.openspec.yaml` is made a directory in the other clone,
  the failure path. Then, on two fresh clones of `remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: 'avel',
  zzz: 'avel' })` with `--machines '[{"host":"avel",...}]'` and the other clone's default run file given
  `occupied: { aaa: { at } }` (the `putRun` fixture): (5) `localSsh`, the placed-here side (`aaa`, claimed
  by `avel` but held here) and the other-machine side (`zzz`). Each run prints `status --board --lang en`'s
  rows of `aaa` and `bbb`, its `outside` row of `zzz` and the ssh calls; runs (1) and (5) also print
  `change-loop.mjs state --change aaa --lang en` (and, in run (1), `--change zzz`) in the other clone and
  a deep-equal check of each row against its entry less `stageResults`, `root` null. The expected rows:
  run (1) `aaa` and `zzz` carry their entries; runs (2) and (3) both `null`; run (4) `aaa` and `zzz`
  both `null` (one unreadable selected change makes every state of the other clone's answer `null`, D-1;
  the run also prints the other clone's `status --json` exit code, 0, and its four other keys for `aaa`
  and `zzz`, which equal run (1)'s but for `aaa`'s `where` `''` and `icon` `null`); run (5) `aaa` its entry and `zzz`
  `null`; `bbb`'s row the same in runs (1) to (4). Run (1)'s board stdout, folders rewritten to `/w/...`
  and every `<me>` rewritten to `avel`, becomes `plugins/panel/hooks/fixtures/remote-run.ts`
  (`REMOTE_BOARD_STDOUT`, a String.raw literal) for test S5, which reads the cards as `open on avel`.

## Rollback

Revert the merge. The probe's `state` and a remote row's state are additive; an older board reader or
panel ignores them, and a reverted board prints `null` on remote rows again. Nothing is stored.

## Implementation plan

Dependency order: the merge of the sibling (task 1.1, done at `23d7bd2c`); the probe and the board in
`roadmap-loop.mjs`, their tests and the real runs (phase 1); then the pane's drawing, its tests and the
capture (phase 2), which reads what phase 1 prints.

**Per surface.**

- `plugins/openspec`: D-1 to D-3, D-6 (`roadmap-loop.mjs`), D-1's `ids` option of `stateEntries`
  (`change-loop.mjs`); tests J1 to J8, N1, C1 to C4, B1 to B9, O1, edit E1, comment edits E2 and E3;
  `docs/openspec-flow.md` lines 328 and 362.
- `plugins/panel`: D-4 to D-6; tests M1, S1 to S7, P1, P2, helper edit H1, fixture `remote-run.ts`;
  `plugins/panel/README.md` lines 20 and 32; `types/index.d.ts` line 7.

**Files.**

| Action | Path |
|---|---|
| Modify | `plugins/openspec/hooks/roadmap-loop.mjs` (D-1, D-2, D-6) |
| Modify | `plugins/openspec/hooks/roadmap-board.test.mjs` (B1 to B9, O1, E2, E3) |
| Modify | `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` (J1 to J8, C1 to C4) |
| Modify | `plugins/openspec/hooks/change-loop.mjs` (`stateEntries`' `ids` option and its header comment only, D-1) |
| Modify | `plugins/openspec/hooks/roadmap-named.test.mjs` (E1, N1) |
| Modify | `docs/openspec-flow.md` (lines 328 and 362) |
| Modify | `plugins/panel/hooks/roadmap-panel.ts` (D-4), `plugins/panel/types/index.d.ts` (D-6) |
| Create | `plugins/panel/hooks/fixtures/remote-run.ts` (D-10, S5) |
| Modify | `plugins/panel/hooks/model.test.tsx` (M1), `screens.test.tsx` (S1 to S7), `panel.test.tsx` (P1, P2, H1) |
| Modify | `plugins/panel/README.md` (lines 20 and 32) |
| Create (plan) | `docs/adr/change-state-other-machine.md`, this change's `decisions.md` |
| Not edited | `plugins/openspec/hooks/change-loop.mjs` but `stateEntries` (`remoteClaims` and `thisMachine` are already exported), `plugins/openspec/hooks/run-file.mjs` (`runIndexOf` is already exported), `plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs` (`remoteProject` already takes any machine name), `machine-probe.mjs` (its `STATE_TIMEOUT_MS` included: the base timeout is a follow-up), `plugins/panel/hooks/model.ts`, `register.tsx`, `band.tsx`, `text.ts` (no new label), `fixtures/board.ts`, `scripts/test-map.json` (no file added or moved under the suite's folders; `plugins/panel/` is one prefix key), ADR 0042, `openspec/config.yaml`, `plugins/openspec/README.md` (names no field of the probe; searched), the sibling's change folder |

## Tests

**Search of the replaced rules and pinned shapes.** Searched, on the merged head, every `*.test.mjs`,
`*.test.tsx` and fixture under `plugins/`, `scripts/` and `.compozy/` for `waitsForPlace`, `status',
'--json'`, `machine:` with `avell`/`avel`/`''`, `anotherMachine`, `otherMachine`, `aberta em`, `open on `,
`state: null`, `machine !== null`, `STATE_PATHS`, `printedBoard`, `printedOutside`, `machinesWorld`,
`answered(`, `avelAnswers`, `rowStatesOf`, `boardWith(`, `withOutside`, `outsideJsonOf`, `owesCounts`,
`claimOf(`, and the doc sentences of D-9. Every hit that asserts a touched shape is a row below. Read and
found not to pin it: `roadmap-loop-upfront-board.test.mjs` (machines answers with no `state`, text board
only), `change-loop-remote-worker.test.mjs` (claims, no probe keys), `status-line.test.mjs`.

**Search of the revision (2026-12-07): tests that pin the probe's per-change keys.** Searched on the
branch head `9a588c5c`, in `plugins/openspec/hooks/*.test.mjs`, `plugins/openspec/hooks/*fixtures.mjs`
and `plugins/panel/hooks/*`, for `probeStates`, `'status', '--json'` and `status --json`,
`waitsForPlace` (alone and on a line with `state`), `changes: [` in a probe answer, `machine-probe` and
`askMachine(`. `probeStates` is not exported and no test names it. The panel's files have no hit: the
pane reads the board, never the probe. Each hit, with what the revision does to it (the node suite for
all of them; "phase gate" is `--own-files --direct`, "evidence gate" is `--own-files`):

| File and lines | Invariant | Layer | Gate | Revision |
|---|---|---|---|---|
| `roadmap-loop-upfront-check.test.mjs` 341 to 352 (old J1) | a held change's `state` is the state command's entry, `root` null | `statusJson` through `main` | phase gate | edited: becomes J1, the claim names `thisMachine()` instead of `avel` (under the revised rule a claim naming `avel` is another machine's, J4) |
| same file 354 to 367 (old J2) | one unreadable change; old assertion "every `state` null" | `statusJson` through `main` | phase gate | edited: becomes J5, both changes claimed by `thisMachine()`, every `state` `null` once one is unreadable (second revision), exit 0 and the other keys pinned against a first run |
| same file 369 to 378 (old J3) | the probe over the injected ssh carries a state | `askMachine`, `machine-probe.mjs`, `statusJson` | phase gate | edited: becomes J6, the claim names `thisMachine()` |
| same file 380 to 390 (C1) | a remote row carries its machine's answer; one SSH call | `status --board` through `main`, `localSsh` | phase gate | edited: the claim of `aaa` and the `--machines` host are `thisMachine()`, the row's `machine` is `thisMachine()` |
| same file 392 to 395 (C2), 397 to 404 (C3) | no answer, an older answer: `state` null | `status --board` through `main` | phase gate | not edited: they assert `null` from the board's side, whatever the other clone prints |
| same file 406 to 413 (C4) | an `outside` row on another machine carries its answer; `null` when silent | `status --board` through `main`, `localSsh` | phase gate | edited: `zzz` claimed by `thisMachine()`, the `--machines` host `thisMachine()` |
| same file 175 (`remote AC-5 status`, pure answers with no `state`), 291 to 320 (`remote AC-12 probe`: ids, `icon`, `waitsForPlace`, `where`, the ids of `status --json`) | the probe's other keys and the text board | `boardOf`, `askMachine`, `statusJson` | phase gate | not edited: they assert no `state` and the other keys stay (K4) |
| `roadmap-named.test.mjs` 1316 to 1324 (E1) | the key list `id, where, icon, waitsForPlace, state` of every change | `statusJson` through `main` | evidence gate | not edited by the revision: every change still prints `state`, an entry or `null` |
| `roadmap-board.test.mjs` 80 (`machinesWorld`), 898 (B8, B9), 1468 (O1) | the board's reading of an answer | `remoteStateOf`, `rowStateOf`, `outsideJsonOf` (pure) | phase gate | not edited: the answers are injected, so which changes the probe selects does not reach them |
| `project-loop-documents.test.mjs` 298 | a slice is no change of `status --json` (ids only) | `statusJson` through `main` | evidence gate | not edited: ids only |
| `roadmap-loop.test.mjs` 1829 (`fresh-base-check 14`) | `status --json` never fetches | `statusJson` through `main`, the git shim | phase gate | not edited: `stateEntries` calls `nextAction` with no `fetchBase` (its default `false`, `change-loop.mjs` line 1725), so a selected change adds no fetch |
| `test-suite.test.mjs` 2389, `git-seam.test.mjs` 101 to 430 | the map entry and the copied seam block of `machine-probe.mjs` | the suite runner, the seam copies | `git-seam.test.mjs` evidence gate; `test-suite.test.mjs` not selected | not edited: `machine-probe.mjs` is not edited |
| `change-loop-release-note.test.mjs` 422 | a CHANGELOG sentence says `status --json` never fetches | release note | evidence gate | not edited: still true |
| `roadmap-named.test.mjs` 1507 to 1522 (`roadmap-named-nits AC-2 R1`), 495; `change-loop-release-note.test.mjs` 266 (searched for `stateEntries(` in every `*.test.mjs` on the branch head, second revision) | `stateEntries` with no id lists every change, with one `id` gives that entry, the run files read once per call | `stateEntries` (pure call) | evidence gate (`roadmap-named.test.mjs` also at the phase gate, as an edited test file) | not edited: they pass no `ids`, so the default `null` keeps their result; N1 adds the `ids` case beside R1 |

The pure fixtures of `roadmap-loop-fixtures.mjs` and `roadmap-loop-upfront-fixtures.mjs` build no probe
answer with a `state` and are not edited; `remoteProject` takes the claim's machine name as given, so the
edited tests pass `thisMachine()` to it.

**Invariant, layer, suite.** The openspec rows run in the node suite (`node scripts/test-suite.mjs`, the
fake git by default, ADR 0041; the files of `roadmap-loop.mjs`'s `direct` map entry run at the phase
gate, `roadmap-named.test.mjs` only at the evidence gate); the panel rows run in the pack's own suite
(`claude plugin test plugins/panel`, the bundled binary of `CONTRIBUTING.md`), which the node suite does
not read (ADR 0026 decision 6). "Before" is the base: the product files of `origin/main` (`a272fc01`,
merged at `d3b79123`) with this branch's test files and fixture copied in, each test file run alone
there (task 1.3b; the paragraph "Red and green at the base, per test file" below the table).

| Id | File and test | Invariant | AC (variant) | Before | After |
|---|---|---|---|---|---|
| J1 | `roadmap-loop-upfront-check.test.mjs`, edited (the old J1, line 341): `change-state-other-machine AC-1 status --json carries the state of a change this machine claims on origin, the entry state --change prints with root null` (`remoteProject(['[ ] aaa'], {})`; `openAt(t.other, 'xxx', thisMachine())`; `cmd(t.other, ['status', '--json', '--lang', 'en'])` beside change-loop's `main(['state', '--change', 'xxx', '--lang', 'en'])` in `t.other`) | keys `id, where, icon, waitsForPlace, state` in that order; `state` deep-equals the command's entry with `root: null`; the command's own `root` is not null; `stageResults` kept | AC-1 (claimed by this machine; the other keys unchanged) | fails | passes |
| J2 | same file, new: `... AC-1 status --json carries the state of a change placed here, though its claim names another machine` (`openAt(t.other, 'xxx', 'avel')`; `putRun(t.other, { occupied: { xxx: { at: <iso> } } })`, the default run file of `t.other`) | `xxx`'s `state` deep-equals `state --change xxx` in `t.other` with `root: null` | AC-1 (placed here) | fails | passes |
| J3 | same file, new: `... AC-1 a change no claim names and no run holds prints state null and its other keys as before` (`openAt(t.other, 'xxx', thisMachine())`, then in `t.other` `git push -q origin --delete xxx` and `git fetch -q --prune origin`, so `xxx` is unfinished there with no branch on `origin`; no run file) | exit 0; `xxx` is listed with its keys in order and `state` strictly `null`; `where` is a non-empty string (the other keys' values are pinned by K4 and E1, not here) | AC-1 (unclaimed: `null`) | fails | passes |
| J4 | same file, new: `... AC-1 a change another machine claims prints state null` (`openAt(t.other, 'xxx', 'avel')`, no run file) | exit 0; `xxx`'s keys in order and `state` strictly `null` | AC-1 (claimed by another machine: `null`) | fails | passes |
| J5 | same file, edited (the old J2, line 354): `... AC-1 one selected change whose state cannot be read makes every state null, and status --json still exits 0 with its other keys unchanged` (`openAt(t.other, 'xxx', thisMachine())`, `openAt(t.other, 'yyy', thisMachine())`; one `cmd(t.other, ['status', '--json', '--lang', 'en'])` as is; then `yyy`'s `.openspec.yaml` made a directory in its worktree, as the old J2 did, and the same command again; the claim on `origin` is intact, so `yyy` is still selected) | asserts each: the first run gives `xxx` and `yyy` their entries (`state.change` their ids), so the second run's nulls come from the unreadable change; the second run exits 0; every change's `state` is strictly `null`, `xxx`'s included; `xxx`'s `id`, `where`, `icon` and `waitsForPlace` deep-equal the first run's; `yyy`'s `where` is `''` and `icon` `null` | AC-1 (unreadable: every state `null`, exit 0, the other keys unchanged) | fails | passes |
| J6 | same file, edited (the old J3, line 369): `... AC-1 the probe through the injected ssh carries the state of a change the other clone claims, root null` (`openAt(t.other, 'xxx', thisMachine())`; `askMachine({ host: 'avel', folder: t.other, places: 2 }, 'state', [t.other, 'en'], { ssh: localSsh([]) })`, the real `machine-probe.mjs` and `status --json`) | `data.changes[0].state.change` is `xxx`, `root` null, `stageResults` an array | AC-1 (through the probe) | fails | passes |
| J7 | same file, new after J4: `... AC-1 a claim read with no machine name that no run holds prints state null` (`openAt(t.other, 'xxx', thisMachine())`, then `git -C <t.other> update-ref refs/remotes/origin/xxx refs/remotes/origin/xxx~1`, so the tracking ref is not current and, with the fixtures' `gh: OFFLINE`, `remoteClaims` reads the branch with no machine; no run file) | the setup first: `changeLoopModule.remoteClaims(t.other, { env: cleanEnv, gh: OFFLINE }).claims.get('xxx').machine` is `null`; then exit 0, `xxx`'s keys in order and `state` strictly `null` | AC-1 (a claim with no machine name, not held: `null`) | fails | passes |
| J8 | same file, new after J7: `... AC-1 when the run files cannot be read no change counts as placed here: every state is null and status --json still exits 0 with its other keys` (`openAt(t.other, 'xxx', 'avel')` and `openAt(t.other, 'yyy', 'avel')`, no change claimed by `thisMachine()`; `putRun(t.other, { occupied: { xxx: { at: <iso> } } })`; one `cmd(t.other, ['status', '--json', '--lang', 'en'])` as is, then the same with `{ runIndex: () => { throw new Error('unreadable run files') } }`, the seam of D-1) | asserts each: the first run gives `xxx` its entry (the placed-here side, as J2), so the second run's nulls come from the throw; the second run exits 0, every change's `state` is strictly `null`, and every change's `id`, `where`, `icon` and `waitsForPlace` deep-equal the first run's | AC-1 (run files unreadable: every state `null`, the other keys unchanged) | fails | passes |
| N1 | `roadmap-named.test.mjs`, new right after `roadmap-named-nits AC-2 R1`: `change-state-other-machine stateEntries with ids gives the entries of those ids in that order, reading each run file once, and throws when one of them cannot be read` (R1's `twoRoadmaps()` world and its `call` and `countReads`; then the `ids` cases) | asserts each: `call({ ids: ['d1', 'a2'] })` gives `[['d1', ...], ['a2', ...]]` by `[e.change, e.state, e.reason.code]` in that order, each entry deep-equal to `call({ id })`'s for that id, and the counts `{ [defaultFile]: 1, [alphaRun]: 1 }`; `call({ ids: [] })` gives `[]`; `call({ ids: ['d1', 'nope'] })` throws `no change named nope`; `call({ id: 'a2', ids: ['d1'] })` gives `['a2']` (`id` wins); the call with neither `id` nor `ids` returns exactly the listing it returns on `origin/main` (default `ids` null: every other caller unchanged) | none (the single read of D-1 that AC-1 relies on) | fails | passes |
| C1 | same file, edited (line 380): `... AC-2 AC-4 status --board with a machine that answered: the remote row carries its state less stageResults, root null, and the machine is asked once` (`remoteProject(['[ ] aaa', '[ ] bbb'], { aaa: thisMachine() })`, `bbb` opened on `t.main`; `cmd(t.main, ['status', '--board', '--lang', 'en', '--machines', <thisMachine() at t.other>], { ssh: localSsh(calls) })`: both clones run on this host, so the other clone's probe reads `aaa`'s claim as its own) | `aaa`'s row `machine` is `thisMachine()` and its `state` deep-equals `state --change aaa` in `t.other` less `stageResults`, `root: null`; `bbb`'s row equals `state --change bbb` in `t.main` less `stageResults`; the ssh calls are exactly one `state` call to that host | AC-2, AC-4 (no probe per row) | fails | passes |
| C2 | same file, new: `... AC-3 status --board with a machine that does not answer: the remote row's state is null` (`silentSsh`) | `aaa`'s row `{ id, machine: 'avel', phases: null, state: null }` | AC-3 (no answer) | passes | passes |
| C3 | same file, new: `... AC-3 an older probe with no state: the remote row's state is null and the text board reads its where as before` (an ssh answering `{"version":1,"machine":"avel","changes":[{"id":"aaa","where":"Proposal","icon":null,"waitsForPlace":false}]}`) | JSON row `state: null`; `status`'s text row of `aaa` reads `Proposal · avel` | AC-3 (no `state`) | passes (the base's `boardJsonOf` gives every row with a machine `state: null`, and the text row comes from `entriesOf` and `remoteText`, which this change does not edit; the three-file red run of task 1.3, `proof/red-1.txt`, recorded C3 failing on a test-side fault, its regex `/^aaa +Proposal · avel$/m` missing the row's two leading spaces, fixed test-side to `/^ *aaa +Proposal · avel$/m`, the coordinator's outcome 2; with that fix C3 passes at the base, which task 1.3b's alone run of the file records) | passes |
| C4 | same file, edited (line 406): `... AC-2 AC-3 an outside change open only on another machine carries that machine's answer for it, and null when it is silent` (`remoteProject(['[ ] aaa'], { zzz: thisMachine() })`; `status --board ... --machines <thisMachine() at t.other>` once with `localSsh(calls)`, once with `silentSsh`) | asserts each: with `localSsh`, `outside` is `[{ id: 'zzz', machine: thisMachine(), phases: null, state }]`, `state` deep-equal to `state --change zzz` in `t.other` less `stageResults`, `root: null`, and the ssh calls are one `state` call; with `silentSsh`, the same row with `state: null` | AC-2 (outside block), AC-3 (outside block, no answer), AC-4 (one call) | fails | passes |
| B1 | `roadmap-board.test.mjs`, new beside T-25: `change-state-other-machine AC-2 a remote row whose machine answered with a state carries it less stageResults, root null, keys in the probe's order` (pure: `machinesWorld()` with `bbb`'s answer gaining `state`, an entry with `stageResults` and `root: '/x/bbb'`) | the row's state equals the answer less `stageResults`, `root: null`; its keys are `entryOf`'s keys | AC-2 | fails | passes |
| B2 | same file, new: `... AC-3 a remote row of a machine that did not answer carries state null` (`answered: false, changes: []`) | null | AC-3 (no answer) | passes | passes |
| B3 | same file, new: `... AC-3 a remote row whose machine's answer has no state key carries state null` (`machinesWorld()` as is: `bbb` answered with no `state`) | null | AC-3 (no `state`) | passes | passes |
| B4 | same file, new: `... AC-3 a state null, a string or an array in the answer reads null` (one assert per value) | `isObject` guard | AC-3 (probe failed) | passes | passes |
| B5 | same file, new: `... AC-3 a remote row its machine's answer does not list carries state null` (`ccc` of `machinesWorld`, with `bbb` answering a state) | lookup by id | AC-3 | passes | passes |
| B6 | same file, new: `... AC-3 AC-4 a state in the answer changes neither the text board nor the row of this clone` (`boardOf` of the world with and without `bbb`'s `state` equal; `aaa`'s row equals `entryOf(f, 'aaa')` in both) | text board and local row unchanged | AC-3 (otherwise the same), AC-4 | passes | passes |
| B7 | same file, new: `... rowStateOf: a row of this clone is stateEntryOf of its action and facts, or null without them; a remote row is remoteStateOf` (three conditions, one assert each) | the one rule (D-2) | AC-2, AC-4 | fails | passes |
| B8 | same file, new: `... rowStateOf reads the facts given as local instead of f's` (`outsideJsonOf`'s own rows: `local = f.outsideFacts`; an id in `f.actions` and not in `local` reads null) | the `local` branch (D-2) | AC-4 | fails | passes |
| B9 | same file, new: `... outsideJsonOf: a claim with no machine name takes the local branch and stays null` (`far` entry with `machine: null`, probe answering for other ids) | a nameless claim stays null (D-2) | AC-3 | fails | passes |
| O1 | same file, new after the sibling's `outside` tests: `change-state-other-machine AC-2 AC-3 outsideJsonOf takes each row's state by rowStateOf: a far row from its machine's answer, a far row with no answer or no machine null, an own row its outsideFacts entry` (pure: `plainWorld()` with `outsideFacts: outsideFactsOf('off')`, `machines: [avellAnswer]` whose `changes` give `far` a state with `stageResults` and `root: '/x/far'`, `remote` holding `far` and `quiet` claimed by `avell` and `anon` with no machine) | asserts each: `far`'s state is the answer less `stageResults`, `root: null`; `quiet` (not in the answer) and `anon` (no machine) are null; `off`'s state deep-equals `outsideEntry('off')`, as before | AC-2 (outside block), AC-3 (outside block, unlisted and no machine), AC-4 (own row unchanged) | fails | passes |
| E1 | `roadmap-named.test.mjs` lines 1316 to 1324, edited: the key list becomes `['id', 'where', 'icon', 'waitsForPlace', 'state']`, the title `... and status --json keeps its four fields and adds state` | the probe's key list | AC-1 (other keys unchanged) | passes | fails until edited |
| E2 | `roadmap-board.test.mjs` lines 655 to 659, comment only: the invariant says a row open on another machine carries its machine's answer less `stageResults`, `null` without one | none (comment) | none | passes | passes |
| E3 | `roadmap-board.test.mjs` lines 1105 to 1108, comment only: "a row open on another machine keeps `state: null`" gains "when its machine's answer carries none" | none (comment) | none | passes | passes |
| K1 | `roadmap-board.test.mjs` T-12 pure (line 233), T-25 (line 818), T-27 (line 1124), not edited: `machinesWorld`'s answers carry no `state` | an older answer gives null | AC-3 | passes | passes |
| K2 | `roadmap-board.test.mjs` T-12 on repositories (line 339), not edited: no `machines` setting, so no probe | no answer, null | AC-3 | passes | passes |
| K3 | `roadmap-board.test.mjs` T-20 (lines 517 to 580, `printedOutside`'s far row included), `GOLDEN` (line 87 on), T-26 (lines 824 to 838), not edited: `printedBoard` and the golden texts use `machinesWorld` and `plainWorld` as they are | the board's key paths and text | AC-3, AC-4 | passes | passes |
| K4 | `roadmap-loop-upfront-check.test.mjs` lines 169 to 197 (remote AC-5 status), 267 to 289 (remote AC-12 status), 291 to 320 (remote AC-12 probe: its `xxx` is claimed by `avel`, so its answer now prints `state: null` for it, which the test does not read), not edited | text board and the probe's other keys | AC-3, AC-1 | passes | passes |
| K8 | `roadmap-board.test.mjs`, the sibling's `outside O-2`, `O-4`, `O-5`, `O-11` to `O-13` (lines 1199 to 1245, 1293 to 1322), not edited: no machine is listed, so a far row stays `state: null` and an own row keeps its `outsideFacts` entry | the `outside` rows without an answer | AC-3 (outside block), AC-4 | passes | passes |
| M1 | `model.test.tsx`, new beside line 80: `change-state-other-machine parseBoard reads a remote row's state as an entry, stageResults null and root null, in a group and under outside` | the parser takes a remote state | AC-2, AC-5 | passes | passes |
| K5 | `model.test.tsx` lines 80 to 81, 327 to 352 (boardCounts counts a remote id as working), 394, and the sibling's `owesCounts` tests (lines 722 to 769, `outside P-15` a remote row to agents), not edited | figures as today | AC-6 | passes | passes |
| S1 | `screens.test.tsx`, new: `change-state-other-machine AC-5 a line on another machine with a state reads open on it, then its stage and who acts, with the stage count, the marks and the time, in both languages` (`ONE({ inProgress: [{ id: 's', machine: 'avell', phases: 6, state: stateOf('s', { since: <12 min ago> }) }] })`, no `states` entry for `s`) | sub `aberta em avell · implementação, fase 2 de 6 · Claude age` (en, from an entry whose `stageTitle` is `Implementation`: `open on avell · implementation, phase 2 of 6 · Claude acts`), `right` the stage count, the marks of `stageMarks`, time `12 min`, no `press`, no `machine` | AC-5 (with state, named machine, both languages) | fails | passes |
| S2 | same file, new: `... AC-5 AC-6 a line on another machine waiting for the owner has the accent and the tint, and the Now box, the counts and the owes line do not count it` (one board: `a` running of this clone with its state in `states`, `s` on `avell` whose row state is `waiting-for-owner`) | the line's glyph `MOCK.accent`, `tint: true`, sub ends `você age`; the Now box's headline `text.now.nothingWaits`; the counts line `esperando você 0`; the owes line `você (0)` | AC-5 (owner), AC-6 (a roadmap's row) | fails | passes |
| S3 | same file, new: `... AC-5 a line on a machine with no name and a state reads open on another machine first` (`machine: ''`) | sub starts `aberta em outra máquina · ` (en `open on another machine · `) | AC-5 (unnamed machine) | fails | passes |
| S4 | same file, new: `... AC-5 a line on another machine draws its row's state only, never the pane's states map` (row state at `proposal`, `states.s` at `implementation`) | the sub and count are the row's | AC-5, AC-6 | fails | passes |
| S5 | same file, new: `... AC-5 the real board of D-10 draws the remote cards of aaa and zzz from avel's answer` (`fixtures/remote-run.ts`) | asserts each: the `aaa` card's and the `outside` `zzz` card's sub start `open on avel · ` and their count and marks equal those `stageMarks` gives for the captured state; no press | AC-5 (real run, a roadmap's row and the outside block) | fails | passes |
| S6 | `screens.test.tsx` lines 1660 to 1665, title edited only: `... a card on another machine with no state on its row carries no time, whatever the pane's states map says`; body unchanged | a remote card ignores the `states` map | AC-5 (no state) | passes | passes |
| S7 | same file, new after the sibling's `outside P-19`: `change-state-other-machine AC-5 AC-6 an outside row on avell waiting for the owner draws its state, and the owes line counts it among the agents` (`outsideViewOf([{ ...AVELL, phases: 6, state: <waiting-for-owner entry> }], OWING_STATES)` and the same with only `o4` of `OWING` carrying that state) | asserts each: the `outside:line:av` card's sub starts `aberta em avell · ` and ends `você age`, glyph `MOCK.accent`, `tint: true`, no press, no machine; the owes line of Two boards with that row alone reads `quem deve: você (2) · agentes (4)`; the counts line, the Now box and the band equal those without it | AC-5 (outside block, owner), AC-6 (outside block) | fails | passes |
| K6 | `screens.test.tsx` lines 296 to 307 (D-7 #13), 355 to 364 (panels-board-extras 2.4), 462 to 500 (`TWO_BOARDS_VIEW`), the sibling's `outside P-7` (lines 597 to 604) and `outside P-19`, `P-20` (lines 624 to 638), not edited: their remote rows carry no state | today's row and figures | AC-5 (no state), AC-6 | passes | passes |
| H1 | `panel.test.tsx` lines 72 to 83, `boardWith` edited: an in-progress item may carry `state`, written only when given, so every existing call prints the same JSON | helper | none | passes | passes |
| P1 | `panel.test.tsx`, new: `change-state-other-machine AC-5 AC-6 the pane draws a remote row's state without a state read, no press, and the Now box and the band count nothing waiting` (the world's board: `a` of this clone running, `s` on `avell` with a `waiting-for-owner` state) | no `state --change s` run; no `change:s` or `open:s` press; the card's sub starts `aberta em avell · `; the Now box reads nothing waits; the band's waiting count is 0 | AC-5, AC-6 (end to end) | fails | passes |
| P2 | same file, new after the sibling's `outside P-9`: `change-state-other-machine AC-5 the pane draws an outside row on avell from its state with no state read and no press` (`withOutside`'s board with its `s` row given a `running` state in the test's own JSON; `withOutside` not edited) | no `state --change s` run; no `change:s` or `open:s` press; the `outside:line:s` card's sub starts `aberta em avell · ` | AC-5 (outside block, end to end) | fails | passes |
| K7 | `panel.test.tsx` lines 1310 to 1320, 2124 to 2137, 2214 to 2224, and the sibling's `outside P-9`, `P-10` (lines 2225 to 2298), not edited | no press, no machine Box on a remote card; an outside row of this clone drawn from the board | AC-5 | passes | passes |

Each AC variant and its proof: AC-1 claimed by this machine J1 and `proof/real-run-probe.txt`
(each selected change), placed here J2 and `proof/real-run-board.txt` run (5), unclaimed J3 and
`proof/real-run-probe.txt` (each unselected change), claimed by another machine J4 and run (5) (`zzz`),
unreadable (every state `null`, exit 0) J5 and run (4), through the probe J6, J1's setup in C1 and run
(1), a claim read with no machine name and not held J7, run files unreadable (every state `null`) J8,
other keys unchanged J1, J5, J8, E1 and K4; the one read for the selected ids it relies on N1; AC-2 a roadmap's row B1, C1, B7 and
`proof/real-run-board.txt` run (1), the `outside` block O1, C4 and run (1); AC-3 no answer B2, C2, C4
and run (2), no `state` B3, C3 and run (3), failed state B4 and run (4), unlisted B5 and O1, a claim with
no machine O1, otherwise the same B6, the `outside` block without an answer K8; AC-4 B6, B7, C1, C4 (one
SSH call), O1 (own row unchanged); AC-5 with state S1, S5, P1, the `outside` block S5, S7, P2, owner S2,
S7, unnamed S3, row state only S4, no state K6, S6; AC-6 a roadmap's row S2, P1, K5, the `outside` block
S7, K5; AC-7 (one variant per figure: cpu-s, git calls, gh calls) no test, the real run
`proof/timing-loaded.txt` (task 1.6), whose two pairs state each figure against the bound.

**Red and green at the base, per test file.** Under the `Red at the base` rule of `openspec/config.yaml`,
each test file this plan states red or green at the base is run alone at the base by task 1.3b and its
output saved under `proof/`; the evidence row of a file with red tests reads "pass: red on the base as
the plan expects", and that of `model.test.tsx`, which has none, "pass: green on the base as the plan
expects", each with the measured numbers, never "fail". What each file is planned to give at the base (`origin/main` `a272fc01` with this branch's
test files and `plugins/panel/hooks/fixtures/remote-run.ts`):

| Test file | Red at the base (fail) | Green at the base (pass) | Saved as |
|---|---|---|---|
| `plugins/openspec/hooks/roadmap-board.test.mjs` | B1, B7, B8, B9, O1 (5) | B2 to B6, E2, E3, K1 to K3, K8 and every other test of the file | `proof/red-1-roadmap-board.txt` |
| `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs` | J1 to J8, C1, C4 (10) | C2, C3 (C3 with its test-side regex fix), K4 and every other test of the file | `proof/red-1-upfront-check.txt` |
| `plugins/openspec/hooks/roadmap-named.test.mjs` | N1, E1 (the edited key list, `round-29 AC-4 a change no roadmap lists stays outside, and status --json keeps its four fields and adds state`) (2) | every other test of the file, R1 included | `proof/red-1-roadmap-named.txt` |
| `plugins/panel/hooks/model.test.tsx` | none | M1, K5 and every other test of the file | `proof/red-2-model.txt` |
| `plugins/panel/hooks/screens.test.tsx` | S1, S2, S3, S4, S5, S7 (6; S5 reads the fixture of task 1.7, absent from the earlier `proof/red-2.txt`) | S6, K6 and every other test of the file | `proof/red-2-screens.txt` |
| `plugins/panel/hooks/panel.test.tsx` | P1, P2 (2) | H1's callers, K7 and every other test of the file | `proof/red-2-panel.txt` |

This corrects the earlier statements: the three-file run `proof/red-1.txt` (18 failures, C3 among them)
recorded C3 failing on its own regex; with the regex fixed, C2 and C3 are planned green at the base, so
the openspec files' planned red count is 17, and the panel's 8 (S5 added to the 7 of `proof/red-2.txt`). `proof/red-1.txt` and `proof/red-2.txt` stay as the record of tasks 1.3 and 2.2; the six files
above are the runs the rule reads.

## Estimate

Work estimate of the whole change, not gate time (the gates take minutes: about 3 to 4 min for `--own-files --direct` and 5 to 8 min for `--own-files` on a change on `change-loop.mjs`, per CLAUDE.md): optimistic 9 h, likely 12.75 h, pessimistic 18 h (the revision adds 1.75 h to the likely, the readiness
fixes J7, J8 and the seam another 0.75 h, the second revision's `ids` option, N1 and the longer phase
gate another 0.75 h).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Merge of the sibling, the moved lines and deltas (1.1) | 1 | Integration | MEDIUM |
| openspec tests J1 to J8, N1, C1 to C4, B1 to B9, O1, E1 to E3 and the red run (1.2, 1.3; the revision rewrites J1, J5, J6, C1, C4 and adds J2 to J4, J7, J8 and N1) | 3.5 | Testing | MEDIUM |
| `probeStates` (the selection and the one read for the selected ids, revised), `stateEntries`' `ids` option, the `runIndex` seam of `contextOf`, `remoteStateOf`, `rowStateOf`, `statusJson`, `boardJsonOf`, `outsideJsonOf` (1.4) | 2 | Core | LOW |
| Doc lines of `docs/openspec-flow.md` (1.5) | 0.25 | Documentation | LOW |
| Real runs and the capture (1.6 the loaded pairs and the probe record; 1.7 with run (5) and the name rewrite) | 2.25 | Testing | MEDIUM |
| Panel tests M1, S1 to S7, P1, P2, H1 and the red run (2.1, 2.2) | 1.75 | Testing | LOW |
| `stateLine`, `inProgressRows`, the type comment (2.3) | 0.75 | Core | LOW |
| README lines (2.4) | 0.25 | Documentation | LOW |
| Gates, the real-git rows and the scope check (1.9, 2.5, 2.6, 2.9; the phase gate also selects `change-loop.mjs`' `direct` tests) | 1 | Testing | LOW |

## Risks

| Risk | P × I | Mitigation |
|---|---|---|
| The sibling's merge reshapes `boardJsonOf` or `inProgressRows` more than described | resolved | task 1.1 read the merged head: neither was edited; `outsideJsonOf` carries the claim's machine (D-2, D-7) |
| This change's archive runs before the sibling's, so `openspec archive` refuses the MODIFIED blocks of the requirements the sibling ADDED, or overwrites the sibling's owes text | LOW × MEDIUM | the Workflow follow-up of tasks.md: the sibling's archive lands first (the coordinator's order); `openspec validate --strict` names the two blocks until it does |
| `status --json` grows past the probe's 15 s limit on a machine holding many changes, so that machine reads as not answering | MEDIUM × HIGH | D-1 computes a state only for the changes the machine holds; AC-7 bounds what each selected change adds over the base (at most 8 cpu-s, 400 git calls and 6 gh calls, the call counts deciding), approved by the coordinator and measured in `proof/timing-loaded.txt` (about 6 to 7 cpu-s, 330 git calls and 5 gh calls per selected change: within it). `STATE_TIMEOUT_MS` (15 s) is context only: the base alone already passes it on this repository (`proof/base-probe-timeout.txt`, `proof/timing-loaded.txt`), a follow-up of `main`, not this change; the ~330 git calls per selected change are a second follow-up |
| One unreadable change hides the state of every other change of the same answer | MEDIUM × LOW | accepted by ADR [change-state-other-machine]'s consequence: the rows then draw as before, with their words, and the next read tries again; J5 and run (4) prove the exit 0 and the unchanged other keys; per-change isolation is a candidate follow-up of tasks.md, opened only on a measured reason |
| The edit of `stateEntries` changes what its other callers get | LOW × MEDIUM | `ids` defaults to `null` and `id` keeps its precedence, so a call without `ids` takes today's line; R1, the `state` command's tests and `change-loop-release-note.test.mjs` 266 stay unedited and run at the gates (the edit selects `change-loop.mjs`' map entries) |
| The tests run both clones on one host, so the claim the other clone's probe reads as its own names this host, not `avel` | LOW × LOW | J1, J5, J6, C1 and C4 claim with `thisMachine()` and list that name in `--machines` (D-10 does the same and rewrites the name to `avel` in the capture); nothing of the JSON board's remote path compares a row's machine with `thisMachine()` (read: `boardPlaces` line 458, `remoteStateOf`, `outsideJsonOf`); if a test shows otherwise, the implementer stops and reports |
| A selected change whose claim this clone reads with no machine (its branch not current here and GitHub unread) prints no state | LOW × LOW | the placed-here side still selects it while a run of this clone holds its place (J2's side; D-1 names the board that reads it); otherwise it prints `state: null` (J7) and the next read tries again, as a machine that did not answer |
| The two machines' clocks differ, so a remote time is off by their skew | LOW × LOW | accepted: the time is in whole minutes and the clocks are kept by the system |
| The bundled `claude` binary refuses `plugin test` (rollout switch) | MEDIUM × LOW | `CONTRIBUTING.md`'s recipe (one `-p "ok"` call, then `--help` again) |
| A reviewer reads the tinted remote card as owed while the figures say 0, or an `outside` remote card waiting for the owner counted among the agents | LOW × LOW | D-4 and D-5 state it; the spec scenarios of AC-6 say it, for a roadmap's row and for the `outside` block |

## Assumptions

- `stateEntries` maps its list of ids in order, one entry each, and throws on a change it cannot read
  (`change-loop.mjs` lines 2324 to 2351: `ids.map`, a `.openspec.yaml` that is a directory makes its
  `nextAction` throw), so with the `ids` option one unreadable selected id throws for the whole call. If
  it returns a stand-in instead, J5 fails and the implementer stops and reports.
- A change this machine opens is claimed by it on `origin` (`openChange` line 2693 writes `machine ??
  thisMachine()` and pushes), and the probe's machine name is the same `thisMachine()` the claim was
  written with (both machines run the same devkit-openspec, ADR 0020). If a host's name changes after
  an open, its old claims no longer select their changes; the placed-here side covers the ones a run
  holds.
- `occupied` in a run file is the places held on this machine (`run-file.mjs` line 135, helper-conductor
  D-13 as `boardRows` reads it, line 602).
- The probe of the other machine is the same devkit-openspec version (ADR 0020, "Every machine needs the
  same devkit-openspec version" in `docs/openspec-flow.md` line 328); an older one prints no `state` and
  reads as today (AC-3).
- The `outside` rows open on another machine name the machine of the claim (`c.machine`), the same name
  `entriesOf` compares with `m.host` for a roadmap line (read on the merged head, `outsideJsonOf` line
  556 and `entriesOf` line 224).
- `plugins/panel/` is one prefix key of `scripts/test-map.json`, so the new fixture needs no map edit.

## Dependencies

- ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0017, ADR 0020, ADR 0053: read; ADR 0042 is
  amended by ADR [change-state-other-machine].
- `remote-worker` (archived 2026-11-23): `askMachines`, `machine-probe.mjs`, `status --json`.
- `coordination-panels` (archived 2026-11-29): D-6 (no press on a remote line), D-22 (the row's entry).
- `change-state-stage-results` (archived 2026-12-06): `stageResults`, and the canonical text of the
  `roadmap-coordination` requirement this plan's MODIFIED block starts from.
- `board-change-outside-roadmaps` (merged in train 82, PR 381; archive pending, and it lands before this
  change's archive): the `outside` block, `outsideJsonOf`, `outsideRows`, `owesCounts`, and the text of
  the four requirements this plan's deltas modify after it.
- ADR 0034 (release note, unnumbered ADR), ADR 0036 and ADR 0037 (the gates), ADR 0041 (the fake git),
  ADR 0046 (the train-head step).
