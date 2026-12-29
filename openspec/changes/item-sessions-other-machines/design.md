<!-- devkit-stage design result=passed attempt=12 commit=48b2fd14ebf409b917cf97508bb4b4345f845c16 -->
# Design

Change: `item-sessions-other-machines` · Date: 2026-12-21 · Owner: the project owner · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), the spec deltas
[specs/roadmap-conductor/spec.md](specs/roadmap-conductor/spec.md) and
[specs/roadmap-coordination/spec.md](specs/roadmap-coordination/spec.md), ADR [item-sessions-other-machines]
([its record](../../../docs/adr/item-sessions-other-machines.md)), ADR
[item-sessions-other-machines-remote-proof]
([its record](../../../docs/adr/item-sessions-other-machines-remote-proof.md)), ADR
[item-sessions-other-machines-remote-controls]
([its record](../../../docs/adr/item-sessions-other-machines-remote-controls.md))). Plan base: `da931a55`
on `main` `c634d7a0` (train 155); revised for the second record on the branch at `b2771f0f`, with
`origin/main` `116aa349` (train 157) merged; revised on 2026-12-28 at `8c1bb365` for review round 1 and
the third record (D-13 to D-19, phase 5); revised on 2026-12-29 at `d56dcbbe`, whose fixes changed what D-9
step 4, D-10 and D-16 say; revised again on 2026-12-29 at `dcc7c29d` for two defects the owner authorized to
fix in this change (D-20, D-21, phase 6), on the owner's words `Autorizo corrigir D1 e D2 neste PR e a terceira
rodada depois disso`. Every function below is named by `file#function`; line
numbers are not used.

## Context

See [proposal.md](proposal.md), "Why". The code facts this design rests on, read at the base:

- `plugins/openspec/hooks/roadmap-loop.mjs#sessionNeed` returns `elsewhere` for an id with no folder
  here when `run.placed[id].machine` is not `thisMachine()` or `remoteVerdict(start, id, ctx).kind` is
  `elsewhere`; `#runCmd` turns each `elsewhere` into `noSession: [{ change, why: 'elsewhere' }]` and one
  `roadmap-no-session-elsewhere` line, and records nothing for it. `#runCmd` already parses the
  `--machines` setting (`#machinesOf`, `#parseMachines`) and uses it only for a legacy stop.
- `#startInputOf` builds the `start-session` input with exactly the keys `initiation`, `title`, `name`,
  `prompt`, `background`, `context`, `use_worktree`, `model`, `wake_when_done`; its prompt is
  `#itemPromptOf` with `hooks: HOOKS_DIR` and its title `#waitingTitleOf`, which names `thisMachine()`.
- `#itemTurnCmd` reads only the run file of its own clone: no entry or another marker reads `replaced`,
  no `run.orders[id]` reads as waiting for the order, then the hold check with that clone's
  `localFacts`, then the claim.
- `#conductCmd` orders by `run-file.mjs#orderReady` and wakes by `run-file.mjs#wakeDue`, both on this
  clone's run file and `localFacts` (this machine's load, `run.places`), and builds every message with
  `#itemMessageOf` and `HOOKS_DIR`. Its renames take `#waitingTitleOf` and a done title with
  `thisMachine()` (`titlesOf`).
- `#startedCmd` records `item.session` and gives the waiting title through `run-file.mjs#giveTitle`.
- `#askMachine` sends `machine-probe.mjs` over `ssh` and returns `{ ok, data }` or `{ ok: false,
  error }`; the probe's `installationFor` finds the installed pack in
  `~/.claude/plugins/installed_plugins.json`, whose entries carry `installPath` and `version`.
- The typed run places no item on another machine: only `next`'s `#decide` writes `run.placed`, and
  `docs/openspec-flow.md` says "The list places no change" (escalation E-2 below).
- The board's `#stateRow` says `running.item-no-session` for a ready item of a conducted run with no
  live session.

### The ADR scope sentence and its side

ADR 0054 decision 8 reads: "**Sessions are started only on this machine.** The sessions are started on
the machine the command was typed on. An item claimed or placed on another machine is listed as without
a session and is never started over SSH. Starting sessions on other machines is a later roadmap line."
This change is on the replacing side of that sentence: ADR [item-sessions-other-machines] decisions 1
and 2 replace decision 8 as a whole, for an item of a typed run on a machine of the `machines`
setting, through the host's SSH target. For an item of an unlisted or unnamed machine the old side
holds: it is listed as without a session and nothing reaches that machine. ADR 0044 decision 10's
"The conductor never starts work on another machine over SSH", which ADR 0054 decision 9 kept, keeps
meaning the run's own command on another machine (an `ssh <host> claude -p ...`), as the new record's
amendment says.

### The third record's scope and its side

ADR [item-sessions-other-machines-remote-controls] (accepted by the owner on 2026-12-29; its text keeps the
word "proposed" beside its decisions) decision 1 reads: "**Exactly
three things are written on another machine by the probe** (proposed), each into the run file of that
machine's clone for the same roadmap, under that file's lock": an item's order, the stop flag and the
start-anyway permission. "Each goes only to a machine of the `machines` setting." This plan is on that
side: D-15 and D-16 add the second and the third write, D-17 checks the setting before every one of
them, and nothing else is written there. Its decision 2 (no answer, gate decision or train dispatch by
the probe) keeps E-1 out. The owner accepted its decision 5 on 2026-12-28 (question 3) and the
whole record on 2026-12-29.

### The newest ADR of each edited command, and the runs that still reach it

| Command (file#function) | Newest ADR | Runs that reach it after this change |
|---|---|---|
| `roadmap-loop.mjs#runCmd` (`run`) | ADR [item-sessions-other-machines] decisions 1, 2, 6, 8 (on ADR 0054 decision 1) | the owner's typed `/devkit roadmap` (skill steps 1 and 2), only on that typed turn; `run --recorded` reads only |
| `#startedCmd` (`started`) | ADR 0059 decision 10, the new record decision 6 | the typed turn, after the starts (skill step 3) |
| `#runCmd` with `stop` | ADR [item-sessions-other-machines-remote-controls] decision 3 | the owner's typed `/devkit roadmap [<name>] stop` |
| `#recordStartAnyway` (`next --start-anyway`) | the same record, decision 4 | the skill's step 8, on the owner's typed message |
| `#conductCmd` (`conduct`) | ADR 0059 decision 9, the new record decisions 4, 5, 7 | every turn of the run's session (skill steps 5 to 7): the owner's typed turns, the item sessions' end-of-turn reports, the owner-watch's end |
| `#itemTurnCmd` (`item-turn`) | ADR 0054 decisions 2 and 5, the new record decision 6 | each item session's turn, on its own machine, from its prompt or a message |
| new `#itemFactsCmd`, `#itemOrderCmd`, `#itemStopCmd`, `#itemAnywayCmd` | the new record decisions 4 and 7; ADR [item-sessions-other-machines-remote-controls] decision 1 for the last two | only through the probe, from another machine's `run`, `run stop`, `conduct` or `next --start-anyway` |
| `machine-probe.mjs` | ADR 0020 decision 7, the new record decision 4 | `askMachine`: `status --board` and the legacy `next` (verb `state`), `checkout` (verb `checkout`), `run` and `conduct` (the new verbs) |
| `run-file.mjs#orderReady`, `#wakeDue`, `#readRun` | ADR 0054 decision 4, ADR 0059 decision 9 | `conduct`; `readRun` by every reader of a run file |
| `#stateRow` (board) | ADR 0042, ADR 0059 decision 11 | `/devkit status` and the panels' board |

Not reached by any run: the tick (its code was removed by `tick-leftover-code-removal`, archived
2026-12-14), and CompozyOS (ADR 0044 decision 11 keeps it untouched). `next` is still reached by the
skill's step 8 ("start anyway"); only its start-anyway part is edited (D-16), and it keeps writing `placed`.

## Goals / Non-Goals

**Goals:** the twelve acceptance criteria of [proposal.md](proposal.md); one helper per mechanism (D-1 to
D-8, D-13 to D-18); every remote path a no-op while the `machines` setting is unset; no change to a local item's
input, prompt, title, order or wake.

**Non-Goals:** placement at `run` time (E-2); a remote item's owner gates, delegated gates and train
(E-1); `checkout`; the places count and the load rule of this machine; `plugin.json` (its `machines`
description, "The list places no change", stays true and is pinned by
`plugins/openspec/hooks/roadmap-loop-followups.test.mjs`).

## Decisions

### D-1 One classification of an item's place: `roadmap-loop.mjs#itemPlaceOf`

`itemPlaceOf(run, id, { open, machines, here, remote })` returns one of:

- `{ kind: 'here' }`;
- `{ kind: 'remote', entry }`, `entry` the `{ host, folder, places }` of the listed machine;
- `{ kind: 'none', why: 'machine-unlisted', machine }` or `{ kind: 'none', why: 'machine-unnamed' }`.

The first rule that applies wins:

1. a folder of `id` in a checkout of this clone (`open.has(id)`): `here`, whatever a record says (as
   today's second T-6 test);
2. the run file's own record `run.items[id].remote.host` (D-4): `remote` when `machines` lists that
   host, else `none`/`machine-unlisted`;
3. `run.placed[id].machine`, when it is not `here` (this machine's claim name): `remote` when listed,
   else `none`/`machine-unlisted`;
4. `remote(id)` (today's `#remoteVerdict`, called only when rules 1 to 3 did not decide, as today's
   lazy call): `kind: 'elsewhere'` with `machine` null gives `none`/`machine-unnamed`; with a machine
   listed, `remote`; with another machine, `none`/`machine-unlisted`;
5. `here`.

A host matches an entry when it equals the entry's `host` (ADR 0020 decision 2; a hostname that differs
from the SSH connection name does not match, R-5). With `machines` empty rules 2 to 4 can only give
`none`, and nothing is asked over SSH (rule 4 reads only `origin`, as today). `#sessionNeed` loses its
first branch and keeps its `keep`/`start` rule, now applied to `here` and `remote` alike (AC-8).
Every reader of `needs === 'elsewhere'` is in `#runCmd` (the `noSession` filter and the line loop; grep
of `'elsewhere'` in `roadmap-loop.mjs` outside `classifyLines`, `decideRoadmap` and `remoteVerdict`):
both now read the place.

`noSession` keeps its shape `{ change, why }`; `why` is one of `machine-unlisted`, `machine-unnamed`,
`machine-silent`, `pack-missing`, `pack-version` (D-5), `machine-failed` (D-21). The reason `elsewhere` goes. A typed run that
classifies an item `none` also drops that id's `items`, `orders`, `wakes` and `titles` entries, so no
later `conduct` orders an item whose machine left the setting (its old session then only waits, D-8); the
delta's titles requirement says so.

**The restart of a remote item** (review M2). When the typed run gives a remote item a new session (its
recorded one closed, lost, refused or never reported: `sessionNeed` says `start` over an existing
entry), it writes the new marker and also drops that id's `orders` and `wakes` entries in this clone's
run file. The next `conduct` then sees an item with a session and no order, orders it by its machine's
facts, and `item-order` writes the new marker and the new order there, over the old ones (D-7: a
different marker overwrites). Without the drop, `orderReady` would skip the id for ever (its order
names the old session) and the machine's file would keep the old marker. A local item keeps today's
rule: its order is kept when its session is replaced (`sessions T-8 run again: an ordered item whose
session is replaced keeps its order`, kept), because its new session reads this clone's file.

### D-2 One read of a listed machine per typed run: `roadmap-loop.mjs#remoteAnswersOf`

`remoteAnswersOf(entries, { roadmap, ids, lang, limit, wanted, ssh })` asks each listed machine that
holds at least one remote item that needs a start (in `run`) or has a live session and is not over (in
`conduct`), once per call, with `askMachine(entry, 'item-facts', [folder, wanted,
roadmap, limit, ...ids])`, and returns a `Map` host → answer. `wanted` is this machine's pack version,
read once from `join(HOOKS_DIR, '..', '.claude-plugin', 'plugin.json')`. `run` and `conduct` both use
it; no machine is asked when no item is remote. `packVerdictOf(answer)` gives `{ ok: true, hooks }` or
`{ ok: false, why, params }`: `machine-silent` (no answer, or an answer that is no JSON object of
version 1, with its `error`), `pack-missing` (the probe's `code`), `pack-version` (its `code`, with
`installed`), `machine-failed` (any other `code`, with the answer's `error`; D-21). `run` lists a refused item in `noSession` with that reason and its line, and goes on.
An item `sessionNeed` keeps needs no hooks folder, so `run` asks nothing for it and a silent machine
never turns a kept session into `noSession` (T-15's fourth variant).

### D-3 One builder of the start input: `roadmap-loop.mjs#startInputOf`

`startInputOf({ start, roadmap, id, marker, session, lang, limit, place })` stays the one builder. For
`here` it gives exactly today's input. For `remote` it gives the same keys in the same order, then
`target: 'ssh'`, `host: entry.host` and `cwd: entry.folder`, with the prompt of `itemPromptOf` built on
the hooks folder `packVerdictOf` gave and `remote: true`, and the title of `waitingTitleOf(id, lang,
entry.host)`. `cwd` is the clone's folder there, not a worktree: the item's session makes its worktree
by its own `open` (ADR [item-sessions-other-machines], amendment of ADR 0020 decision 4). The fields
`target`, `host` and `cwd` are the ones the archived change `remote-worker` used for its remote start
(`openspec/changes/archive/2026-11-23-remote-worker/design.md`, "The session start"); assumption A-1.

### D-4 The run file records the machine of a remote item: `items.<id>.remote`

`run` writes `items[id] = { session: null, marker, at, refused: null, lost: null, remote: { host,
folder, places } }` for a remote item; a local item gets no `remote` key, so its entry is as before.
`run-file.mjs#readSessions` keeps `remote` only when it is whole by `run-file.mjs#machineEntryProblem`
(one check, moved out of `#parseMachines`, which now calls it: `host` matching `MACHINE_NAME`, an
absolute `folder`, `places` 1 to 99), and drops the whole item when `remote` is present and not whole,
so a broken record never turns a remote item into a local one. `run-file.mjs#itemMachineOf(run, id)`
gives `run.items[id].remote?.host ?? thisMachine()`. `conduct` reads from this record which items are
remote and on which host; since the revision for review round 1 it reaches that host only through the
`machines` setting of the call (D-17), which replaces the first plan's "takes no `--machines` flag".

Every use of `thisMachine()` in a title of an item's session, and what it becomes:

| Use (file#function) | Becomes |
|---|---|
| `roadmap-loop.mjs#waitingTitleOf` (called by `#startInputOf`, `#startedCmd` and `conductCmd`'s `titlesOf`) | takes the machine: `itemMachineOf(run, id)`, or `entry.host` in `startInputOf` |
| `conductCmd`'s `titlesOf`, the done title (`TITLE_MARK.done`) | `itemMachineOf(run, id)` |
| `change-loop.mjs` titles of a change's own drive (`sessionTitle`) | unchanged: they read the change's claim (ADR 0059 decision 5), on the machine that drives it |

### D-5 The reasons and the messages

New keys of `change-loop.mjs#MESSAGES`, each with its `en` and `pt-BR` rows (pt-BR written by the
implementer; `plugins/openspec/hooks/change-loop-next.test.mjs` renders every key with its `SAMPLE`,
whose `id`, `machine`, `error`, `installed` and `command` cover every parameter below, so that table is
not edited; no text holds a file name, an option, `devkit-openspec` or another refused word):

| Key | en |
|---|---|
| `roadmap-no-session-unlisted` | `{id} has no session: {machine} holds it, and that machine is not in your machines setting.` |
| `roadmap-no-session-unnamed` | `{id} has no session: another machine holds it, and its claim names no machine.` |
| `roadmap-no-session-silent` | `{id} has no session: {machine} did not answer ({error}).` |
| `roadmap-no-session-pack-missing` | `{id} has no session: the pack is not installed on {machine}.` |
| `roadmap-no-session-pack-version` | `{id} has no session: {machine} has the pack at {installed}, not at this machine's version.` |
| `roadmap-order-unwritten` | `{id} was not ordered: its order could not be written on {machine} ({error}); the next turn tries again.` |
| `roadmap-order-machine-silent` | `{machine} gave no usable answer ({error}): its items get no order and no wake-up on this turn.` |
| `running.item-session-on` | `has a session on {machine}` |
| `running.item-no-session-on` | `has no session on {machine}: type {command} again to start one` |

Removed: `roadmap-no-session-elsewhere` (both languages; its one reader is `#runCmd`). Kept as they
are: `roadmap-no-session-refused` (the host's refusal, local or remote), `roadmap-no-session-lost`,
`running.item-session`, `running.item-no-session` (a local item's rows). The new keys hold the
`roadmap-` and `running.` prefixes, so `plugins/openspec/hooks/roadmap-loop.test.mjs`'s `blocked-why.`
and `waiting-` key filters do not take them.

### D-6 The probe's two verbs and the one pack check: `machine-probe.mjs#packFor`

- `item-facts <folder> <wanted> <roadmap> <limit> <id>...` (read-only) and `item-order <folder>
  <wanted> <roadmap> <id> <marker> <session> <places>` (the one write of phases 1 to 4; D-15 and D-16 add two verbs). Both call `packFor(folder,
  wanted)`: no installation prints `{ "version": 1, "error": "<why>", "code": "pack-missing" }`; an
  installation whose `version` is not `wanted` prints `code: "pack-version"` with `installed`; both exit
  3. Then the probe runs the installed pack's `roadmap-loop.mjs item-facts` or `item-order` in
  `<folder>`, as `state` runs `status --json` today, parses its one JSON object and prints it with
  `pack: { hooks: "<installPath>/hooks", version }` added. The inner call has the probe's
  `STATE_TIMEOUT_MS` (15 s), under `askMachine`'s 20 s. The probe tells two exit-3 answers apart by one
  field: a refusal of D-7's verbs carries `refused` (`invalid-argument` or `run-typed-there`), which the
  probe passes on as `code: "refused"` with its `error`; an exit-3 object of version 1 with no `refused` is
  the loop's own failure (`{ version, error, reply }` from `roadmap-loop.mjs#failure`) and reads
  `code: "failed"` with its `error` (D-21, which replaces the first plan's `pack-version` for it). Any other
  inner failure prints its first error line and no `code`. The probe stays Node built-ins only.
- `askMachine` also returns the answer's `code` and `installed` when the probe gives them (additive:
  `state` and `checkout` callers read only `ok`, `data` and `error`). `ASK_TIMEOUT_MS` gains
  `item-facts` and `item-order`, 20 s each, as `state`; phase 5 adds `item-stop` and `item-anyway` with the
  same time.

### D-7 The two verbs the probe runs there: `roadmap-loop.mjs#itemFactsCmd` and `#itemOrderCmd`

- `item-facts --roadmap <r> --load-limit <n> --change <id>...` reads that clone's run file of `<r>` and
  its `localFacts`, writes nothing, and prints `{ version: 1, load, taken, ran, items: { <id>: {
  marker, claimedAt, wake } } }`: `load` that machine's load; `taken` its live claims plus its orders
  not yet taken up (the count `orderReady` uses); `ran` true when the file records a run typed there
  that has not ended (`session` not null and `ended` null); per id the recorded marker (null when
  none), the order's `claimedAt`, and the key `wakeDue` gives for it there (null when none).
- Both verbs refuse with exit 3 and `{ version: 1, error, refused: "invalid-argument" }`, writing nothing, an id that is no change
  id, a roadmap name that is neither `default` nor a roadmap name, a marker that is not 16 hexadecimal
  digits, an empty session, and `places` outside 1 to 99: what `readSessions` would drop is never
  written.
- `item-order --roadmap <r> --change <id> --marker <m> --session <s> --places <n>` refuses with exit 3
  and `{ version: 1, error, refused: "run-typed-there" }` when `ran` holds (R-4); the error names that roadmap's run file there and
  says that `/devkit roadmap stop` typed on that machine, or deleting the file, clears it. Else, under that file's lock, it adds `<id>` to
  `queue`, writes `items[id] = { session: s, marker: m, at, refused: null, lost: null }` and
  `orders[id] = { at, session: s, claimedAt: null }`, keeps an order already recorded with the same
  marker and session (so a repeat never clears its `claimedAt`), and, when it writes a marker over
another one, deletes that id's entry in `claims` there (the old session's claim: the typed run gives a
new session only when the host counted the old one closed or lost, D-1, so that claim has no live
session behind it, and keeping it would hold the new session as `claimed` for the two hours a claim
takes to go stale), sets `places` to `<n>` when the file
  records no run session, and prints `{ version: 1, ordered: id }`. It writes no other field and no
  other item, but over an ended run's file (D-13) and for the stop flag it clears (D-15). A decision, a request answer or an owner's answer is never an argument of either verb.

### D-8 The remote item's turn: `itemPromptOf`, `itemMessageOf` and `item-turn --remote`

`itemPromptOf` and `itemMessageOf` take `remote` (default false): when true their `item-turn` call
carries `--remote`. These two functions are every place the prompt and the message text is built
(their callers: `#startInputOf` and `conductCmd`'s `messageFor`); every use of `HOOKS_DIR` in them comes
from their `hooks` argument, which for a remote item is the folder `packVerdictOf` gave. `HOOKS_DIR`
elsewhere (`capSentence`, the conducted stop and agent reasons, `PROBE_FILE`) is the hooks folder of
the machine that runs that code, which is right on each machine. `#itemTurnCmd --remote` reads a run
file with no entry for `id`, or with another marker, as waiting for the order
(`roadmap-session-waiting`) and writes nothing; it claims only with the marker the file records and an
order. On that machine the marker is written only by `item-order`, so another marker means either a
new session not yet ordered or an old session after its replacement: neither claims, and an old
session is never messaged again (the run messages only the recorded session). Without `--remote`
nothing changes (a local mismatch still reads `replaced`).

### D-9 The order and the wake of a remote item in `conduct`

Each turn of `conductCmd`, after the sweep and the train step and before the orders:

1. `remoteAnswersOf` once for the hosts of the queue's remote items that have a live session and are
   not over. A refused or silent host gives one `roadmap-order-machine-silent` line and no order and no wake
   for its items on this turn. An answer whose `load` or `taken` is not a number counts as a silent
   host too, with the error text "the answer holds no load and places" (`roadmap-loop.mjs#remoteFactsOf`;
   added at implementation, `proof/notes-phase-2.md` item 3). Reason: r2 and r3 compare those numbers,
   and a missing one would read as `undefined < limit`, false, so the item would wait with no line
   saying why; ADR [item-sessions-other-machines] decision 5 already counts a machine that does not
   answer as a named reason, and an answer the loop cannot read is one.
2. `facts.remote`, a `Map` id → `{ host, load, free, claimedAt, wake }` (`free` = the setting's
   `places` less `taken`), or null for a silent host, goes to `orderReady` and `wakeDue` (D-10); D-14
   adds the marker, the item's own share of `taken` and the live claim.
3. The orders are recorded in this clone's run file, as today, before anything is printed, a remote one
   marked `unconfirmed` (D-20).
4. For each ordered remote id, `orderRemote(entry, ...)` (one function, `askMachine(entry,
   'item-order', ...)`) writes the order there. Only on its success is the `order` action printed, with
   `itemMessageOf({ ..., hooks, remote: true })`. On a definite refusal `roadmap-order-unwritten` is said and
   this clone's run file, under its lock, goes back to what it held for the item: no order when the write was
   its first, the earlier order when it was a redo (r5), so a stop still reaches that machine (D-15). The
   next turn tries again. An answer that is lost is no refusal: the order stays, as D-20 says.
5. A remote wake is printed with the same message builder and recorded in `wakes` as a local one.

Who wakes what: nothing polls and nothing is scheduled (ADR 0054 decision 7, ADR 0006 decision 3).
The run's session runs `conduct` on its own turns only (the owner's typed turns, the end-of-turn
reports of item sessions, a remote one's included, and the owner-watch's end); that call reads the
remote machine, writes the order there, then prints the `order` or `wake` action, which the run's
session sends with `SendMessage`. A remote session's own GitHub waits run on its machine, as a local
one's do (ADR 0054 decision 5). A message never carries the order: the order is in that machine's run
file before the message is sent, so a lost message loses no order (ADR 0054 decision 4).

### D-10 `run-file.mjs#orderReady` and `#wakeDue` for a remote id

One helper, `remoteOf(facts, id)`, gives `undefined` (a local id: today's rules, but for the one
case of `wakeDue` stated below), `null` (a
silent host) or the facts of D-9. For a remote id:

- `orderReady`: no order when null (r1); the load rule reads `far.load < facts.limit` or start anyway,
  never `facts.load` (r2); the place rule reads `far.free` less the remote orders already picked for
  that host in the call, never `run.places` (r3), with the item's own order added back as a free place
  while it is not taken up there and is fresher than a stale claim (`own`, as the local rule counts its
  own pending order; added at implementation, `proof/notes-phase-2.md` item 1). Reason: the far side's
  `taken` counts that pending order, so without it the redo of r5 could never be given on a machine
  with one place until the order went stale. Its pending order is not counted in this machine's
  `live + pending`, and it adds none (r4); the redo of an order not taken up reads `far.claimedAt`
  instead of the local `claimedAt` (r5). The rules on `archived`, the session, `after:`, the read error,
  `trainFirst` and `stopping` are unchanged.
- `wakeDue`: none when null (w1); the key is `far.wake`, none when it is null (w2); the same key is
  given once and again after `WAKE_REDO_MS` (w3), as for a local key. The local skip "the order is not
  taken up, so its own message is the turn's" is not applied to a remote id: it reads this clone's
  `order.claimedAt`, which stays null for a remote item because its session claims in the far run file,
  so it would hold every remote wake for good; the far side's key alone decides (added at
  implementation, `proof/notes-phase-2.md` item 2).

None of the three rules above changes a decision of ADR [item-sessions-other-machines]: rule `own`
fills in decision 7 (its own machine's places), the remote wake key fills in decision 7 and ADR 0054
decision 4 (the wake that machine's file shows), and the unreadable answer fills in decision 5 (a
machine that does not answer is a named reason). Each rule has a test of its own that fails without
it, three tests of `roadmap-loop-remote-items.test.mjs` (44 in all after phase 2, 51 once task 3.1
adds T-42 to T-48): `remote-items AC-7
orderReady: r3 counts the item's own order not taken up as free (places 1)`, `remote-items AC-3
wakeDue: a remote id is woken by the far wake key while this clone's order claimedAt is null` and
`remote-items AC-4 conduct: an answer with a non-numeric load or places is a silent machine`.

**The one change for a local id.** Today `wakeDue` skips an id whose order is not taken up, since the
order's own message is that turn's. That skip is lifted when all three hold: no run was typed in that
clone (the file's `session` is null, so another machine's orders wrote it), the id has a `load` hold, and
it is in the file's `anyway`. The order's message was spent on the turn the load held, so without this an
item that never claimed there would stay held after the owner's start anyway (D-16). In a run typed in
that clone, or with no start anyway, the skip stays.

Step 7 of `conduct` (the line `roadmap-held-unordered`) keeps reading only this machine's load: it
names no remote item (accepted, R-8).

### D-11 The board

`#stateRow`, for a ready item of a conducted run whose record holds `remote`: `running.item-session-on`
with its host when its session is recorded and not lost, else `running.item-no-session-on` with its
host and the command. A local item's rows are unchanged. Review round 1 found that a remote item has no
folder here and so never reaches `#stateRow`; D-18 gives it its row.

### D-12 Documentation and the skill

- `docs/openspec-flow.md`, "Other machines": the sentence "The item sessions are started only on the
  machine you typed the run on (ADR 0054 decision 8), so ... no session is ever started over SSH" is
  replaced by: an item that the run file records on a listed machine, or whose claim names one, gets
  its waiting session on that machine through the app's SSH connection, its prompt naming that
  machine's pack; its order is written into that machine's run file through the probe before its
  message; it is ordered by that machine's load and places; an item of an unlisted machine, or whose
  claim names none, is listed as without a session with that reason; no session is ever started by the
  run's own SSH command, and no scheduled task anywhere; citing it as
  `ADR [item-sessions-other-machines] ([its record](adr/item-sessions-other-machines.md))`. Its first sentence's "never on another machine
  you list" stays for opening (the run places nothing). "The run file." paragraph's `items` gains "and,
  for an item on another machine, that machine (`remote`)". "What it decides and says." names the
  reasons of `noSession`.
- `plugins/openspec/skills/devkit/SKILL.md`, "## Roadmap": step 2's "`noSession`, the items this
  machine starts none for" becomes "the items no session is started for, each with its reason"; step 3
  adds that an action for an item on another machine carries `target`, `host` and `cwd`, passed exactly
  as given; step 5 adds that an `order` or `wake` to a session on another machine is sent the same way;
  "What stays", the machines bullet, says a listed machine gets the sessions of the items it holds
  through the app's SSH connection, never one over the run's own SSH command, and an unlisted one none;
  "An item's session" says a session on another machine reads this file in its
  own pack, the path its message names.
- `plugins/openspec/README.md`: the `devkit` row's "a roadmap run opens every change on the machine you
  typed it on, whatever the list holds" gains that an item another listed machine holds gets its
  session there, never over the run's own SSH command; the `machine-probe.mjs` row's "read-only" becomes
  "read-only but for the one order it writes in that machine's run file".

The skill's steps 3 and 5 and its part "An item's session" are asserted around these edits by
`sessions T-27 skill typed ...` and `sessions T-27 skill item part ...` of
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (`order` and `wake` with `SendMessage`, a turn
that is not typed starts no session, the train in this session): the edits keep each asserted text,
and task 2.8 names both as pass-unchanged checks. No test pins the replaced sentences themselves (grep of the test files and `scripts/` for "starts none for", "may belong
to", "is left to it", "whatever the list holds", "only on the machine you typed", "read-only" in a
probe row: no hit). AC-10 is checked by named commands (tasks 4.1 to 4.3).

### D-13 An ended run file becomes a fresh one: `run-file.mjs#afterEnd`

One helper gives the run file a write or a read there starts from. A file with no `ended` is returned as
it is. A file with `ended` gives the empty run (`run-file.mjs#emptyRun`), keeping only what is not that
run's: the train's record (`train`), `liveChecked`, `capacity`, `placed`, `waits`, `inflight`, a `task` an
earlier version left, and each live claim. So the old run's end, session, places, queue, items, orders,
wake-ups, titles, holds, owner's lines, `stopping` and `anyway` go. `OUTLIVES` is not the list: it names
what a run typed again by its owner takes over, holds, orders and `queue` included.

`#itemOrderCmd` and `#itemAnywayCmd` write over `afterEnd`, and `#itemFactsCmd` reads it, so a leftover
order of the ended run is not counted in `taken`. After an order the file is a run under way
(`isConducted`, `guard.mjs#conductedOf`) with the order's `places`, and `session` null, so a second order
is not refused as `run-typed-there` (R-4's check runs first, on the file as read). Over an ended file `#itemOrderCmd` always
drops the ordered id's claim: the items are gone, so no marker there can say the claim is this session's.

### D-14 The item's own share there, and no wake beside an order

- `item-facts` adds, per id, `live` (its claim there is live) and `counted` (it is one of `taken`: a live
  claim or a pending order). `#remoteFactsOf` keeps them and `marker`.
- **A far fact speaks for the item only under its marker.** When the marker there is not the item's,
  `claimedAt` and `wake` read as null: they are the old session's.
- **The own share.** The item's share of `taken` is free for its own order in two cases: the marker there
  is another one and the id is `counted` there (the order's write drops that claim, D-7), or it is the
  pending order of D-10 r3, as today. It is taken off once, and before `free` is cut at zero: with one place, held by
  another item beside the old claim, the item is not ordered.
- **An item ordered in a call gets no wake in that call**, whether its order is new, given again,
  written again (D-15) or confirmed with no write (D-20, U5): the order's message is that turn's.

### D-15 The stop reaches the listed machines

New probe verb `item-stop <folder> <wanted> <roadmap> <id>...`, run there by
`roadmap-loop.mjs#itemStopCmd` with `--roadmap <r> --change <id>...`. Under that file's lock:

| That machine's run file | What it does | Answer |
|---|---|---|
| a run typed there and not ended | nothing | exit 3, `run-typed-there`, as `item-order` |
| under way, records at least one named id | sets `stopping` | `{ version: 1, live: [<named ids with a live claim>] }` |
| already stopping, ended, or with none of the ids | nothing | the same answer |

`#stopRemote(run, entries, ...)` is the one sender, for the run's remote items that have an order in this
clone and are not over, one call per host. Its two callers:

- **`run` with `stop`**: sets `stopping` here first, so no order follows; then sends; then records the end
  only when every such machine answered with an empty `live`, no local claim is live, no train claim is
  busy and no order may still be on its way (D-20, U7). With no such item nothing is asked and the stop is as today.
- **`conduct` on a stopping run** (its step 3): sends again on every turn, by the same rule for the end.
  The write is idempotent, so the same call delivers a flag that did not arrive and reads the claims.

A machine that is silent, refuses, holds no pack or another version, or left the setting gives the line
`roadmap-stop-unsent` on the typed stop and on each later turn, and counts as not known to be stopped.
Nothing polls: the next look is the next turn of the run's session. The owner leaves that state by
stopping it on that machine (a stop typed there works on the file the orders made), or by typing
`/devkit roadmap` again. There `item-turn` and `helper-next` already read `stopping` of their own file,
so an order not taken up is not claimed and a drive ends at its next step.

**The flag is cleared by the next order.** `item-order` always writes `stopping: false`. A run typed again
after a stop keeps the orders of the sessions it keeps, so no new order would be written and the old flag
would hold those items for ever. So `run`, when the file it goes on from was stopping or ended, marks
`resend: true` on the order of each remote item whose session it keeps (`run-file.mjs#readSessions` keeps
that key only when it is `true`). An item whose session it marks `lost` (D-17) gets no mark and loses one it
had: lost wins over the resend. The next `conduct` that reaches its orders sends a marked order only while
the item has a live recorded session (`sessionOfItem` not null), is not over and its host is in the setting
and answered. It writes that order again with its recorded marker and session, before the new orders and
with no load or place rule, since the item was ordered already. On success it removes the mark, sets the
order's `at` to now and prints one `order` action, or none when the item's claim is live there. On a failure
it keeps order and mark and says `roadmap-order-unwritten`. A marked id is left out of `orderReady` in that
call. An answer lost on that write keeps order and mark too, with D-20's line in place of that one.

Otherwise the mark does nothing, no message is printed for it, and it stays on the order:

| The marked item | What becomes of the mark |
|---|---|
| its session was lost after the mark | goes with the order when the next typed run starts the item again (D-1) |
| archived or skipped | stays unused, and goes with the order when the item leaves the queue |
| its host left the setting | goes with the item at the next typed run, or is sent once the host is back |
| its machine did not answer | sent on a later turn |

The mark, not that machine's `stopping`, decides, so a
stop the owner typed there during a run is not undone by an idle turn; the next order written there does
clear it, as the record's decision 3 says.

### D-16 Start anyway reaches the listed machines

New probe verb `item-anyway <folder> <wanted> <roadmap> <limit> <places> <ordered> <unordered>`, each list comma
separated and `-` when empty, run there by `roadmap-loop.mjs#itemAnywayCmd`. It refuses
`run-typed-there` as the others. Under that file's lock, over `afterEnd`, it sets `anyway` to the named
ids that load holds at that moment and answers `{ version: 1, anyway: [...] }`:

- an ordered id: it has a `load` hold or a `queued` entry of `load` there, the rule
  `#recordStartAnyway` applies here;
- an unordered id: that machine's load is at or above the limit, and a place is left for it: `<places>`
  less `taken` there less the ordered ids just named that `taken` does not already count (one with a live
  claim or a pending order there is in it, and comes off once), the unordered ids taken in the order given (the
  queue's). Any live claim or pending order that file holds for an unordered id is its own share and
  counts as free for it: the run has given its current session no order, so what is there is an old
  session's, which the order's write replaces (D-7, D-14). The verb needs no marker for this. One with no place left is held for a place, as
  `#placeDecision` says of a local one, and is not named.

`#recordStartAnyway` names, per listed host, the run's remote items with a live session that are not over:
those with an order here as ordered, those with none and no unarchived `after:` as unordered. It sets this
clone's `anyway` to the local ids of today's rule and the unordered ids each machine confirmed. Then an
ordered item is woken by the next `conduct`, because that machine's `wakeDue` reads its own `anyway`, also
when it never claimed there (D-10); an unordered one is ordered by r2, and `conduct` takes its id out of this clone's `anyway` once its order is
written there, so the permission starts nothing later. A machine that fails gives
`roadmap-anyway-unsent`, printed by `next` as a plain `▸ ` line before its JSON; its items are not in this
clone's `anyway` (in no `anyway` at all when the machine refused; D-20 says what a lost answer leaves). The other refusals of D-7 (`invalid-argument`) hold for both verbs.

The permission lifts the load hold only. A stop wins over it: a stopping run orders and wakes nothing, and
start anyway said while the run is stopping asks no listed machine. A train ready to depart wins too:
`conduct` claims it and returns before any order, and the id stays in this clone's `anyway` until its order
is written.

An unordered local item is still not reached (`docs/openspec-flow.md`, "The load."). A remote one is,
because the record's decision 4 names the items "their machine's load holds at that moment", and an item
kept without its order by that load is one; r2's start-anyway arm for a remote id is reached by this path.
`next` with `--start-anyway` in a named run needs `--roadmap` (`#targetOf`), so the skill's step 8 passes
it.

### D-17 The machines setting on every turn, and an item listed without a session

- `conduct` takes `--machines` and reads it by `#machinesOf`, so a malformed setting gives the reply every
  other command gives and nothing is written. For a remote item it uses the entry the setting holds now
  for the recorded `host`: its folder and places, not the recorded ones. A host the setting does not hold
  is not asked; its items read as those of a silent machine (no order, no wake) with one
  `roadmap-machine-left` line. The skill's `conduct` call passes the setting.
  Alternative rejected: document that a change of the setting waits for the next typed run. The third
  record's decision 1 lets a write go only to a machine of the setting, and `conduct` writes.
- `run`, when it lists an item without a session although its recorded session is counted closed (its
  machine silent, or its pack missing or at another version), marks that session `lost` and keeps the
  record and its order. `conduct` then neither orders nor wakes it, the board says it has none, a stop
  still reaches its machine, and the next typed run starts it again.

### D-18 The board's row of a remote item with no folder here

One helper gives the words for a run record that holds `remote`: `running.item-session-on`,
`running.item-stopping-on` when the run is stopping and the session is recorded and not lost, or
`running.item-no-session-on`. `#boardPlaces` uses it for such an item of a conducted run with no folder
here:

- its line reads `elsewhere` (claimed on `origin`): today's `remoteText` (the stage its machine gives, `no
  answer`, or open there), ` · `, then those words, with no second machine tag;
- its line reads `ready` (placed, not opened): those words instead of the queue's.

The block, the JSON group and `machine` of the row stay as they are, so no count moves. A line that waits
for its `after:` keeps `queue.after`. `#stateRow` uses the same helper for a remote item whose folder was
brought here after its start (D-1 rule 1 makes it local at the next typed run).

### D-19 What this version leaves, said where it applies

- The question 3 limit is in the delta: "The owner's gates wait in one place", "A boarded change gets its
  train dispatched" and "The run's session sweeps and dispatches the train on its own turns" each except
  an item on a listed machine (the third record's decision 5).
- That machine's run file is not ended when its items are archived or this run ends as done. A fourth
  write needs a new record (its decision 1). The file blocks nothing: its `session` is null, so a run
  typed there is not refused, and an archived item takes no place. The docs say it.
- `proof/green-1.txt`, which the ticked task 1.12 names, was never saved. The task stays as it is; its
  tests are covered by the later saved runs `proof/green-2.txt` and `proof/green-3.txt`, and by
  `proof/green-5.txt` of phase 5. `evidence.md` says the file is missing.

New keys, in `en` and `pt-BR`, added to the test table `NEW_KEYS`; `SAMPLE` holds every parameter:

| Key | en |
|---|---|
| `roadmap-stop-unsent` | `{machine} did not confirm the stop ({error}): {list} may go on there. To stop it there, type {command} on that machine; the next turn asks again.` |
| `roadmap-anyway-unsent` | `{machine} did not confirm start anyway ({error}): {list} may still be held there. Say it again to try again.` |
| `roadmap-machine-left` | `{machine} is no longer in your machines setting: {list} gets no order and no wake-up. Type {command} to go on without it.` |
| `running.item-stopping-on` | `waits: the run is stopping on {machine}` |

**Documentation of phase 5.** `docs/openspec-flow.md`: "Other machines" attaches the reasons `did not
answer`, `not installed` and `version differs` to a listed machine, not to an unlisted one, and gains four
sentences: type one roadmap's run on one machine at a time (R-4); name the app's connection after the
machine's hostname (R-5); a remote item stops at its first owner gate or its train and is answered in its
own session; the setting is read on every turn, and a machine's run file is not ended when its items are
archived. "The load." gains the remote half of start anyway, "Stopping." the machines the stop reaches and
what an unreached one does, "What it decides and says." and "The run file." the new lines and `resend`.
The skill's steps 5 and 8 gain `--machines` and `--roadmap`, step 8 the lines to say and the stop's
reach. The README's `machine-probe.mjs` row names the three writes.

### D-20 A lost answer is unknown, not a write that failed

The defect: every failure of `orderRemote` was read as "not written". A machine that wrote the order and whose
answer was lost was forgotten here: the typed stop did not call it, the run was recorded stopped, its session
could still claim the item, and with one place there the item was not ordered again for two hours, with no line.

**Which answers are definite.** One rule for the three writes: an answer the probe printed with a `code`
(`refused`, `pack-missing`, `pack-version`, `failed`) means nothing was written. Every verb of D-7, D-15 and
D-16 fails before its file is replaced, since the run file is written whole by a rename and a lock that
cannot be removed is no error (`run-file.mjs#writeRun`, `change-loop.mjs#withLockFile`). Every other failure is
**unknown**: `ssh` failed or timed out, the loop there crashed or was cut at its 15 s, the answer is no JSON
object of version 1, or it exits 0 without confirming (`ordered` is not the id, no `live` or `anyway` list).
`#orderRemote` returns which of the two it was beside `error`.

**The order.** `orders.<id>` gains one optional key, `unconfirmed`, the time of the write whose answer is awaited;
`run-file.mjs#readSessions` keeps it only when it is a time. Only an order of a remote item carries it.

- U1. `conduct` records the mark before it asks the machine, and stamps it again, under the lock, right before
  each write; when it finds the run stopping or ended there, it does not write and puts the order back as it was.
  A first order has its `at` equal to the mark: the stamp moves both, and what takes a refused order back (D-9
  step 4) compares the stamped time, not the call's `now`. A redo (D-10 r5) and a `resend` rewrite (D-15) keep their `at`,
  so a mark later than `at` says that the machine already held an order of the item. An answer that is lost, or
  a `conduct` that is killed while it waits, needs no write here: the order is there and marked.
- U2. A definite refusal puts back what the file held (D-9 step 4): no order after a first one, the earlier
  order, marked or not, after another. An earlier marked order is kept because its own write is still unknown.
- U3. An unknown answer leaves the marked order, prints no message to the session and says
  `roadmap-order-unconfirmed`.
- U4. A confirmation is recorded under the lock, and the call that takes a mark (`unconfirmed`, or D-15's
  `resend`) off the order is the one that prints the order's message; a call that finds the order gone or with no
  mark prints none. It sets the order's `at` to now and takes the id out of this clone's `anyway` (D-16), for a
  rewritten order as for a new one.
- U5. The next `conduct` asks first: it uses the `item-facts` read it makes anyway (D-9 step 1), no new call.
  - A first order, and the marker there is the item's: the order arrived. It is confirmed here with **no write
    there**, whatever the load and places, and the session gets its one message, or none when its claim is live
    there. A stop typed on that machine since then stays: the session reads it and claims nothing.
  - A first order, and no marker there or another one: it did not arrive, or that run ended since. `orderReady`
    reads the item as one with no order, so D-10's rules decide now.
  - A redo: the marker was there before it, so it proves nothing. D-10's r5 decides again, by that machine's
    load and places, since `at` is still the old one.
  - Until one of these gives a confirmed order, the marked one stays here.
  - `resend` beside the mark: a first order with no marker there goes by the second rule; every other one is
    written again as D-15 says, since the run was typed again and the flag its own stop set must go.
- U6. `#recordStartAnyway` names an item whose first order is `unconfirmed` in both lists, as whether that
  machine holds it is not known. `item-anyway` judges an id of both as ordered first (a `load` hold or a `queued`
  `load` entry there) and, only when that does not name it, as unordered; it is named once and takes one place at
  most. One that waits for its `after:` goes in the ordered list alone. `roadmap-anyway-unsent` names it once too.
- U7. **The run is not recorded stopped while an order may still be on its way**: while an item that is not over
  has an order marked less than 60 seconds ago (`conduct` waits up to 20 s for the write and the loop there is cut
  at 15 s, so a later landing is not expected). It holds for the typed stop and for `conduct` on a stopping run,
  which say `roadmap-stop-in-flight` for it. So the run is still stopping when the order lands, whatever became of
  its answer, and each turn sends the flag again before it may record the end.
  - A `conduct` that finds the run stopping after its own write takes the mark off a confirmed order, prints no
    message, sends the stop at once and judges the end by the same rule. When that stop is lost, the run stays
    stopping and the next turn sends it again.

`run-file.mjs` holds the 60 s of U7 as one constant. `#stopIdsOf` is not edited: it already takes every remote item with an order here, and a marked one is one. The
board and the titles read no mark.

**The other two writes.** Their state was already right and their words were not.

- The stop: a lost answer counts as not known to be stopped, the run stays stopping and the next turn sends the
  idempotent flag again (D-15). `roadmap-stop-unsent` now says `did not confirm the stop`, true of a refusal, a
  lost answer and a machine off the setting.
- Start anyway: with a lost answer the permission may be in that machine's file. Nothing is kept here and
  nothing is sent later, but an ordered item it names there goes on at the next `conduct`, as the owner asked; an
  unordered one is not ordered over the load until the owner says it again. Its permission stays in that
  machine's file until the next start anyway replaces it or that run ends, so its drive may later pass a load
  hold there (the record accepts it). `roadmap-anyway-unsent` now says `may still be held`.

| Failure path | What happens | What this clone's run file holds | What is said |
|---|---|---|---|
| a first order's answer lost, the write arrived | next turn: marker found, confirmed with no write, one message or none (U5) | the marked order, then the order with no mark | `roadmap-order-unconfirmed` once |
| a first order's answer lost, the write did not arrive | next turn: D-10's rules; loaded there, nothing | the marked order until one is confirmed | the same line once |
| a redo's answer lost, arrived or not | next turn: D-10's rules, the item's own share free; loaded there, nothing | the earlier order with the mark | the same line once |
| that machine silent on the next turn | no order, no wake, no write | the marked order | `roadmap-order-machine-silent` |
| the answer of a `resend` rewrite lost | written again on the next turn (D-15) | the order with both marks | `roadmap-order-unconfirmed` |
| that machine left the setting | nothing is asked; a stop names it and the run stays stopping (D-15, D-17). The next typed run drops the item (D-1) | the marked order until then | `roadmap-machine-left`; `roadmap-stop-unsent` on a stop |
| the session lost or closed meanwhile | nothing is written or sent; a stop still asks the machine; the next typed run starts it again and drops the order (D-1) | the marked order until then | as today |
| two `conduct` calls at once | both may write, the same marker and session; one takes the mark off (U4) | one order, no mark | one message |
| a stop while the order is written, its answer here or lost | no end is recorded; the flag follows the order there, again on each turn until it is confirmed (U7) | stopping; the order, marked if its answer was lost | `roadmap-stop-in-flight`; `roadmap-stop-unsent` when the flag does not get there |
| a stop within 60 s of a lost answer | the flag is sent; the end waits for a turn after the 60 s, which sends it again (U7) | stopping, the marked order | `roadmap-stop-in-flight` |
| the stop's answer lost | sent again on each turn | stopping | `roadmap-stop-unsent` |
| start anyway's answer lost | an ordered item named there goes on | no permission | `roadmap-anyway-unsent` |

**The records.** ADR [item-sessions-other-machines-remote-controls] decision 3 reads "sets `stopping` here and on
every listed machine where this run ordered an item that is not over": this section is on its side, a marked
order counting as ordered. The same decision records the run stopped "only when no claim of its items is live here
or on those machines, and no train claim is busy here"; U7 adds one condition to it. Its decision 4 reads "A machine that does not answer or refuses the write is named,
and its items stay held": that is not so for a permission that arrived and whose answer was lost.
ADR [item-sessions-other-machines-lost-reply] ([its record](../../../docs/adr/item-sessions-other-machines-lost-reply.md),
proposed) decides this section: which answers are definite, the unconfirmed order, the stop, and that a start
anyway may still take effect. It amends those decisions 3 and 4 and, for the words "not ordered" after a write that
fails, decision 5 of ADR [item-sessions-other-machines] and decision 3 (H-1 and H-5) of ADR
[item-sessions-other-machines-remote-proof]: they now cover a definite refusal only. D-9 step 4 is on that side;
"A probe write that fails sends no message" stays true of both. Its decisions 2 and 3 cover U5 and
U7 (E-3). Its decision 5 widens the exception of ADR [item-sessions-other-machines-remote-proof] (its decisions 1,
2 and 4) to the lost answer and the other machine's error, for this change only: both ship proved by the fake
host only, the live proof line gains their cases R-O and R-P, without which the change is not ready to deliver,
and the pull request body names them (task 9.12).

Alternatives rejected: a new probe read after each lost answer (a second 20 s wait on a machine that just
failed, and it can be lost too); a stop kept there for an order that machine has not got yet, to refuse it when it
lands (a write there for an item it does not know, and a new argument on two verbs, where a wait here does);
sending every marked order again with no question (an order that never arrived
would start an item over that machine's load); using `resend` alone (after a stop it must be written whatever the
marker there, D-15); dropping the order once the next answer shows no marker (a write still under way there
would then be unseen).

### D-21 The other machine's real error

The defect: any exit 3 without `refused` was read as another pack version, and a missing folder as a machine
that did not answer.

- P1. An exit-3 object of version 1 with an `error` and no `refused` is `code: "failed"` with that `error`, up
  to the usage text when it holds one (`usage:`). When nothing stands before the usage text the build there has
  no such verb, and the error is `the pack installed here, at <version>, does not run <verb>`. It is no longer
  `pack-version`: that build is at this machine's version, and the line said it was not.
- P2. Before it runs the loop, the probe checks `<folder>`: one that is missing, cannot be read or is no folder
  is `code: "failed"` with an error that names it. Without the check the error names Node, not the folder. An
  `installed_plugins.json` that cannot be read is `code: "failed"` too.
- P3. A crash or a timeout of the loop there keeps no `code`: it is unknown (D-20), and `run` reads it as silent.
- P4. `packVerdictOf` gives `pack-version` only with the version installed there; one that names no version is
  `machine-failed` with the probe's words. So `another version` is never put into a line.
- P5. `run` lists the item with the reason `machine-failed` and `roadmap-no-session-failed`. `conduct`, the stop
  and start anyway keep their lines, which now carry the real error; `roadmap-order-machine-silent` says `gave no
  usable answer` in place of `did not answer as the run needs`, true of a silent machine and of one in error.

The sentence is in the owner's language and quotes the machine's words in parentheses, as every line with
`{error}` does. Those words are not translated: they come from the system or the loop there.

The keys of phase 6 (the first two are D-20's), in `en` and `pt-BR`, added to `NEW_KEYS`; `SAMPLE` holds every parameter:

| Key | en |
|---|---|
| `roadmap-order-unconfirmed` | `{machine} did not confirm the order of {id} ({error}): it may hold it. No message was sent; the next turn asks that machine first, and a stop asks it too.` |
| `roadmap-stop-in-flight` | `An order may still be on its way to {machine}: {list}. The run keeps stopping; the next turn asks again, and so does {command}.` |
| `roadmap-no-session-failed` | `{id} has no session: {machine} answered with an error ({error}).` |

**Documentation of phase 6.** `docs/openspec-flow.md`: "The run file." gains `unconfirmed`; "Other machines" the
reason of a machine that answers with an error, and that an order whose answer was lost is kept, asked about on
the next turn and reached by a stop; "What it decides and says." `machine-failed` and the new line; "The load."
that a permission whose answer was lost may have arrived; "Stopping." that the run is not recorded stopped while
an order may still be on its way. The skill's step 8 says `did not confirm` where it says
`did not reach`. The README does not change: the probe still writes the same three things.

## The tests

New file: `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` (every test name starts with
`remote-items`; the host of the setting is `far`; no test runs `ssh`, starts a session or sends a
message: the probe runs through the fixture `localSsh` of
`plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs`, which gains an optional `{ version,
installed }` so a test can set the installation's version or leave the pack out; its nine calls in
`roadmap-loop-upfront-check.test.mjs` keep today's default). Before task 1.6 builds the verbs, no
phase 1 test needs them: the probe-backed tests T-18 to T-22 and T-37 are in phase 1 with the verbs
(task order, review M1), and `run`'s tests T-6 to T-15 run the real probe through `localSsh` once those
tasks are done. Each test states its invariant, its layer and its suite in its comment.

| # | Test (`remote-items ...`) | Condition and its negative | AC |
|---|---|---|---|
| T-1 | `AC-1 place: a folder here wins over every record` | rule 1; negative: records naming `far` | AC-9 |
| T-2 | `AC-1 place: the run's own record, a placed record and a claim naming a listed host are remote` | rules 2, 3, 4 each, asserted one by one | AC-1 |
| T-3 | `AC-2 place: a record, a placed record or a claim naming an unlisted host is machine-unlisted` | rules 2, 3, 4 negative, each asserted | AC-2 |
| T-4 | `AC-2 place: a claim that names no machine is machine-unnamed` | rule 4, machine null | AC-2 |
| T-5 | `AC-9 place: with no machines setting nothing is asked over SSH` | the ssh spy holds no call for any variant of T-2 to T-4 | AC-9 |
| T-6 | `AC-1 run: a listed claim gives a start with target ssh, host and cwd, and leaves noSession` | the input's keys are T-3's list then `target`, `host`, `cwd`; `items.e.remote` recorded | AC-1 |
| T-7 | `AC-9 run: a local item beside a remote one has today's input, no target, host or cwd` | negative of T-6 | AC-9 |
| T-8 | `AC-2 run: an unlisted and an unnamed item are in noSession with their reasons and one line each, nothing recorded, no SSH to the unlisted machine` | both variants asserted | AC-2 |
| T-9 | `AC-4 run: a silent machine, a missing pack and another pack version each give their own reason, and the other items their actions` | three variants, each asserted; exit 0 | AC-4 |
| T-10 | `AC-4 started: a refused remote start is recorded with the host's words and no title, the local one kept` | host refusal | AC-4 |
| T-11 | `AC-5 run: the remote prompt names the hooks folder the probe reported, never this machine's, and runs item-turn --remote` | negative: `HOOKS_DIR` absent | AC-5 |
| T-12 | `AC-6 run and started: the waiting title names the listed host in en and pt-BR, and started records it` | title of a local item still names this machine | AC-6 |
| T-13 | `AC-1 run: two remote items on one host ask that host once` | one `item-facts` call | AC-1 |
| T-14 | `AC-2 run: an item whose recorded host left the setting is dropped and listed machine-unlisted` | the old entry, order, wake and title go | AC-2 |
| T-15 | `AC-8 run: a remote session --live names is kept, --live-unknown keeps it and says so, and with neither it gets a new start on its host` | four variants, each asserted: the fourth, a kept session with `far` silent, stays kept and out of `noSession` | AC-8 |
| T-16 | `AC-3 item-turn: with --remote and no entry the session waits and writes nothing; without --remote it reads replaced` | the flag's both sides | AC-3 |
| T-17 | `AC-3 item-turn: with --remote another marker waits and writes nothing, and the recorded marker with its order gives the claim` | marker mismatch; claim | AC-3 |
| T-18 | `AC-5 probe: item-facts with the pack at this version answers with the pack's hooks and writes nothing` | the run file's bytes unchanged | AC-5 |
| T-19 | `AC-4 probe: no pack is pack-missing and another version is pack-version with the installed one, for item-facts and item-order` | four cases, each asserted; an installation with no version is `machine-failed` with the probe's words (D-21) | AC-4 |
| T-20 | `AC-3 item-order: writes the queue, the item, the order and the places, and a repeat keeps claimedAt` | idempotence | AC-3 |
| T-21 | `AC-3 item-order: a run typed there and not ended refuses the write and leaves the file as it was` | `ran` | AC-3 |
| T-22 | `AC-7 item-facts: load, taken and the wake key read that clone's own file and facts` | a hold ready there gives a key; none gives null | AC-7 |
| T-23 | `AC-3 conduct: a ready remote item's order is in that clone's run file when its order is printed, and this clone records it first` | the ssh spy reads this clone's file at the `item-order` call | AC-3 |
| T-24 | `AC-3 conduct: an order whose answer is lost prints no order, stays here unconfirmed and says why, and a local item is still ordered` | renamed in phase 6 (D-20); a definite refusal is T-47 | AC-3 |
| T-25 | `AC-7 conduct: loaded here and free there orders the remote item; loaded there, or no place there, does not; start anyway does` | four variants, each asserted | AC-7 |
| T-26 | `AC-7 conduct: a remote order takes no place of this machine` | local item with one place still ordered | AC-7 |
| T-27 | `AC-4 conduct: a silent machine gives one line, and its items no order and no wake on that turn` | silent host | AC-4 |
| T-28 | `AC-3 conduct: a wake key there gives one wake with the remote hooks, none again for the same key before 30 minutes, one after` | three moments asserted | AC-3 |
| T-29 | `AC-7 conduct: an order taken up there is not given again after 30 minutes` | r5 | AC-7 |
| T-30 | `AC-6 conduct: the waiting and the done renames of a remote item name its host` | both titles | AC-6 |
| T-31 | `AC-9 conduct: with no remote item, or no machines setting, no machine is asked` | ssh spy empty | AC-9 |
| T-32 | `AC-7 orderReady: r1 to r5, each with its negative` | one assertion per rule | AC-7 |
| T-33 | `AC-3 wakeDue: w1 to w3, each with its negative, and a local id's rule unchanged` | a run typed here; the one change of D-10 is asserted in `remote-items AC-3 wakeDue: a remote id is woken by the far wake key while this clone's order claimedAt is null`: woken in a file with no typed run, not in a typed run nor with no start anyway | AC-3 |
| T-34 | `AC-2 readRun: an item keeps a whole remote, and an item whose remote is not whole is dropped` | three broken shapes | AC-2 |
| T-35 | `AC-1 board: a remote item reads has a session on its host, or none with the command; a local item's rows are as before` | both keys, both languages | AC-1 |
| T-36 | `AC-2 messages: the new keys in en as D-5 states, pt-BR present and different, and roadmap-no-session-elsewhere gone from both` | | AC-2 |
| T-37 | `AC-4 askMachine: code and installed pass through, and a state answer is read as before` | negative: the `state` verb's answer | AC-4 |
| T-38 | `AC-8 run: a remote item started again drops its order and wake here and records the new marker; a local item started again keeps its order` | remote and local, each asserted | AC-8 |
| T-39 | `AC-3 conduct and item-turn: the restarted remote item is ordered again, the new marker and order are written there, the new session claims and the old one waits` | three steps asserted | AC-3 |
| T-41 | `AC-8 item-order: a new marker over another deletes that id's claim there, and the same marker keeps it` | both sides asserted | AC-8 |
| T-40 | `AC-4 item-facts and item-order: an invalid id, roadmap, marker, session or places is refused with exit 3 and nothing written; the loop's own error passes through as failed` | each argument asserted; renamed in phase 6 (D-21) | AC-4 |
| T-42 | `AC-8 run: a refused and a lost remote record typed again each get a new start on its host, and the lost one's order and wake here are dropped` | both records asserted, each start with `target`, `host` and `cwd`; `lost` on the remote record keeps its `remote` (cases R-D and R-I, typed again) | AC-8 |
| T-43 | `AC-8 run: typed again with --live naming a kept remote session while its machine is silent, nothing is asked and no silent line is said` | the ssh spy holds no call and no `roadmap-no-session-silent` line names the item; the session stays kept (case R-E, typed again; T-15's fourth variant asserts neither the spy nor the line) | AC-8 |
| T-44 | `AC-2 run: an unlisted item typed twice gets the same unlisted line each time and nothing recorded` | both runs asserted (case R-B, typed again) | AC-2 |
| T-45 | `AC-1 run: with the host listed, a placed record naming it and a folder here give a local start, and with no folder a start on that host` | both outcomes through `run`, not only `itemPlaceOf` (case R-J; T-1 and T-2 are unit tests, the base's `sessions T-6 ... folder here` sets no machines) | AC-1 |
| T-46 | `AC-6 board: a remote item whose session is lost reads has no session on its host with the command` | negative: the same record not lost reads has a session on its host (case R-I's board; T-35 uses a record with no session) | AC-6 |
| T-47 | `AC-3 conduct: an order write refused because a run is typed there prints no order, keeps none here, and the unwritten line names that run file and the stop command` | the refusal of `item-order` through `conduct`, not an ssh failure (case R-G; T-21 asks the probe directly, T-24 fails the ssh) | AC-3 |
| T-48 | `AC-1 place: the run's own record wins over a placed record naming another host` | `itemPlaceOf` with both records and both hosts listed (`far` and `near`): a record naming `far` and a placed record naming `near` give `{ kind: 'remote' }` with `far`'s entry, and the two hosts the other way round give `near`'s; a record naming `far` with a placed record naming an unlisted host is still `far`'s, never `machine-unlisted`; a swap of rules 2 and 3 fails each assertion (rule 2 over rule 3 of D-1; T-2 asserts each record alone, T-1 holds both with one host and a folder that wins first) | AC-1 |

The tests of phase 5 (review round 1). No test makes the change's folder in this clone unless its row says
so.

| # | Test (`remote-items ...`) | Condition and its negative | AC |
|---|---|---|---|
| T-49 | `AC-3 item-order: an ended run's file becomes a run under way with the order's places and nothing of the old run` | `isConducted` and `conductedOf` true, `places` the argument, no old hold on the id, no old item, order, `stopping` or `anyway`; the train's record and another id's live claim kept, the ordered id's own live claim dropped; a second order is not refused | AC-3 |
| T-50 | `AC-7 item-facts: an ended file reads as fresh, and live and counted say what the id holds` | a leftover pending order: `taken` 0; a live claim, a pending order, a stale claim and no record, each asserted | AC-7 |
| T-51 | `AC-3 item-order: a repeat leaves one queue entry and a live claim, and clears stopping` | same marker and session | AC-3 |
| T-52 | `AC-1 board: a remote item with no folder here, claimed or only placed, names its machine while the run stops, keeps queue.after while it waits, and keeps its block and group` | stopping; an item that waits for its `after:` while the run stops reads `queue.after` (the wait wins); a lost record in a stopping run reads `running.item-no-session-on` (lost wins); a claimed row with the machine's stage, a folder brought here, a local item's rows; each asserted, both languages | AC-1 |
| T-53 | `AC-8 conduct: with one place there, a restarted item is ordered over its old live claim, and not when another item holds the place` | places 1 with the old claim: ordered; places 1 with another's claim, alone and beside the old one: not ordered | AC-8 |
| T-54 | `AC-3 conduct: a restarted item gets its order and no wake, its old claim stale or released` | `actions` in full, both states of the claim | AC-3 |
| T-55 | `AC-3 run and conduct: a named roadmap and a load limit of 70 reach the machine` | the argv of `item-facts` and `item-order` in full; the order in that clone's file of `alpha`, none in the default one; a load of 75 there holds at 70 and orders at 80; the argv of `item-anyway` and `item-stop` in full | AC-3, AC-7 |
| T-56 | `AC-11 stop: a live claim there keeps the run stopping, and the first conduct after its release ends it` | that file `stopping`; end null, then `stopped`; a local live claim beside a machine with none keeps it too | AC-11 |
| T-57 | `AC-11 stop: with nothing live there the end is recorded at once, and an order not taken up there is not claimed` | that file `stopping`; `item-turn --remote` there claims nothing | AC-11 |
| T-58 | `AC-11 stop: a silent machine, a run typed there, another pack and a machine off the setting are each named, and conduct sends the flag again` | four variants, each with its line, the run stopping, that file unchanged; the silent one answers on the next `conduct`, which ends the run | AC-11 |
| T-59 | `AC-11 stop: a machine with only archived or unordered items is not asked, and a run with no remote item stops as before` | the ssh spy empty, each asserted; an item archived on `origin` only is over too | AC-11, AC-9 |
| T-60 | `AC-11 item-stop: each row of D-15's table, and an invalid id or roadmap refused` | bytes unchanged where it writes nothing | AC-11 |
| T-61 | `AC-11 conduct: typed again after a stop, a kept item's order is written again, the flag goes and its session gets one message` | that file stopping, then ended; a live claim there: written, no message; silent: mark kept, then sent; no mark: nothing written; stopped, then typed again with the session closed and `far` silent: marked lost, no mark, and with `far` back the next `conduct` writes and sends nothing (lost wins); a marked item then lost, archived or off the setting: nothing written or sent, each asserted | AC-11 |
| T-62 | `AC-12 start anyway: an ordered item its machine's load holds goes on, one held for a place does not` | that file's `anyway`; the next `conduct` wakes the first only; `item-turn` there claims; an ordered item that never claimed there is woken and claims too | AC-12 |
| T-63 | `AC-12 start anyway: a ready item not yet ordered is ordered over the load once, and one that waits for its after is not named` | that file's `anyway`; the id leaves this clone's `anyway` with the order; a later item stays held; two unordered items and one place there: only the first in the queue is named; the owner's stop after the permission, and start anyway on a stopping run: no order, no wake, and no machine asked for the second (the stop wins); an item whose `after:` is archived on `origin` only is named; a train ready: the train action, no order, and the order on a later call (the train wins) | AC-12 |
| T-64 | `AC-12 start anyway: a silent machine, a run typed there and a machine off the setting are named, and nothing is kept` | three variants; no `anyway` here or there; the next `conduct` starts nothing | AC-12 |
| T-65 | `AC-12 item-anyway: only the ids that load holds, replacing the list, over an ended file too` | ordered and unordered lists, `-`, load below the limit gives none, no place left gives none, an ordered id taking the place first, an ordered id already counted there as a pending order or as a live claim taken off once (two places: the unordered id is named too, each asserted), one place there held by a restarted unordered item's own old live claim, or by its old pending order: the item is named, and with the place held by another item's claim it is not, invalid arguments refused | AC-12 |
| T-66 | `AC-2 conduct: a machine off the setting is not asked and is named once, and a changed entry is used` | no setting, another host, a new folder and places; a malformed setting writes nothing; the line in full, with its items | AC-2, AC-9 |
| T-67 | `AC-8 run: a closed session whose machine cannot take a new one is marked lost, and conduct sends it nothing` | order and `remote` kept; the board says none; a kept live session is not marked | AC-8 |
| T-68 | `AC-1 run and conduct: two listed machines are each asked once, each order is in its own file, and a silent one holds only its items` | hosts `far` and `near` | AC-1, AC-4 |
| T-69 | `AC-4 conduct: an order answer that does not confirm the item is an unconfirmed order` | exit 0 with no `ordered`: a first order and a redo both stay here marked, and a later stop reaches that machine, each asserted; renamed in phase 6 (D-20) | AC-4, AC-3, AC-11 |
| T-70 | `AC-4 probe: an installed loop that crashes is a failure of that verb, read as a silent machine` | `<verb> failed in <folder>`, no `code`; for each of the four verbs | AC-4 |

T-59 pins behaviour that stays. T-55, T-68, T-69 and T-70 cover behaviour the reviewers found untested, not wrong; read against the code,
not run, they should pass before the code of phase 5 except where they name a new verb (T-70). The cases commit `d56dcbbe` added to
T-55, T-59, T-62, T-63, T-65, T-66, T-69 and the `wakeDue` test T-33 names came with its fixes, inside
tests that were there: the file still holds 73.

Tests of the change edited in phase 5: T-21's ended case also asserts `isConducted` and `places`; T-22's
whole-object assertion on `items.e` gains `live: false` and `counted: true` (D-14); T-35 and
T-46 lose `addOpen` for the remote item, which is then only placed in T-35 and claimed in T-46, and read
the row wherever its block is; T-36's `NEW_KEYS` gains four rows; the helper `conductOn` passes
`--machines`; `localSsh` gains an optional `installPath` (T-70).

### The tests of phase 6

No test is added: the file still holds 73. Each row names a rule, the existing test that gains its case, and what
turns red without it. A "lost" answer is the fixture running the real verb on the other clone and then
returning a failed `ssh`; a "not arrived" one returns the failure without running it.

| Rule | Test | Case, and what is red without the rule |
|---|---|---|
| U1 | T-23 | at the `item-order` call this clone's order carries `unconfirmed`, equal to its `at`, and none after the confirmation; a stop recorded between the pick and the write: no `item-order` call |
| U1 | T-69 | at a redo's `item-order` call `at` is the earlier one and `unconfirmed` is later |
| U1, U3 | T-24 | lost and not arrived: the marked order here, no order action, `roadmap-order-unconfirmed` once |
| U2 | T-47 | `run-typed-there`: no order kept after a first one, the earlier marked order kept after another; a locked file there (`failed`): none kept, `roadmap-order-unwritten` with `locked by another call` |
| U3 | T-69 | exit 0 with no `ordered`: marked, for a first order and a redo; an `unconfirmed` that is no time is dropped by the read |
| U4 | T-23 | a second `conduct` run from inside the first one's `item-order` call: one order action between the two |
| U4 | T-63 | an unconfirmed order that arrived, with the id in this clone's `anyway`: the id leaves it with the confirmation |
| U5, a first order that arrived | T-24 | one place there and a load of 95: the next turn prints one order, the mark goes and that file is byte for byte as it was; with a live claim there, no message |
| U5, a first order that arrived, with `resend` | T-61 | the order arrives and its answer is lost; the stop, recorded as ended with the mark 61 s old; the run typed again with the session open; `far` at 95: the next `conduct` calls `item-order`, that file is no longer stopping, one message, both marks gone |
| U5 and D-14 | T-24 | a first order that arrived, with a wake due there: the confirming call prints the order and no wake |
| U5, a stop typed on that machine | T-24 | a first order that arrived, its session's claim live, then the stop typed there: the next turn makes no `item-order` call and that file is still stopping |
| U5, a lost redo | T-24 | the first order there, the redo not arrived, the load at 95: no write, no message, the mark stays; below the limit: ordered |
| U5, not arrived | T-24 | below the limit: ordered; at 95: no write and the mark stays; both marks on a first order and no marker there at 95: no write |
| U5 | T-32 | `orderReady`: a fresh first order with the mark reads as none for a remote id when the marker there is not the item's; the same order with no mark is not given again |
| U5, silent or off the setting | T-24 | no `item-order` call, the mark kept, the line of each; then a stop: `roadmap-stop-unsent` and no end |
| U6 | T-63 | an unconfirmed first order that did not arrive, the load at 95: the item is named and ordered on the next turn |
| U6 | T-62 | an unconfirmed first order that arrived, claimed and released on a load hold, every place there taken by others: that file's `anyway` names it once; the same with `far` silent: `roadmap-anyway-unsent` names it once |
| U6 | T-65 | an id in both lists: named once, as ordered when its `load` hold is there, else by the load and the places |
| U7, confirmed | T-23 | a stop typed from inside the `item-order` call: no end from that stop and its line; the same `conduct` sends the stop after the order, that file is stopping, no order action, the end recorded |
| U7, confirmed, the second stop lost | T-23 | no end; the next `conduct` sends it again and records the end |
| U7, the answer lost | T-24 | the same stop, the order arrived, its answer lost: that file stopping, no end; no end on a turn within 60 s; past them the flag is sent again and the end recorded |
| U7, a stop after the lost answer | T-56 | within 60 s: nothing live there, no end, `roadmap-stop-in-flight`; with the mark 61 s old: the end at once |
| D-20, the stop | T-56 | the order's answer lost, that session claims, the stop typed: that file stopping, no end; the end after the claim is released and the mark is 61 s old |
| D-20, the stop's answer | T-58 | lost: that file stopping, no end, the line; the next turn ends the run |
| D-20, start anyway's answer | T-64 | lost: the line, no permission here, and the ordered item held there is woken on the next turn |
| D-15's rewrite | T-61 | lost: order and `resend` kept, `roadmap-order-unconfirmed`, written again on the next turn at a load of 95; refused: both kept as they were, `roadmap-order-unwritten` |
| P1 | T-40 | an error object with no `refused` gives `failed` with its words; `unknown option --x; usage: ...` is cut before `usage:`; the bare usage text gives `does not run item-facts` |
| P1 | T-70 | a folder with no project, for each of the four verbs: `failed` with `no openspec/ folder found`; a run file folder that cannot be written, for `item-order`: `failed` with `EACCES` (not run as root) |
| P2 | T-70 | a missing folder and a file in its place: `failed`, the error names it; an unreadable `installed_plugins.json`: `failed` |
| P3 | T-70 | the crash keeps no `code` (as today) |
| P4 | T-19 | no version there: `machine-failed`, and the pt-BR line of `run` holds no `another version` |
| P5 | T-9 | a fifth variant: `machine-failed`, its line with the real error, the other item keeps its action |
| P5 | T-27 | the same folder with no project: the silent line of `conduct` carries the real error |
| the keys | T-36 | three new rows, three changed texts |

T-24's and T-69's old assertions (no order kept, the earlier order byte for byte after an unknown redo) pinned
the defect and are replaced. T-40's `pack-version` for the usage text and T-19's `another version` go the same way.

The tests that pin the rules this change replaces, and what happens to each:

| Test (file) | Pins | Kept or edited, and why |
|---|---|---|
| `sessions T-3 run: two pending items give two start-session actions with exactly D-3's fields, distinct markers and no task` (`roadmap-loop-sessions.test.mjs`) | the exact key list of the input, the item entry's keys | kept as it is: a local item's input and entry do not change (AC-9) |
| `sessions T-6 run: an item placed on another machine, and one origin shows another machine claims, get no action and one elsewhere line each` (same file) | `noSession` `[{ a, 'elsewhere' }, { b, 'elsewhere' }]` and two `roadmap-no-session-elsewhere` lines | edited: renamed `... get no action and one unlisted line each`, `why` `machine-unlisted` and the `roadmap-no-session-unlisted` line naming the test's fixture machine, which no setting lists; its "nothing is recorded" assertion kept |
| `sessions T-6 run: an item with a folder here gets a session even when a placed record names another machine` (same file) | rule 1 | kept |
| `lost-names AC-2 run: a round run records its round on each item of its queue, started and kept` (same file) | `noSession` `[{ change: 'b', why: 'elsewhere' }]` | edited: `why` `machine-unlisted`, the rest kept |
| `sessions T-26 the nine keys: en exactly as D-13, pt-BR present and different, rendered with their own parameters` (same file) | `NEW_KEYS` holds `roadmap-no-session-elsewhere` | edited: that row goes, the name and the comment say eight |
| the `noSessionRow` pins, `lost-names AC-3` to `AC-5` board tests (same file) | `running.item-no-session` for a local item | kept: a local item's row is unchanged |
| `roadmap-loop-sessions-nits T2 skill: the conduct command ...` (same file) | the one `conduct` call, no `--machines` | kept in phases 1 to 4; edited in phase 5 (D-17): the literal gains `--machines '${user_config.machines}'`, still one call |
| `roadmap-loop-sessions-nits T1 conduct with --machines ends in the usage error and writes nothing` (same file) | `conduct` refuses the flag | edited in phase 5 (D-17): an empty, `[]` or unfilled setting runs as with none, a malformed one gives the setting's reply and writes nothing. The flag was refused because nothing used it; now the setting is read there |
| the start-anyway line of the skill (`roadmap-loop-followups.test.mjs`) | the literal of step 8's call up to `--start-anyway` | kept: `--roadmap` is added after it |
| `sessions T-22 run stop: ...`, `sessions T-37 start anyway: ...` (`roadmap-loop-sessions.test.mjs`) | the stop and start anyway of local items | kept: with no remote item nothing changes |
| `sessions T-27 skill typed ...` and `sessions T-27 skill item part ...` (same file) | the texts of steps 3 and 5 and of "An item's session" | kept: the D-12 edits add sentences and keep each asserted text |
| `sessions T-8 run again: an ordered item whose session is replaced keeps its order` (same file) | a local item's order kept over a new session | kept: the restart rule of D-1 drops the order of a remote item only |
| the replies test with `SAMPLE` and `renderings` (`change-loop-next.test.mjs`) | every key renders, same keys in both languages, no refused word | not edited: it renders the new keys with today's `SAMPLE` |
| `KEYS = Object.keys(MESSAGES.en)` (`roadmap-overlaps.test.mjs`) | a key list it reads, no pin of its own | not edited |
| the `elsewhere` hold (`roadmap-loop-conductor.test.mjs`) | a hold kind of the old tick, dropped by `readRun` | kept: a different thing, untouched |
| `probeState` tests of the `state` verb (`roadmap-loop-upfront-check.test.mjs`) | the probe's `state` answer and its errors | kept: `state` is unchanged; T-37 checks it is read as before |
| `remote AC-9`-era tests of `next` and `checkout` (`roadmap-loop-upfront-*.test.mjs`) | the legacy placement | kept: `next` and `checkout` are not edited |

Search done for these tables: `grep -rn` over `plugins/` and `scripts/` for `elsewhere`,
`roadmap-no-session`, `item-no-session`, `noSession`, `startInputOf`, `itemPromptOf`, `itemMessageOf`,
`waitingTitleOf`, `sessionNeed`, `Object.keys(MESSAGES` and the input's key list.

### Each variant of each criterion and its proof

| AC | Variant | Test or named command |
|---|---|---|
| AC-1 | a claim names a listed host / the run's record / a placed record / a folder here wins / the run's record over a placed record | T-2 (each asserted), T-1, T-6, T-45 (a placed record and a folder here, through `run`), T-48 |
| AC-2 | unlisted host / no machine named / host left the setting / typed again / left between turns | T-3, T-4, T-8 (both asserted), T-14, T-44, T-66 |
| AC-3 | order written before the message / write fails / run typed there / first turn / wake | T-23, T-24 (a first order) and T-69 (a redo), T-21 and T-47, T-16, T-28; over an ended run T-49, a repeat T-51, no wake beside it T-54, a named roadmap T-55; answer lost, arrived or not, T-24 and T-69, refused T-47, two calls and a stop at once T-23 |
| AC-4 | host refuses / machine silent / pack missing / pack other version | T-10, T-9 (three asserted), T-19, T-27; two machines T-68, an unconfirmed order T-69, a crash there T-70, an error there T-9, T-40 and T-70 |
| AC-5 | prompt / order message / wake message | T-11, T-23, T-28 |
| AC-6 | start title / started record / waiting rename / done rename / board rows | T-12, T-30, T-35, T-46 and T-52 |
| AC-7 | loaded here / loaded there / no place there / start anyway / no local place taken / redo / silent host over start anyway | T-25 (four asserted), T-26, T-29, T-27 and T-32 (r1 over r2 asserted); another limit T-55, an ended file T-50 |
| AC-8 | `--live` / `--live-unknown` / closed / kept with the host silent / restarted / old claim deleted / a refused or lost record typed again | T-15 (four asserted) and T-43, T-38, T-39, T-41, T-42 (both asserted); one place there T-53, closed with its machine unable T-67 |
| AC-9 | a local item's input / no SSH unset / no SSH with no remote item | T-7, T-3 of the base kept, T-5, T-31 |
| AC-10 | `docs/openspec-flow.md` / `SKILL.md` / `README.md` | tasks 4.1, 4.2, 4.3, 7.13 and 7.14 (named commands) |
| AC-11 | live there / nothing live / not taken up / silent / run typed there / other pack / off the setting / typed again / an unconfirmed order / the stop's answer lost | T-56, T-57 (two asserted), T-58 (four asserted), T-61, T-56, T-58 |
| AC-12 | ordered and held / not yet ordered / held for something else / silent / run typed there / off the setting / the answer lost / an unconfirmed order | T-62 (two asserted), T-63, T-64 (three asserted), T-64, T-63 |

No row has a real run (ADR [item-sessions-other-machines-remote-proof] decision 1). Each test above runs
the pack on its own side of the host's calls: the start input it prints, the probe it sends through the
fixture `localSsh`, the run files it reads and writes, the actions it prints. What the host does with
them is not proved by any row; the next section names those host calls.

## The real-run cases and their fake-host proof (ADR [item-sessions-other-machines-remote-proof])

The first plan held a real run, task group 3, with the cases R-A to R-K below, before the first review
round (ADR [item-sessions-other-machines] decision 10). ADR [item-sessions-other-machines-remote-proof],
which the owner accepted on 2026-12-28 (the record's `Accepted by` line), amends that decision, on the owner's words `Caminho curto`, typed on 2026-12-24 in another
session and relayed to this one. Its decision 1 reads: "**No real run inside this change.** Decision 10
of ADR [item-sessions-other-machines] is replaced by this one: the change goes to its first review round
with the proof of its tests, on the fake host and the fake probe, and with no real run at all: none of
task group 3's real runs R-A to R-K, local-looking cases included, and so no run that starts a session on
another machine, writes its order there, sends it or wakes it." This plan is on that side: no task
starts a session, runs `ssh`, sends a message or makes a scratch repository; the real run's tasks and
its cleanup are removed; `evidence.md` holds no real-run row and one line citing the record (its
decision 1). Its decision 5 asks the plan to name, beside each case, the record in place of a real run
and the fake-host tests that cover it: the table below does, and a cell no test covered became a test
of task group 3 (T-42 to T-48), since "a gap in the fake-host tests for any case the real run was to
prove stays a defect". The whole real run, every case below, is the roadmap line
`item-sessions-other-machines-live-proof` (its decision 4, task 4.4).

**The host calls that ship unproven.** No fake host proves what the host does with what the pack
prints. Decision 2 of the record reads "Five host and system calls ship unproven, and no fake host
proves them" and names them H-1 to H-5, as here: H-1, the host's `start_session` with `target: "ssh"`,
a `host` and a `cwd` (that it starts the session on that machine's SSH connection, in that folder, on
the owner's typed turn; assumption A-1); H-2, `SendMessage` to a session started there (that the order
or wake message reaches it and wakes it, and that a send to a closed one errs; A-2's second half); H-3,
`list_sessions` (and `get_session`, its lookup) answering for a session on an SSH connection, so that
the run's `--live` flags name it (A-2's first half; the "host's answer" of AC-8); H-4,
`mcp__ccd_session_mgmt__set_session_title` to such a session (the rename column); H-5, the system's
`ssh` reaching a listed machine with no prompt (`BatchMode=yes`) and `node` on that machine's `PATH`,
which the probe runs on (`roadmap-loop.mjs#realSsh`, `#askMachine`; A-4; every test sends the probe
through `localSsh`, which runs it on this machine). A failure of any of them is a refusal
with a named reason or a title that keeps saying it waits, never a stop (the record's decision 3, the
first record's decision 5).

| Case | Variant | Call kind: the fake-host tests that cover it | Host calls unproven |
|---|---|---|---|
| R-A | `H` listed, pack equal, the item's change claimed on `H`; a local item beside it | `run`: T-6 (`target`, `host`, `cwd`, `items.<id>.remote`), T-7 (the local start unchanged), T-13 (one ask per host). `started`: T-12 (the title names `H`, recorded). `item-turn` on `H`: T-16 (the first turn waits, writes nothing), T-17 and T-39 step 2 (the claim on the recorded marker and order). `order`: T-23 (the order in `H`'s run file when printed, this clone's first; the message names `H`'s hooks and `--remote`). `wake`: T-22 (the key a hold ready there gives), T-28 (one wake, none again before 30 minutes, one after). `rename`: T-30 (the waiting and the done titles name `H`). Board: T-35. Typed again: T-15 variant 1 (`--live` keeps it, nothing asked) | H-1 to H-5 |
| R-B | the claim names a machine not listed | `run`: T-8 (the `machine-unlisted` line, nothing recorded, no SSH), T-3. Board: the local rows of T-35, as nothing is recorded. Typed again: T-44 | none: no SSH is made (T-8's spy) |
| R-C | the claim names no machine | `run`: T-8 (the `machine-unnamed` line), T-4. Board: as R-B | none |
| R-D | `H` listed with a connection name the app does not know | `run`: T-6 (the start printed). `started`: T-10 (refused with the host's words, no title, `remote` kept). Board: T-35's record with no session. Typed again: T-42 (the refused record gets a new start on `H`) | H-1 (the refusal and its words are the host's) |
| R-E | `H` listed and unreachable: first an item with no session, then the run typed again with `--live` naming R-A's session | `run`: T-9 (the silent variant, `machine-silent`). Typed again: T-15 variant 4 and T-43 (kept, out of `noSession`, nothing asked, no silent line). `conduct`: T-27 (one `roadmap-order-machine-silent` line, no order, no wake, start anyway included) and the non-numeric answer test of D-9 | H-5 |
| R-F | `H` listed, the pack there at another version | `run`: T-9 (the `pack-version` variant). Probe: T-19, T-37, T-40 (an installed build without the verbs reads `failed`, D-21) | H-5 |
| R-G | `H` listed, the order write refused by a run of the same roadmap typed on `H` | `run`, `started`: as R-A. `item-turn` on `H`: T-16 (waits). `order`: T-21 (the probe's refusal names that run file and `/devkit roadmap stop`, the file unchanged), T-47 (through `conduct`: no order printed, none kept here, the `roadmap-order-unwritten` line names that file), T-24 (a failed write by the ssh). Board: T-35 | H-5 |
| R-H | `H` listed, the pack missing there | `run`: T-9 (the `pack-missing` variant). Probe: T-19, T-37 | H-5 |
| R-I | the remote session closed after its order, then the run typed again | `lost`: `sessions T-24 lost: marks the session lost, keeps the order and the wake, ...` (`roadmap-loop-sessions.test.mjs`; `lostCmd` reads no `remote`) and T-42 (a lost remote record keeps `remote` and gets a new start on `H`, its order and wake here dropped). `run`: T-15 variant 3, T-38 (a new start on `H`, the new marker, the old order and wake dropped). `started`: T-12. `item-turn` on `H`: T-39 (the new session claims on the new order, the old one waits and writes nothing), T-41 (`item-order` deletes the old claim there). `order`: T-39 step 1 (the new marker and order written on `H`). `rename`: T-30. Board: T-46 (lost: has no session on `H`), T-35 (has a session on `H` once started) | H-1, H-2 (the send to the closed session errs), H-3 |
| R-J | rule 1 of D-1, both outcomes: a `placed` record naming `H` and a folder here; then the same record with no folder | T-1 (`itemPlaceOf`, both outcomes), T-45 (both outcomes through `run`: a local start with no `target`, `host` or `cwd`, then a start on `H`), T-2 (rule 3), and for the order of the records after rule 1, T-48 (rule 2 over rule 3, each way round) | H-1 for the second outcome |
| R-K | rules r1 and r2 of D-10 with the owner's "start anyway": `H` loaded, then `H` silent | `conduct`: T-25 (start anyway orders over `H`'s load), T-27 (`H` silent with start anyway: no order, one line), T-32 (r1 over start anyway, r2 with start anyway, each asserted). `item-turn` on `H`: T-17 (the claim after the order) | H-2, H-5 |

| R-L | the owner's stop while `e`'s drive is live on `H`, then the run typed again | `run stop`, `conduct`: T-56, T-57, T-61. `item-stop` on `H`: T-60 | H-5; H-2 for the message after the run is typed again |
| R-M | the owner's start anyway while `H`'s load holds `e` | `next`: T-62, T-63, T-65. `conduct`: the wake or the order that follows, T-62, T-63 | H-5, H-2 |
| R-N | the owner's stop with `H` silent | `run stop`, `conduct`: T-58 | H-5 |
| R-O | the answer of an order, of the stop and of a start anyway lost after `H` wrote it | `conduct`: T-23, T-24, T-69. `run stop`: T-56, T-58. `next`: T-64. The run typed again: T-61 | H-5; H-2 for the message after the confirmation |
| R-P | `H` answers with an error: its folder missing or no project, its run file not writable | `run`: T-9. `conduct`: T-27, T-47. Probe: T-40, T-70 | H-5 |

R-O and R-P are the cases of phase 6, proved by the fake host only, as decision 5 of ADR
[item-sessions-other-machines-lost-reply] says; task 9.12 adds them to the line `item-sessions-other-machines-live-proof`, and the pull request body names
them.

R-L to R-N are the two writes of D-15 and D-16, unproven on a real machine under the same exception, as
decision 6 of ADR [item-sessions-other-machines-remote-controls] says; task 7.15 adds them to the line
`item-sessions-other-machines-live-proof`, and the pull request body names them.

The rows R-A to R-K were checked against the tests' names and bodies in `roadmap-loop-remote-items.test.mjs` and
`roadmap-loop-sessions.test.mjs` at `b2771f0f`; the six cells no test covered are T-42 to T-47, and
T-48 covers the order of D-1's rules 2 and 3, which no case held with both records (readiness round 8, F3).

## Implementation plan

Dependency order, which the task phases follow (reviews M1 and N1): the run file (D-4), the probe
(D-6), the remote verbs (D-7), the messages (D-5), the classification and its restart rule (D-1), `run`
(D-2, D-3) and the board (D-11) in phase 1, each task's check naming only tests whose code exists by
then; `item-turn --remote` (D-8), `orderReady` and `wakeDue` (D-10) and
`conduct` (D-9) and the skill in phase 2; the tests T-42 to T-48 of the real-run cases in phase 3
(added by the revision for ADR [item-sessions-other-machines-remote-proof], after the docs of tasks 4.1
to 4.3 had landed); the docs (D-12) and the follow-up roadmap line in phase 4. Phase 5 (review round 1):
the run file (D-13, D-14, `resend`), the verbs (D-15, D-16), `run` and `next`, `conduct` (D-14 to D-17),
the board (D-18), then the skill, the docs and the roadmap line. Phase 6 (D-20, D-21): the tests, the probe
and `packVerdictOf` (D-21), the run file's mark and `orderReady`, `conduct` and `next` (D-20), the skill and the
docs.

**Per surface.** devkit-openspec hooks: every decision above. The skill: D-12. Repository docs: D-12.
No front end, no worker, no CI.

**File structure.**

- Modify: `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
  `plugins/openspec/hooks/machine-probe.mjs`, `plugins/openspec/hooks/change-loop.mjs` (`MESSAGES`),
  `plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs` (`localSsh`),
  `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (the four edits of the table above),
  `plugins/openspec/skills/devkit/SKILL.md`, `plugins/openspec/README.md`, `docs/openspec-flow.md`,
  `scripts/test-map.json`, `openspec/roadmaps/coordinator.md` (one line, task 4.4).
- Create: `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` (T-42 to T-48 are added to it by
  task 3.1, T-49 to T-70 by task 7.1; no other file, so `scripts/test-map.json` is not edited again).
- Phase 5 modifies the same files but `scripts/test-map.json`, and creates none.
- Phase 6 modifies `roadmap-loop.mjs`, `run-file.mjs`, `machine-probe.mjs`, `change-loop.mjs` (`MESSAGES`),
  `roadmap-loop-remote-items.test.mjs`, `roadmap-loop-upfront-fixtures.mjs` if the lost answer needs an option
  there, `SKILL.md` and `docs/openspec-flow.md`. It creates none, so the test map is not edited.
- Delete: none.

**The test map.** The new test file is added, in the same commit that creates it, under the key of
every file it reads (`docs/conventions.md`, Tests): to `files` of `plugins/openspec/hooks/roadmap-loop.mjs`
(76 to 77 tests), `plugins/openspec/hooks/machine-probe.mjs` (63 to 64), `plugins/openspec/hooks/run-file.mjs`
(73 to 74), `plugins/openspec/hooks/change-loop.mjs` (57 to 58; T-36 reads `MESSAGES` and `render`),
`plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs` (2 to 3) and
`plugins/openspec/.claude-plugin/plugin.json` (62 to 63; the tests read the pack version there), and to
`direct` of the first four (15 to 16, 2 to 3, 5 to 6, 24 to 25): ten entries added, none removed, no hub
key that `plugins/openspec/hooks/test-suite.test.mjs` pins. The selection, read by hand from the map with
those entries (not run): the phase 1 gate's own files (`roadmap-loop.mjs`, `run-file.mjs`,
`change-loop.mjs`, `machine-probe.mjs`, the fixtures module, `scripts/test-map.json`, the two test files)
select 47 test files with `--direct` (the phase 1 gate's run, `proof/gate-1.txt`); phase 2 adds
`SKILL.md`, 49 with `--direct` (`proof/gate-2.txt`); phase 4 adds `docs/openspec-flow.md` and
`README.md`, 52 with `--direct` and 91 without it (the evidence gate), as `scripts/test-suite.mjs#selectTests`
gives for those own files over the map at the branch head, with no tests run. Recomputed for the
revision at `b2771f0f` (`origin/main` `116aa349` merged) by calling `selectTests` over the map with the
branch's own files, the two ADR files and `openspec/roadmaps/coordinator.md`: 52 with `--direct`, 91
without it. The ADR file of the second record selects no test (a Markdown file outside `plugins/` that no
key covers) and `openspec/roadmaps/coordinator.md` selects none (a path under `openspec/`), so the phase 3
gate, the phase 4 gate and the evidence gate select 52, 52 and 91.
Recomputed for phase 5 the same way at `8c1bb365`, with the third ADR file added to the own files: 52 and
91 again, since phase 5 edits only files the branch already edits.
Recomputed for phase 6 at `dcc7c29d` (`origin/main` `d5d4dcba` merged): 52 with `--direct` and 92 without it,
the counts of the last runs (`proof/gate-5.txt`, `proof/gate-evidence.txt`).
Each count includes the six `scanners`, which a test file under `plugins/` selects. The gate prints the
real `selected` lines; a count that differs is recomputed and said in `evidence.md`.

**Estimate.** Optimistic 20 h, likely 27 h, pessimistic 38 h (the conduct rules of D-9 and D-10, and
a test of T-42 to T-48 finding a defect of the code). The revision removed the real run (8 h) and added
the seven tests (2 h). Phase 5 adds, on top of those: optimistic 9 h, likely 14 h, pessimistic 21 h, so the
whole change is 29, 41 and 59 h. Phase 6 adds 5, 8 and 13 h: 34, 49 and 72 h. The waits of its last runs are known: the evidence gate took 26 minutes
(`proof/gate-evidence.txt`) and the train head 30 (`proof/train-head.txt`), each at concurrency 3.

| Component | Hours | Type | Risk |
|---|---|---|---|
| D-1, D-4 classification, restart rule and run-file record, T-1 to T-5, T-14, T-34, T-38 | 4 | Core | LOW |
| D-2, D-3 remote answers and start input in `run`, T-6 to T-13, T-15 | 4 | Core | MEDIUM |
| D-5 messages, T-36, edits of the base tests | 1 | Core | LOW |
| D-6 probe verbs and `askMachine`, T-18, T-19, T-37 | 3 | Integration | MEDIUM |
| D-7 remote verbs, T-20 to T-22, T-40 | 3 | Core | MEDIUM |
| D-8 `item-turn --remote`, T-16, T-17 | 1 | Core | LOW |
| D-9, D-10 `conduct`, `orderReady`, `wakeDue`, T-23 to T-33 | 6 | Core | HIGH |
| D-11 board, T-35 | 1 | Core | LOW |
| T-42 to T-48, the fake-host tests of the real-run cases R-B, R-D, R-E, R-G, R-I, R-J and of D-1's rule 2 over rule 3 | 2 | Testing | LOW |
| D-12 skill and docs, and the follow-up roadmap line (task 4.4) | 2 | Documentation | LOW |
| Phase 5: D-13, D-14 fresh file, own share, no wake beside an order, T-49 to T-51, T-53, T-54 | 3 | Core | MEDIUM |
| Phase 5: D-15 stop, `resend`, T-56 to T-61 | 4 | Core | HIGH |
| Phase 5: D-16 start anyway, T-62 to T-65 | 2 | Core | MEDIUM |
| Phase 5: D-17 setting per turn, lost mark, T-66, T-67 | 1 | Core | LOW |
| Phase 5: D-18 board, T-35, T-46, T-52 | 1 | Core | LOW |
| Phase 5: T-55, T-68 to T-70, the coverage gaps | 1 | Testing | LOW |
| Phase 5: skill, docs, README, roadmap line | 2 | Documentation | LOW |
| Phase 6: D-20 the unconfirmed order, its next turn, its races, the end of a stop, the texts | 5 | Core | HIGH |
| Phase 6: D-21 the real error | 2 | Integration | LOW |
| Phase 6: skill and docs | 1 | Documentation | LOW |

**Risks** (probability × impact, mitigation):

- R-1 The host refuses `target: "ssh"` on a typed turn, or names the folder field otherwise than `cwd`
  (MEDIUM × HIGH) → the refusal is the `started` path with the host's words (T-10, case R-D), never a
  stop; a different field name is one edit in `startInputOf`. Unproven in this change (H-1,
  ADR [item-sessions-other-machines-remote-proof] decision 2); the follow-up line
  `item-sessions-other-machines-live-proof` proves or refutes it, and a refusal there is its review
  trigger.
- R-2 `SendMessage` to a session on an SSH connection is not delivered, or its end-of-turn report does
  not return (MEDIUM × HIGH; ADR 0044 field fact 3) → the order is in that machine's run file before the
  message (D-9, T-23), so a lost message loses no order, and a send that errs is marked by `lost` and the next typed run
  starts a new session (case R-I: `sessions T-24 lost: ...`, T-42); a message the host accepts and never delivers shows no error, and the session's title keeps
  saying it waits (the record's decision 3). Unproven in this change (H-2); the follow-up line proves or
  refutes it.
- R-3 A run's turn waits on a silent machine (LOW × MEDIUM) → one `item-facts` call per host per turn,
  20 s at most (ADR 0020 Negative consequence already accepts it), and no host is asked when no item is
  remote (T-31).
- R-4 The remote run file becomes conducted by the order's write and a later run typed on `H` for the
  same roadmap starts a second session for the item (LOW × HIGH) → `item-order` refuses while a run typed
  there is under way (T-21, R-G); the docs say to type one roadmap's run on one machine at a time.
- R-5 A change opened by the remote session carries `H`'s hostname, which differs from its connection
  name, so a later run reads its claim as unlisted (MEDIUM × MEDIUM) → rule 2 reads the run's own
  record first, before a claim (T-2, whose record case asks no claim) and before a placed record (T-48); the docs repeat ADR 0020's advice to name the connection after the hostname.
- R-6 A pack updated on `H` during a run (LOW × MEDIUM) → every `item-facts` and `item-order` checks
  the version again (D-6) and the item waits with a named line.
- R-7 Removing `roadmap-no-session-elsewhere` breaks a reader outside the hooks (LOW × LOW) → grep found
  only `runCmd` and two tests (both edited).
- R-8 A remote item held by its machine's load is not named by `roadmap-held-unordered` (MEDIUM × LOW)
  → accepted; `/devkit status` shows the remote change's state from its machine's answer.
- R-9 The follow-up line is never run, so H-1 to H-5 stay unproven after the merge (MEDIUM × MEDIUM) →
  task 4.4 writes the line `item-sessions-other-machines-live-proof` in
  `openspec/roadmaps/coordinator.md` before the change is delivered; a missing line at delivery is a
  review trigger of ADR [item-sessions-other-machines-remote-proof]; the pull request body names the
  unproven host calls in its decision 2's words.
- R-10 A test of T-42 to T-48 fails on the code of phases 1 and 2 (LOW × MEDIUM) → it is a defect, not a
  test to weaken: task 3.2 stops the phase and the fix goes to the planner as one revision with one
  readiness round.

- R-11 A machine that stays silent keeps a stopped run stopping (MEDIUM × LOW) → accepted by the third
  record's Consequences; the line names it and what to type, and `/devkit roadmap` typed again goes on.
- R-12 A stop typed within a minute of a lost answer keeps the run stopping until its session's next turn, or the
  stop typed again, though nothing may be live (LOW × LOW) → accepted: the line says so, and the end recorded
  earlier could be false (U7).
- R-13 The typed stop waits up to 20 s for each silent machine (MEDIUM × LOW) → accepted by the same
  Consequences; only machines with an ordered item that is not over are asked (T-59).
- R-14 The other two writes land in the file of another clone's run of the same roadmap (LOW × MEDIUM) →
  `run-typed-there` refuses a run typed on that machine (T-58, T-64); two clones that both list it are R-4's
  "one machine at a time".
- R-15 An unconfirmed order whose machine then always refuses keeps a stopped run stopping (LOW × LOW) → meant:
  the refusal may be of a run typed there that took the item over; the line says what to type there, and
  `/devkit roadmap` typed again goes on (R-11).
- R-16 A stop typed on the other machine itself is undone when the next write there is one this run still owes it:
  a `resend` rewrite whose first answer was lost, or a new order over a run that stop ended (LOW × LOW) →
  accepted: the third record's decision 3 says that the next order written there clears the flag. An order that
  arrived is confirmed with no write, so an idle turn undoes nothing (U5).

**Assumptions** (where the plan breaks if reality differs):

- A-1 `mcp__ccd_session__start_session` takes `target: "ssh"`, `host` and `cwd` (source: the archived
  `remote-worker` design, "Facts about the host", and its tasks; requirements' Transport assumption).
  Unproven in this change: no run calls the host (H-1).
- A-2 A session started on an SSH connection is listed by `list_sessions` with `linked: true` and
  reached by `SendMessage` with its `local_...` id (source: the same design, its second and third facts).
  Unproven in this change (H-2, H-3).
- A-3 `installed_plugins.json` entries carry `version` (source: `machine-probe.mjs#installationFor` and
  the fixture of `roadmap-loop-upfront-check.test.mjs`). Read from the probe's code and a fixture file
  this machine writes; no other machine's file is read in this change.
- A-4 `ssh` reaches a listed machine without a prompt, with `node` on its `PATH` (source: ADR 0020 and
  the probe's `BatchMode=yes`). Unproven in this change: every test sends the probe through `localSsh`
  (H-5).
- A-5 The fake host of the tests (`localSsh`, `silentSsh` and the start and message actions the tests
  read as printed) answers as the host does on the pack's side of each call (source: ADR
  [item-sessions-other-machines-remote-proof], Negative consequence: "with no live check that the fakes
  match the host"). Where it differs, the follow-up line finds it.

**Dependencies.** ADR [item-sessions-other-machines] (accepted by the owner on 2026-12-21) and ADR
[item-sessions-other-machines-remote-proof] (accepted by the owner in the approval of 2026-12-28), ADR
[item-sessions-other-machines-remote-controls] (accepted by the owner on 2026-12-29), ADR 0054 and ADR 0059 as accepted,
`tick-leftover-code-removal` (archived). No change under way. The live proof depends on the roadmap line
`item-sessions-other-machines-live-proof`, after this change.

## Escalations

Two gaps the requirements and the first record leave, carried by [proposal.md](proposal.md) as questions 3
and 4. The owner answered yes to both on 2026-12-28 (the second record's `Accepted by` line), so each stays a limit of this version
with its roadmap line (`remote-item-gates-relay`, `remote-item-placement-at-run`). The plan does not widen
to them. E-3 is open: its record is written and proposed, not accepted.

- **E-1 The run's session's own-turn work for a remote item.** ADR 0054 decision 7 gives the run's
  session the sweep, the owner's lines and answers, the delegated gates and the train, all read from
  this clone's run files. A remote item's drive writes its holds, its owner lines and its `boarded` hold
  into the run file of its own machine's clone, which no session there conducts; the run's session does
  not see them, and ADR [item-sessions-other-machines] decision 4 forbids carrying a decision or an
  owner's answer by the probe. Accepted for this version (the third
  record's decision 5): a remote item goes as far as its first owner gate (the grill's
  first question, at the latest the plan approval) or its train, and waits there. A path needs a
  decision: for example the owner's lines read from the machine's answer and the answer written to the
  change's pushed branch (ADR 0044 decision 7). The line `remote-item-gates-relay` decides it.
- **E-2 No item becomes remote in a fresh typed run.** The typed `run` places nothing (only `next`'s
  `#decide` writes `placed`, reached by the skill's step 8; `docs/openspec-flow.md`: "The list places no
  change"), so the ADR (now worded "an item already placed by a `placed` record") holds only for an item whose change is already
  claimed on a listed machine or that a `placed` record names. Placing new items on listed machines at
  `run` would be a new decision (ADR 0044 decision 10's "never places one on a machine of the machines
  setting") and is outside the requirements' scope; the line `remote-item-placement-at-run` holds it.

- **E-3 The record of a lost answer.** ADR [item-sessions-other-machines-lost-reply] is written, proposed, and the
  owner's to accept before phase 6 starts (task 9.1). Its decision 2 covers U5 and its decision 3 covers U7.

## Migration and rollback

No migration: a run file without `remote` reads as today. Rollback is the revert of the merge: a run
file written by this version keeps `items.<id>.remote`, which an older `readRun` ignores, and an older
`run` lists that item as `elsewhere` again; it ignores `unconfirmed` too, and reads that order as given. A remote clone's run file keeps the item and the order the
probe wrote; typing that roadmap's run there, or deleting that file, clears it.
