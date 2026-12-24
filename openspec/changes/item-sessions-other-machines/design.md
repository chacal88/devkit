<!-- devkit-stage design result=passed attempt=6 commit=fe85007ce43b464ab7178d3b3ec5d815732c873e -->
# Design

Change: `item-sessions-other-machines` · Date: 2026-12-21 · Owner: the project owner · PRD / tech
spec: n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), the spec delta
[specs/roadmap-conductor/spec.md](specs/roadmap-conductor/spec.md), ADR [item-sessions-other-machines]
([its record](../../../docs/adr/item-sessions-other-machines.md)), ADR
[item-sessions-other-machines-remote-proof]
([its record](../../../docs/adr/item-sessions-other-machines-remote-proof.md))). Plan base: `da931a55`
on `main` `c634d7a0` (train 155); revised for the second record on the branch at `b2771f0f`, with
`origin/main` `116aa349` (train 157) merged. Every function below is named by `file#function`; line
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

### The newest ADR of each edited command, and the runs that still reach it

| Command (file#function) | Newest ADR | Runs that reach it after this change |
|---|---|---|
| `roadmap-loop.mjs#runCmd` (`run`) | ADR [item-sessions-other-machines] decisions 1, 2, 6, 8 (on ADR 0054 decision 1) | the owner's typed `/devkit roadmap` (skill steps 1 and 2), only on that typed turn; `run --recorded` reads only |
| `#startedCmd` (`started`) | ADR 0059 decision 10, the new record decision 6 | the typed turn, after the starts (skill step 3) |
| `#conductCmd` (`conduct`) | ADR 0059 decision 9, the new record decisions 4, 5, 7 | every turn of the run's session (skill steps 5 to 7): the owner's typed turns, the item sessions' end-of-turn reports, the owner-watch's end |
| `#itemTurnCmd` (`item-turn`) | ADR 0054 decisions 2 and 5, the new record decision 6 | each item session's turn, on its own machine, from its prompt or a message |
| new `#itemFactsCmd`, `#itemOrderCmd` | the new record decisions 4 and 7 | only through the probe, from another machine's `run` or `conduct` |
| `machine-probe.mjs` | ADR 0020 decision 7, the new record decision 4 | `askMachine`: `status --board` and the legacy `next` (verb `state`), `checkout` (verb `checkout`), `run` and `conduct` (the new verbs) |
| `run-file.mjs#orderReady`, `#wakeDue`, `#readRun` | ADR 0054 decision 4, ADR 0059 decision 9 | `conduct`; `readRun` by every reader of a run file |
| `#stateRow` (board) | ADR 0042, ADR 0059 decision 11 | `/devkit status` and the panels' board |

Not reached by any run: the tick (its code was removed by `tick-leftover-code-removal`, archived
2026-12-14), and CompozyOS (ADR 0044 decision 11 keeps it untouched). `next` is still reached by the
skill's step 8 ("start anyway"); it is not edited and keeps writing `placed`.

## Goals / Non-Goals

**Goals:** the ten acceptance criteria of [proposal.md](proposal.md); one helper per mechanism (D-1 to
D-8); every remote path a no-op while the `machines` setting is unset; no change to a local item's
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
`machine-silent`, `pack-missing`, `pack-version` (D-5). The reason `elsewhere` goes. A typed run that
classifies an item `none` also drops that id's `items`, `orders`, `wakes` and `titles` entries, so no
later `conduct` orders an item whose machine left the setting (its old session then only waits, D-8).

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
`installed`). `run` lists a refused item in `noSession` with that reason and its line, and goes on.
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
gives `run.items[id].remote?.host ?? thisMachine()`. `conduct` reads the remote items from this record
and takes no `--machines` flag (the skill's one `conduct` call stays as
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` "roadmap-loop-sessions-nits T2" pins it).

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
| `roadmap-order-machine-silent` | `{machine} did not answer as the run needs ({error}): its items get no order and no wake-up on this turn.` |
| `running.item-session-on` | `has a session on {machine}` |
| `running.item-no-session-on` | `has no session on {machine}: type {command} again to start one` |

Removed: `roadmap-no-session-elsewhere` (both languages; its one reader is `#runCmd`). Kept as they
are: `roadmap-no-session-refused` (the host's refusal, local or remote), `roadmap-no-session-lost`,
`running.item-session`, `running.item-no-session` (a local item's rows). The new keys hold the
`roadmap-` and `running.` prefixes, so `plugins/openspec/hooks/roadmap-loop.test.mjs`'s `blocked-why.`
and `waiting-` key filters do not take them.

### D-6 The probe's two verbs and the one pack check: `machine-probe.mjs#packFor`

- `item-facts <folder> <wanted> <roadmap> <limit> <id>...` (read-only) and `item-order <folder>
  <wanted> <roadmap> <id> <marker> <session> <places>` (the one write). Both call `packFor(folder,
  wanted)`: no installation prints `{ "version": 1, "error": "<why>", "code": "pack-missing" }`; an
  installation whose `version` is not `wanted` prints `code: "pack-version"` with `installed`; both exit
  3. Then the probe runs the installed pack's `roadmap-loop.mjs item-facts` or `item-order` in
  `<folder>`, as `state` runs `status --json` today, parses its one JSON object and prints it with
  `pack: { hooks: "<installPath>/hooks", version }` added. The inner call has the probe's
  `STATE_TIMEOUT_MS` (15 s), under `askMachine`'s 20 s. An inner call that exits 3 with the loop's
  usage error (an installed build of the same version without these verbs, as a pack installed from
  a branch head before the merge bumps the version) prints `code: "pack-version"` with `installed`, never a silent
  machine. The probe tells the two exit-3 answers apart by one field: a refusal of D-7's verbs carries
  `refused` (`invalid-argument` or `run-typed-there`), which the probe passes on as `code: "refused"`
  with its `error`; an exit-3 object of version 1 with no `refused` is the loop's own failure (an
  unknown verb or option gives `{ version, error, reply }` from `roadmap-loop.mjs#failure`) and reads
  `pack-version`. Any other inner failure prints its first error line. The probe stays Node built-ins only.
- `askMachine` also returns the answer's `code` and `installed` when the probe gives them (additive:
  `state` and `checkout` callers read only `ok`, `data` and `error`). `ASK_TIMEOUT_MS` gains
  `item-facts` and `item-order`, 20 s each, as `state`.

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
  other item. A decision, a request answer or an owner's answer is never an argument of either verb.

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
2. `facts.remote`, a `Map` id → `{ host, load, free, claimedAt, wake }` (`free` = the recorded
   `places` less `taken`), or null for a silent host, goes to `orderReady` and `wakeDue` (D-10).
3. The orders are recorded in this clone's run file, as today, before anything is printed.
4. For each ordered remote id, `orderRemote(entry, ...)` (one function, `askMachine(entry,
   'item-order', ...)`) writes the order there. Only on its success is the `order` action printed, with
   `itemMessageOf({ ..., hooks, remote: true })`. On a failure the order is removed from this clone's
   run file under its lock and `roadmap-order-unwritten` is said; the next turn tries again.
5. A remote wake is printed with the same message builder and recorded in `wakes` as a local one.

Who wakes what: nothing polls and nothing is scheduled (ADR 0054 decision 7, ADR 0006 decision 3).
The run's session runs `conduct` on its own turns only (the owner's typed turns, the end-of-turn
reports of item sessions, a remote one's included, and the owner-watch's end); that call reads the
remote machine, writes the order there, then prints the `order` or `wake` action, which the run's
session sends with `SendMessage`. A remote session's own GitHub waits run on its machine, as a local
one's do (ADR 0054 decision 5). A message never carries the order: the order is in that machine's run
file before the message is sent, so a lost message loses no order (ADR 0054 decision 4).

### D-10 `run-file.mjs#orderReady` and `#wakeDue` for a remote id

One helper, `remoteOf(facts, id)`, gives `undefined` (a local id: today's rules, unchanged), `null` (a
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

Step 7 of `conduct` (the line `roadmap-held-unordered`) keeps reading only this machine's load: it
names no remote item (accepted, R-8).

### D-11 The board

`#stateRow`, for a ready item of a conducted run whose record holds `remote`: `running.item-session-on`
with its host when its session is recorded and not lost, else `running.item-no-session-on` with its
host and the command. A local item's rows are unchanged.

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
| T-19 | `AC-4 probe: no pack is pack-missing and another version is pack-version with the installed one, for item-facts and item-order` | four cases, each asserted | AC-4 |
| T-20 | `AC-3 item-order: writes the queue, the item, the order and the places, and a repeat keeps claimedAt` | idempotence | AC-3 |
| T-21 | `AC-3 item-order: a run typed there and not ended refuses the write and leaves the file as it was` | `ran` | AC-3 |
| T-22 | `AC-7 item-facts: load, taken and the wake key read that clone's own file and facts` | a hold ready there gives a key; none gives null | AC-7 |
| T-23 | `AC-3 conduct: a ready remote item's order is in that clone's run file when its order is printed, and this clone records it first` | the ssh spy reads this clone's file at the `item-order` call | AC-3 |
| T-24 | `AC-3 conduct: a write that fails prints no order, keeps no order here and says why, and a local item is still ordered` | probe failure | AC-3 |
| T-25 | `AC-7 conduct: loaded here and free there orders the remote item; loaded there, or no place there, does not; start anyway does` | four variants, each asserted | AC-7 |
| T-26 | `AC-7 conduct: a remote order takes no place of this machine` | local item with one place still ordered | AC-7 |
| T-27 | `AC-4 conduct: a silent machine gives one line, and its items no order and no wake on that turn` | silent host | AC-4 |
| T-28 | `AC-3 conduct: a wake key there gives one wake with the remote hooks, none again for the same key before 30 minutes, one after` | three moments asserted | AC-3 |
| T-29 | `AC-7 conduct: an order taken up there is not given again after 30 minutes` | r5 | AC-7 |
| T-30 | `AC-6 conduct: the waiting and the done renames of a remote item name its host` | both titles | AC-6 |
| T-31 | `AC-9 conduct: with no remote item, or no machines setting, no machine is asked` | ssh spy empty | AC-9 |
| T-32 | `AC-7 orderReady: r1 to r5, each with its negative` | one assertion per rule | AC-7 |
| T-33 | `AC-3 wakeDue: w1 to w3, each with its negative, and a local id's rule unchanged` | | AC-3 |
| T-34 | `AC-2 readRun: an item keeps a whole remote, and an item whose remote is not whole is dropped` | three broken shapes | AC-2 |
| T-35 | `AC-1 board: a remote item reads has a session on its host, or none with the command; a local item's rows are as before` | both keys, both languages | AC-1 |
| T-36 | `AC-2 messages: the new keys in en as D-5 states, pt-BR present and different, and roadmap-no-session-elsewhere gone from both` | | AC-2 |
| T-37 | `AC-4 askMachine: code and installed pass through, and a state answer is read as before` | negative: the `state` verb's answer | AC-4 |
| T-38 | `AC-8 run: a remote item started again drops its order and wake here and records the new marker; a local item started again keeps its order` | remote and local, each asserted | AC-8 |
| T-39 | `AC-3 conduct and item-turn: the restarted remote item is ordered again, the new marker and order are written there, the new session claims and the old one waits` | three steps asserted | AC-3 |
| T-41 | `AC-8 item-order: a new marker over another deletes that id's claim there, and the same marker keeps it` | both sides asserted | AC-8 |
| T-40 | `AC-4 item-facts and item-order: an invalid id, roadmap, marker, session or places is refused with exit 3 and nothing written; an unknown-verb answer reads pack-version` | each argument asserted | AC-4 |
| T-42 | `AC-8 run: a refused and a lost remote record typed again each get a new start on its host, and the lost one's order and wake here are dropped` | both records asserted, each start with `target`, `host` and `cwd`; `lost` on the remote record keeps its `remote` (cases R-D and R-I, typed again) | AC-8 |
| T-43 | `AC-8 run: typed again with --live naming a kept remote session while its machine is silent, nothing is asked and no silent line is said` | the ssh spy holds no call and no `roadmap-no-session-silent` line names the item; the session stays kept (case R-E, typed again; T-15's fourth variant asserts neither the spy nor the line) | AC-8 |
| T-44 | `AC-2 run: an unlisted item typed twice gets the same unlisted line each time and nothing recorded` | both runs asserted (case R-B, typed again) | AC-2 |
| T-45 | `AC-1 run: with the host listed, a placed record naming it and a folder here give a local start, and with no folder a start on that host` | both outcomes through `run`, not only `itemPlaceOf` (case R-J; T-1 and T-2 are unit tests, the base's `sessions T-6 ... folder here` sets no machines) | AC-1 |
| T-46 | `AC-6 board: a remote item whose session is lost reads has no session on its host with the command` | negative: the same record not lost reads has a session on its host (case R-I's board; T-35 uses a record with no session) | AC-6 |
| T-47 | `AC-3 conduct: an order write refused because a run is typed there prints no order, keeps none here, and the unwritten line names that run file and the stop command` | the refusal of `item-order` through `conduct`, not an ssh failure (case R-G; T-21 asks the probe directly, T-24 fails the ssh) | AC-3 |
| T-48 | `AC-1 place: the run's own record wins over a placed record naming another host` | `itemPlaceOf` with both records and both hosts listed (`far` and `near`): a record naming `far` and a placed record naming `near` give `{ kind: 'remote' }` with `far`'s entry, and the two hosts the other way round give `near`'s; a record naming `far` with a placed record naming an unlisted host is still `far`'s, never `machine-unlisted`; a swap of rules 2 and 3 fails each assertion (rule 2 over rule 3 of D-1; T-2 asserts each record alone, T-1 holds both with one host and a folder that wins first) | AC-1 |

The tests that pin the rules this change replaces, and what happens to each:

| Test (file) | Pins | Kept or edited, and why |
|---|---|---|
| `sessions T-3 run: two pending items give two start-session actions with exactly D-3's fields, distinct markers and no task` (`roadmap-loop-sessions.test.mjs`) | the exact key list of the input, the item entry's keys | kept as it is: a local item's input and entry do not change (AC-9) |
| `sessions T-6 run: an item placed on another machine, and one origin shows another machine claims, get no action and one elsewhere line each` (same file) | `noSession` `[{ a, 'elsewhere' }, { b, 'elsewhere' }]` and two `roadmap-no-session-elsewhere` lines | edited: renamed `... get no action and one unlisted line each`, `why` `machine-unlisted` and the `roadmap-no-session-unlisted` line naming the test's fixture machine, which no setting lists; its "nothing is recorded" assertion kept |
| `sessions T-6 run: an item with a folder here gets a session even when a placed record names another machine` (same file) | rule 1 | kept |
| `lost-names AC-2 run: a round run records its round on each item of its queue, started and kept` (same file) | `noSession` `[{ change: 'b', why: 'elsewhere' }]` | edited: `why` `machine-unlisted`, the rest kept |
| `sessions T-26 the nine keys: en exactly as D-13, pt-BR present and different, rendered with their own parameters` (same file) | `NEW_KEYS` holds `roadmap-no-session-elsewhere` | edited: that row goes, the name and the comment say eight |
| the `noSessionRow` pins, `lost-names AC-3` to `AC-5` board tests (same file) | `running.item-no-session` for a local item | kept: a local item's row is unchanged |
| `roadmap-loop-sessions-nits T2 skill: the conduct command ...` (same file) | the one `conduct` call, no `--machines` | kept: `conduct` reads the run file's `remote` (D-4) |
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
| AC-2 | unlisted host / no machine named / host left the setting / typed again | T-3, T-4, T-8 (both asserted), T-14, T-44 |
| AC-3 | order written before the message / write fails / run typed there / first turn / wake | T-23, T-24, T-21 and T-47, T-16, T-28 |
| AC-4 | host refuses / machine silent / pack missing / pack other version | T-10, T-9 (three asserted), T-19, T-27 |
| AC-5 | prompt / order message / wake message | T-11, T-23, T-28 |
| AC-6 | start title / started record / waiting rename / done rename / board rows | T-12, T-30, T-35 and T-46 |
| AC-7 | loaded here / loaded there / no place there / start anyway / no local place taken / redo / silent host over start anyway | T-25 (four asserted), T-26, T-29, T-27 and T-32 (r1 over r2 asserted) |
| AC-8 | `--live` / `--live-unknown` / closed / kept with the host silent / restarted / old claim deleted / a refused or lost record typed again | T-15 (four asserted) and T-43, T-38, T-39, T-41, T-42 (both asserted) |
| AC-9 | a local item's input / no SSH unset / no SSH with no remote item | T-7, T-3 of the base kept, T-5, T-31 |
| AC-10 | `docs/openspec-flow.md` / `SKILL.md` / `README.md` | tasks 4.1, 4.2, 4.3 (named commands) |

No row has a real run (ADR [item-sessions-other-machines-remote-proof] decision 1). Each test above runs
the pack on its own side of the host's calls: the start input it prints, the probe it sends through the
fixture `localSsh`, the run files it reads and writes, the actions it prints. What the host does with
them is not proved by any row; the next section names those host calls.

## The real-run cases and their fake-host proof (ADR [item-sessions-other-machines-remote-proof])

The first plan held a real run, task group 3, with the cases R-A to R-K below, before the first review
round (ADR [item-sessions-other-machines] decision 10). ADR [item-sessions-other-machines-remote-proof]
(proposed) amends that decision, on the owner's words `Caminho curto`, typed on 2026-12-24 in another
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
| R-F | `H` listed, the pack there at another version | `run`: T-9 (the `pack-version` variant). Probe: T-19, T-37, T-40 (an installed build without the verbs reads `pack-version`) | H-5 |
| R-G | `H` listed, the order write refused by a run of the same roadmap typed on `H` | `run`, `started`: as R-A. `item-turn` on `H`: T-16 (waits). `order`: T-21 (the probe's refusal names that run file and `/devkit roadmap stop`, the file unchanged), T-47 (through `conduct`: no order printed, none kept here, the `roadmap-order-unwritten` line names that file), T-24 (a failed write by the ssh). Board: T-35 | H-5 |
| R-H | `H` listed, the pack missing there | `run`: T-9 (the `pack-missing` variant). Probe: T-19, T-37 | H-5 |
| R-I | the remote session closed after its order, then the run typed again | `lost`: `sessions T-24 lost: marks the session lost, keeps the order and the wake, ...` (`roadmap-loop-sessions.test.mjs`; `lostCmd` reads no `remote`) and T-42 (a lost remote record keeps `remote` and gets a new start on `H`, its order and wake here dropped). `run`: T-15 variant 3, T-38 (a new start on `H`, the new marker, the old order and wake dropped). `started`: T-12. `item-turn` on `H`: T-39 (the new session claims on the new order, the old one waits and writes nothing), T-41 (`item-order` deletes the old claim there). `order`: T-39 step 1 (the new marker and order written on `H`). `rename`: T-30. Board: T-46 (lost: has no session on `H`), T-35 (has a session on `H` once started) | H-1, H-2 (the send to the closed session errs), H-3 |
| R-J | rule 1 of D-1, both outcomes: a `placed` record naming `H` and a folder here; then the same record with no folder | T-1 (`itemPlaceOf`, both outcomes), T-45 (both outcomes through `run`: a local start with no `target`, `host` or `cwd`, then a start on `H`), T-2 (rule 3), and for the order of the records after rule 1, T-48 (rule 2 over rule 3, each way round) | H-1 for the second outcome |
| R-K | rules r1 and r2 of D-10 with the owner's "start anyway": `H` loaded, then `H` silent | `conduct`: T-25 (start anyway orders over `H`'s load), T-27 (`H` silent with start anyway: no order, one line), T-32 (r1 over start anyway, r2 with start anyway, each asserted). `item-turn` on `H`: T-17 (the claim after the order) | H-2, H-5 |

The table was checked against the tests' names and bodies in `roadmap-loop-remote-items.test.mjs` and
`roadmap-loop-sessions.test.mjs` at `b2771f0f`; the six cells no test covered are T-42 to T-47, and
T-48 covers the order of D-1's rules 2 and 3, which no case held with both records (readiness round 8, F3).

## Implementation plan

Dependency order, which the task phases follow (reviews M1 and N1): the run file (D-4), the probe
(D-6), the remote verbs (D-7), the messages (D-5), the classification and its restart rule (D-1), `run`
(D-2, D-3) and the board (D-11) in phase 1, each task's check naming only tests whose code exists by
then; `item-turn --remote` (D-8), `orderReady` and `wakeDue` (D-10) and
`conduct` (D-9) and the skill in phase 2; the tests T-42 to T-48 of the real-run cases in phase 3
(added by the revision for ADR [item-sessions-other-machines-remote-proof], after the docs of tasks 4.1
to 4.3 had landed); the docs (D-12) and the follow-up roadmap line in phase 4.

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
  task 3.1; no other file, so `scripts/test-map.json` is not edited again).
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
Each count includes the six `scanners`, which a test file under `plugins/` selects. The gate prints the
real `selected` lines; a count that differs is recomputed and said in `evidence.md`.

**Estimate.** Optimistic 20 h, likely 27 h, pessimistic 38 h (the conduct rules of D-9 and D-10, and
a test of T-42 to T-48 finding a defect of the code). The revision removed the real run (8 h) and added
the seven tests (2 h).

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
[item-sessions-other-machines-remote-proof] (proposed; the owner's acceptance with the plan approval),
ADR 0054 and ADR 0059 as accepted,
`tick-leftover-code-removal` (archived). No change under way. The live proof depends on the roadmap line
`item-sessions-other-machines-live-proof`, after this change.

## Escalations

These are not the owner's two questions of this plan; they are gaps the requirements and the ADR leave,
named here so the owner decides them before or with the approval. The plan does not widen to them.

- **E-1 The run's session's own-turn work for a remote item.** ADR 0054 decision 7 gives the run's
  session the sweep, the owner's lines and answers, the delegated gates and the train, all read from
  this clone's run files. A remote item's drive writes its holds, its owner lines and its `boarded` hold
  into the run file of its own machine's clone, which no session there conducts; the run's session does
  not see them, and ADR [item-sessions-other-machines] decision 4 forbids carrying a decision or an
  owner's answer by the probe. As planned, a remote item goes as far as its first owner gate (the grill's
  first question, at the latest the plan approval) or its train, and waits there. A path needs a
  decision: for example the owner's lines read from the machine's answer and the answer written to the
  change's pushed branch (ADR 0044 decision 7), or a follow-up roadmap line.
- **E-2 No item becomes remote in a fresh typed run.** The typed `run` places nothing (only `next`'s
  `#decide` writes `placed`, reached by the skill's step 8; `docs/openspec-flow.md`: "The list places no
  change"), so the ADR (now worded "an item already placed by a `placed` record") holds only for an item whose change is already
  claimed on a listed machine or that a `placed` record names. Placing new items on listed machines at
  `run` would be a new decision (ADR 0044 decision 10's "never places one on a machine of the machines
  setting") and is outside the requirements' scope.

## Migration and rollback

No migration: a run file without `remote` reads as today. Rollback is the revert of the merge: a run
file written by this version keeps `items.<id>.remote`, which an older `readRun` ignores, and an older
`run` lists that item as `elsewhere` again. A remote clone's run file keeps the item and the order the
probe wrote; typing that roadmap's run there, or deleting that file, clears it.
