<!-- devkit-stage design result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Design

Change: `roadmap-run-preopens-sessions` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `decisions.md`). Base: cut from `ad0204d4`. Every rule below
rests on ADR [roadmap-run-preopens-sessions] (`docs/adr/roadmap-run-preopens-sessions.md`, status
`proposed`, the adr-author's draft that `decisions.md` lists), cited "the ADR" below, with its
decision number. No decision here needs a record `decisions.md` lacks. The plan reads the ADR's
decision 9 on ADR 0044 decisions 6 and 13 as reversing one named part each: of decision 6, the tick's
sweep as a writer of a gate file (only the run's session writes one, D-10); of decision 13, the tick's
session as the session that carries the test cap in each stage agent's brief and runs the live
documents' tests of an `openspec/`-only pull request (the item's session does both, D-12). The ADR's
header and decision 9 state those two parts in those words.

## Context

See `proposal.md` (Why). Today a typed `/devkit roadmap` (`runCmd` of
`plugins/openspec/hooks/roadmap-loop.mjs`) records the queue and prints an `install-task` action; the
skill creates one scheduled task, and each firing (`tick-gate.mjs`, then `tickCmd`) claims one item
and drives it in its own session (`helperNext`, `helperEnd`). The run file
(`<git common dir>/devkit/roadmap-run[-<name>].json`, `emptyRun`/`readRun` of
`plugins/openspec/hooks/run-file.mjs`) holds `task`, `queue`, `claims`, `holds`, `ownerWaits`,
`train`, and the readers of a "conducted" run test `run.task`. The guard (`guard.mjs`) knows a tick's
session by its first message (`tickRootOf` in `transcriptEvents`, `roadmapRunOf` giving the command
`roadmap tick`) and refuses AskUserQuestion there (`ask`), and gate files (`writerViolation` through
`inTick`).

Host facts the plan relies on (the coordinator's brief, with the tools' exact fields; the probe of task
1.0 checked the first four on 2026-12-06 before any code, `proof/probe.txt`; the partial live run of
task 2.6, `proof/live-run.txt`, showed `start_session` and `SendMessage` again with the product's
verbs; `get_session` was not called on the host here and is left to the first real run after the
merge, the Workflow follow-up of `tasks.md`):

- `mcp__ccd_session__start_session` starts a session of the project. Input fields, all of them:
  `initiation` (`"user_asked"` on the owner's typed turn), `title` (under 60 characters), `prompt`,
  `background` (at least 80 characters when `context` is `"fresh"`), `context`, `name` (`[a-z0-9-]`,
  at most 24), `use_worktree`, `model`, `effort`, `wake_when_done`, `branch_name`. Its answer is a
  sentence naming the new session's id and a short name of the host's own, `Started session "<title>"
  (session_id: local_..., name: <name>). ...` (the probe gave `name` `probe-xxxx` and was answered
  `probe-xxxx-2`). The app refuses a start on any turn the owner did not type, and caps how many
  sessions are open (a refusal the plan handles).
- `SendMessage`: input fields `to` (the session id, `local_...`), `message` (its first line a complete
  sentence), `summary`, `notify_when_idle` (optional). The probe's answer was `{"success":true,
  "message":"... Message delivered to session local_... ..."}`, and the started session took a turn on
  it.
- `mcp__ccd_session_mgmt__list_sessions`: input fields `linked` (bool), `include_archived` (bool),
  `limit` (number, 20 when not given), `group`. It returns a JSON array of rows. Every row carries
  `sessionId`, `title`, `cwd`, `isArchived`, `isRunning`, `state` (one of `"needs_input"`, `"failed"`,
  `"working"`, `"unread"`, `"idle"`), `live` (true while the app holds the session's process),
  `lastActivityAt`, `group`, `link`, `remoteControlActive`; some rows also `nestedUnder`, `startedBy`
  (both the id of the session that started it), `name`, `pid`, `branch`, `prNumber`, `prState`,
  `permissionMode` (the probe's row, `proof/probe.txt` section 5). An archived session is a row only when
  `include_archived` is true. With `linked` true it lists only the calling session's family: the
  sessions it started, the session that started it, and their own linked sessions. With no `linked`
  it lists every session of the app: the probe's call with `{ "include_archived": false, "limit": 500 }`
  answered 236,553 characters, over the inline limit, and the host saved the answer to a file instead
  of returning it. So the skill asks for the family only (`linked` true, `limit` 100) and never
  depends on an answer that overflows (D-12 step 1).
- `mcp__ccd_session_mgmt__get_session` takes `session_id` (a session id, or `"self"`) and returns one
  row of the same shape, with `live` and `state` (and `parentSessionId`). The plan reads `sessionId`
  and `state` of a listed row, and `state` and `live` of a looked-up row (D-12 step 1).
- A session another session started gets as its first user message the host's started form, as the
  probe's transcript shows it (`proof/probe-first-message.txt`, the home folder written `/Users/<user>`):
  a `<system-reminder>` note (the family's sessions), the line `Background (from the session that
  started this one):`, the background, a line `Task:`, the prompt, a blank line and a line `Shared
  notes folder for this group of sessions ...`. `startedTaskOf` of `guard.mjs`, run on that message,
  returns the prompt's lines, its first element the marker line `devkit-roadmap-item: default probe
  0123456789abcdef` (`STARTED_BY_SESSION`, `startedTaskOf` and `withoutLeadingNotes` read it, ADR 0014
  decision 4); T-39 holds `proof/probe-first-message.txt` as a constant.
- A Bash command of a session sees `CLAUDE_CODE_SESSION_ID`, the id hooks receive as `session_id`
  (`sessionTranscript` of `guard.mjs` relies on it).

**Which module calls what.** The product scripts compute and print; they call no host tool. Only the
session the run was typed in calls `mcp__ccd_session__start_session`,
`mcp__ccd_session_mgmt__list_sessions`, `mcp__ccd_session_mgmt__get_session` and `SendMessage`, as the
`devkit` skill's text tells it. An
item's session calls no host session tool; it runs `roadmap-loop.mjs` and `change-loop.mjs` and hands
stages to agents, one level below.

## Goals / Non-Goals

**Goals:** the ten acceptance criteria; the four points the ADR leaves to the plan (D-3 the marker
and how the locks read it, D-6 the turns of the run's session with no timer, D-12 the review bench
in an item's session, D-10 the train dispatched by the run's session); one shared predicate for "a
conducted run" (D-1) read by every reader that today tests `run.task`.

**Non-Goals:** deleting the tick, `tick-gate.mjs`, its `UserPromptSubmit` entry in `hooks.json` or
the `task` fields (ADR decision 10: a later roadmap line); sessions on other machines (ADR decision
8); the CompozyOS driver, the lone `/devkit change`, the train's loop (`train-loop.mjs`); a hook on
the session-start tool; the Workflow path of the review round inside an item's session (D-12); any
edit of `CLAUDE.md`, `docs/coordination-design.md` or `openspec/config.yaml`.

## Decisions

### D-1 The run file's new fields and the one conducted predicate (ADR decisions 1, 4, 9 on ADR 0044 decision 8)

`emptyRun()` of `run-file.mjs` gains three fields, read by `readConductor` with today's rule (an
entry is kept only when whole and of the right type, its key passing `isChangeId`):

| Field | Shape | Written by |
|---|---|---|
| `items` | `{ <id>: { session, marker, at, refused, lost } }`: `session` a string (the host's `local_...` id) or null; `marker` 16 lowercase hexadecimal digits; `at` the start time; `refused` the host's words or null; `lost` a time or null | `run` (the entry, `session` null), `started` (`session` or `refused`), `lost` |
| `orders` | `{ <id>: { at, session, claimedAt } }`: `session` the item session it was sent to; `claimedAt` the last time `item-turn` claimed it, or null | `conduct` (the order), `item-turn` (`claimedAt`) |
| `wakes` | `{ <id>: { at, key } }`: the last wake-up and the state key it was for (D-9) | `conduct` |

`ended.task` may be null: a run that records no task ends with `{ why, at, task: null }`
(`endRun`, below), and `readConductor` keeps it. `OUTLIVES` of `change-loop.mjs` gains `items`, `orders`
and `wakes` (a typed run from another session keeps them; `--fresh` clears them, as it clears the rest).

One predicate, exported from `run-file.mjs`, with the same end test as the guard's copy:
`isConducted(run)` is `run.task !== null || (Object.keys(run.items).length > 0 && run.ended === null)`.
A run that recorded its end is not conducted, whatever its `items` hold: `endRun` keeps `items`,
`orders` and `wakes` (it clears only `task`, `run-file.mjs:361`, and `OUTLIVES` keeps the three), so
the end test is what makes an ended items run read as ended (the owner-watch ends `no-task`, no
boarded change is dispatched, the stop and hand-off locks read it as ended, D-11). A task run needs no
end test: `endRun` clears its `task`. Every reader that today asks "is this a conducted run" by
`run.task` calls it (D-11); the tick-only readers keep `run.task` (`tickReady` rule 1, `tickCmd`, the
prompt hook), so a tick never serves a run that records no task. `guard.mjs` keeps its own file-only
copy in `conductedOf` (it is downloaded alone in CI mode and loads no sibling at the top, as its
comment on `tickTaskId` says): true for a run file whose `task` is an object, or whose `items` is a
non-empty object and whose `ended` is null. T-36 holds the two equal on the same files, an ended items
run among them; T-2 holds the end test of `isConducted`.

`endRun(run, why, now, { line })` (`run-file.mjs:358`) changes with the fields, in the same task, so
that `conduct`'s end (D-6 step 3) and `run`'s `stop` (switched to `isConducted` in task 1.3, D-11)
work on an items run from phase 1 on: for a run
whose `task` is null and that `isConducted`, it writes `ended = { why, at: now, task: null }`, clears
`stopping`, writes no `@run` line and returns null; a run with a task ends as today; a run that is
neither is left as it is and returns null (today's early return).

`localFacts(root, run, env)` (`run-file.mjs:251`) changes in the same task, for the same reason: its
`boarded` is today `r.task !== null && <a boarded hold>` over every listed run file, and becomes
`isConducted(r) && <a boarded hold>`. `conduct`'s train step (D-6 step 4, task 1.7) reads
`trainReady(facts)`, which is false whenever `facts.boarded` is, so with the old test a boarded change
of an items run would never dispatch the train and T-20's positive case could not pass at the phase-1
gate. A run file with no task and no items still counts none, and an ended items run counts none (the
end test of `isConducted`), so the kept `tick-gate.test.mjs` test "localFacts: ... boarded over every
listed run file with a task" (260; its no-task file holds no `items`) passes unchanged. T-2 holds the
new cases.

**A typed run after the end.** `runCmd` already writes `ended: null` on every typed run that is not a
`stop` (`roadmap-loop.mjs:1355`), and keeps `items`, `orders` and `wakes` (the same session keeps the
whole file; another session keeps `OUTLIVES`). It also drops each `items`, `orders` and `wakes` entry
whose id is not in the new queue (an archived or ticked item leaves the queue, `queueOf`), so a run
typed again after its end is conducted only for the items still queued; a queued item whose session
is still open is kept (D-2, `keep`), and an item ordered before the end keeps its order and is woken,
never ordered again (D-9).

### D-2 The typed `run` (ADR decisions 1, 8; AC-1, AC-6, AC-7, AC-9)

`runCmd` keeps its words, its replies for an unknown roadmap or round, its places, queue
(`queueOf`), caps and `stop`. It changes:

- Options: `--live <id>` (repeated: a recorded session the host shows as open), `--live-unknown`
  (the host could not say which recorded sessions are open) and `--recorded` (below) are added;
  `--live` and `--live-unknown` together are a usage error (exit 3, nothing written). The live
  flags are the whole answer: with no `--live-unknown`, a recorded session that no `--live` names is
  closed, so a call with neither flag has no open session. `--after` is no longer read, so any
  `--after` is an unknown option (exit 3, nothing written).
- `run --recorded`, with the owner's words on standard input as for `run`, writes nothing and gives
  the replies of an unknown roadmap or round and `roadmap-none` as `run` does; otherwise it prints
  `{ version: 1, recorded: [{ change, session }] }`: each `items` entry of the named roadmap's run file
  whose `session` is a string and whose `lost` is null, in key order (no run file: an empty list, and
  none is created). It needs no `--session`. It is how the skill learns which sessions to look up before
  the `run` call (D-12 step 1). `taskReportOf`, `installTaskAction` and the copy of another run's task
  (`elsewhere`) leave `runCmd`; `TICK_CRON`, `promptOf`, `taskIdOf` and `isTaskIdOf` stay for the tick.
- `task`: the run writes `task: null` in its own run file. When the file recorded a task, its id is
  said once with the existing reply `roadmap-task-left` (the owner deletes it in the app); another
  run file's task is left alone, and ticks keep serving that run until its own typed run.
- Each id of the queue is judged, in queue order, by one function `sessionNeed(run, id, live,
  where)` → `keep`, `start` or `elsewhere`:
  - `elsewhere`: the id has no folder in a checkout of the clone (`localFacts(...).open`) and either
    `run.placed[id]` names a machine that is not this one, or `remoteVerdict(start, id, ctx)` answers
    `elsewhere`. Nothing is recorded for it, no session is started (no SSH, ADR decision 8), and the
    reply says `roadmap-no-session-elsewhere`.
  - `keep`: `items[id]` has a `session` string, `lost` null, and either `--live-unknown` is given or
    a `--live` names that session.
  - `start`: every other case (no entry; `session` null, refused or never reported; `lost` set; a
    session no `--live` names, with or without other `--live` flags).
- Under the run file's lock, for each `start` id: `items[id] = { session: null, marker, at: now,
  refused: null, lost: null }` with a new `marker` (`randomBytes(8).toString('hex')`). An ordered
  item keeps its `orders` entry: a new session of an ordered item is woken, not ordered again (D-9).
  In the same write, each `items`, `orders` and `wakes` entry whose id is not in the new queue is
  dropped (D-1, a typed run after the end).
- Printed: the run line (`devkit-roadmap: ...`, unchanged), the plain lines (`roadmap-places` as
  today, `roadmap-task-left` when a task was cleared, one `roadmap-no-session-elsewhere` per elsewhere
  id, `roadmap-sessions-kept` once when `--live-unknown` is given and a session was kept), then the JSON
  `{ version: 1, places, open, stopping, lines: [], actions, noSession, ask: null, end: null }` where
  `actions` holds one `start-session` action per `start` id and `noSession` lists
  `{ change, why: 'elsewhere' }`. No action of `run` is ever `install-task`.

### D-3 The start of an item's session and its marker (ADR decisions 1, 2, 6; AC-1, AC-2)

The `start-session` action is `{ change, kind: 'start-session', input }`; `input` is given to
`mcp__ccd_session__start_session` exactly, no field added, changed or left out:

| Field | Value |
|---|---|
| `initiation` | `"user_asked"` |
| `title` | `devkit: <id>`, cut to 59 characters |
| `name` | `<id lower-cased, each character outside [a-z0-9-] made "-", cut to 19>-<first 4 hex digits of sha256(id)>` (at most 24); the host may answer with a short `name` of its own, which nothing reads |
| `prompt` | three lines, below |
| `background` | `Started by the devkit roadmap run of <roadmap> that the owner typed in session <run session>, for the item <id>. It waits for the run's order and asks the owner nothing.` (always over 80 characters) |
| `context` | `"fresh"` |
| `use_worktree` | `false` (a worktree before the order would break AC-2; `open` makes the change's own) |
| `model` | the family the project's `models:` table gives the `requirements` stage (`modelsOf` of `change-loop.mjs`), with any `[1m]` removed: ADR 0023 decision 4 starts a change session on its first stage's model, and the ADR applies it to an item's session |
| `wake_when_done` | `true` (the item session's end-of-turn report returns to the run's session, ADR 0014 decision 2) |
| `effort` | not given (the host's default) |
| `branch_name` | not given (no branch before the order, AC-2; `open` names the change's branch) |

What the skill passes to `started` from the tool's answer is the session id only (D-4): the
`local_...` value after `session_id:` in the answer's sentence (the host's facts above; the probe's
answer, `proof/probe.txt` section 1). The probe's input (`proof/probe-input.json`, these fields with
the probe's title, name and prompt) was accepted on the owner's typed turn, its `model`
`claude-sonnet-5-5` included, and the started session's first message carried the prompt whole, so
the item's marker line is the first element of what `startedTaskOf` returns (D-10, T-39).

The prompt, built by one function `itemPromptOf({ roadmap, id, marker, hooks, lang, limit })`:

```
devkit-roadmap-item: <roadmap> <id> <marker>
This session is the session of the roadmap item <id> of the devkit roadmap run; it waits for its order and asks nothing.
Run: node "<hooks>/roadmap-loop.mjs" item-turn --roadmap <roadmap> --change <id> --marker <marker> --session "$CLAUDE_CODE_SESSION_ID" --lang <l> --load-limit <p>, then do what the part "An item's session" of <hooks>/../skills/devkit/SKILL.md says for its output; with no output, change nothing and end the turn.
```

`<roadmap>` is `default` for `openspec/roadmap.md`. The marker is the run's word that this session is
the item's: `item-turn` acts only for the marker `items[id]` records (D-5), so a session whose start
was never reported, or that was replaced, drives nothing. The pack path in the prompt is the one of the
typed turn; every later message re-states the live path (D-7), so a pack update between the start and
the order leaves no stale path in what the session runs next.

### D-4 `started` records what the host answered (AC-1)

`started --roadmap <name> --lang <l> --load-limit <p>` reads on standard input (the quoted heredoc of
the skill) a JSON array of `{ "change": <id>, "session": <local id> }` or `{ "change": <id>,
"refused": <the host's words> }`. Under the lock, for an id whose `items` entry has `session` null and
`refused` null, it writes `session` or `refused`; any other entry (unknown id, a session already
recorded) is left as it is and listed in `ignored`. A body that is no JSON array is exit 3 with nothing
written. It prints `{ version: 1, started: [ids], refused: [{ change, error }], ignored: [ids], lines }`,
`lines` holding one `roadmap-no-session-refused` per refusal and `roadmap-sessions-under-way` with the
count of items holding a session.

### D-5 `item-turn`: the waiting line, the replaced session, and the claim (ADR decisions 2, 5; AC-2, AC-4)

`item-turn --roadmap <name> --change <id> --marker <m> --session <id> --lang <l> --load-limit <p>`
prints first the run line `devkit-roadmap: [<name> ]<places>` (the line `roadmapRunOf` reads), then one
JSON, in this order of rules:

1. `items[id]` missing or its `marker` is not `<m>`: `{ wait: 'replaced', reply:
   roadmap-session-replaced }`; nothing is written.
2. No `orders[id]`: `{ wait: 'order', reply: roadmap-session-waiting }`; nothing is written. This is
   the waiting line of AC-2: the call reads the run file only.
3. `run.stopping` and no live claim of this session: `{ wait: 'stopping', reply: roadmap-stopping }`.
4. A live claim of another session: `{ wait: 'claimed' }`. A live claim of this session: the claim
   again (rule 6), so a resumed turn goes on.
5. A hold that `holdReady` (exported from `run-file.mjs`, D-8) says is not ready:
   `{ wait: 'held', hold: <kind>, reply: roadmap-session-paused }`.
6. Otherwise, under the lock: `claims[id] = { session, at: now, heartbeat: now }`, the ready hold
   deleted, `orders[id].claimedAt = now`; it prints `{ claim: { change: id, root } }` with `root` the
   change's checkout (`locate`), the main checkout when it has none, as the tick's claim does.

The session then drives from the claim as "A tick" step 2 of the skill says (`precheck`,
`helper-next --session <its id>`, the hand-offs in the background, `request`, `helper-release`), with
the differences of D-12. Only rule 6 writes; rules 1 and 2 leave the run file byte for byte as before
(T-11, T-12).

### D-6 `conduct`: the run's session's turn (ADR decisions 4, 7; AC-3, AC-5)

`conduct --roadmap <name> --session <run session id> --lang <l> --load-limit <p> [--machines <json>]`
acts on its own roadmap's run file, and on the default run file for the train only. It prints the run
line and one JSON `{ version: 1, actions, lines, end }`, after these steps (the sweep and the delegated
hand-off are the tick's, moved into one helper `sweepAndDelegate(start, file, ctx, now)` that `tickCmd`
calls too, so the two share one mechanism). The helper works on the one run file it is given and tests
no `task`: `tickCmd` keeps its own `runs.filter((x) => x.run.task)` (`roadmap-loop.mjs:1468, 1473`)
around its calls, so a tick still serves only a task run, and `conduct` calls it on its own roadmap's
run file, which records no task.

1. The sweep: `sweepRun` on the run, written only when it changes something (tick rule, D-18 of
   helper-conductor).
2. A delegated hold with no live claim and no `handedAt` mark: one `record-delegated` action, the
   tick's shape, the mark written; the session records it and calls `conduct` again (one per call).
3. The end: every queued id archived or skipped gives `endRun(run, 'done', ...)`; a stopping run with no
   live claim and no busy train gives `'stopped'`. `end: { why, reply }` with `roadmap-ended-done` or
   `roadmap-ended-stopped`; no `@run` line, since no task is recorded (D-11).
4. The train: when `trainReady(facts)` (exported from `run-file.mjs`; today internal to `tickReady`),
   the default run file's `train.claim` is written for `--session` under its lock and one
   `{ kind: 'train' }` action is printed; no order is recorded in that call (the train first, ADR 0044
   decision 12 kept). `trainReady` is false while a train claim is busy (`trainClaimBusy`,
   `run-file.mjs:287`), and the claim is judged again under the default run file's lock before it is
   written: a busy train claim gives no train claim, no `train` action and leaves the default run
   file's `train` as it was, and the orders of step 5 are computed as on any call (the tick's rule:
   `tickReady` goes on to `readyIds` when `trainReady` is false). T-20 holds both sides.
5. The orders: for each id `orderReady` gives (D-8), in queue order, `orders[id] = { at: now, session:
   items[id].session, claimedAt: null }` is written under the lock **before** the action
   `{ kind: 'order', change, to, message, summary }` is printed.
6. The wake-ups: for each id `wakeDue` gives (D-9), `wakes[id] = { at: now, key }` is written, then
   `{ kind: 'wake', change, to, message, summary }` is printed.
7. The load line: when no order is printed in the call and the first id, in queue order, that meets
   every condition of D-8 but condition 7 (the load) exists, `lines` holds one line for it: `▸ ` and
   the text of the existing key `roadmap-held` (`change-loop.mjs:327`), with `{ id, load, limit }` as
   `next` gives them (`roadmap-loop.mjs:357`): the item is ready, the machine is loaded, the start
   is held until it eases, and the owner may say to start anyway. Otherwise `lines` is empty. The skill
   says each line of `lines` (D-12 step 5). Nothing runs on a timer, so the order waits for the run
   session's next turn (D-6, the turns below: the owner's message, a report, the watch's end, a train
   command's end); the line is what tells the owner why it waits and how to start it now. T-19 holds
   the line and its negatives (load below the limit: no line, the order; start anyway: the order, no
   line; an id that waits for its `after:` and is loaded: no line).

**The turns of the run's session (the ADR's first open point).** No timer: the run's session runs
`conduct` at the start of each of its turns while its run is under way, and those turns come from
(a) the owner's typed turns, (b) the end-of-turn report of an item session it started with
`wake_when_done: true`, (c) the end of its `owner-watch` background command (a new owner line), and (d)
the end of a train command it started in the background. The probe of task 1.0 shows (b) on the host
before any code is written (a started session's end of turn gives the starting session a turn, and a
`SendMessage` gives the started session one). The partial live run of task 2.6
(`proof/live-run.txt`) showed with the real verbs an order sent by message and taken up (`p1` opened
its change) and a wake sent after the owner's answers; it did not show a turn of the run's session
started by an item session's report and its `conduct` output, which the first real run after the
merge shows (the Workflow follow-up of `tasks.md`). If the probe had shown no such turn, the phase
would have stopped and the coordinator been asked (the stop rule of task 1.0): the plan does not
route around it.

**`lost`.** `lost --roadmap <name> --change <id> --lang <l>` is the call the skill makes when a
`SendMessage` to an item's session errs. Under the lock, when `items[id]` exists with a `session`
string and `lost` null, it writes `items[id].lost = now`, keeps `orders[id]` and `wakes[id]`, and
prints `{ version: 1, lost: <id>, lines: [roadmap-no-session-lost] }`. Otherwise (no `items[id]`, its
`session` null, or `lost` already set) it writes nothing and prints `{ version: 1, lost: null,
ignored: <id>, lines: [] }`; both exit 0. A `--change` that is no change id is the loop's usage error
(exit 3, nothing written), as for every verb. T-24 holds each branch.

### D-7 The message (ADR decision 4; AC-5)

`order` and `wake` carry the same message, built by one function `itemMessageOf({ roadmap, id, marker,
hooks, lang, limit })`:

```
The devkit roadmap run has news for <id>: read your files again with your item turn.
Run: node "<hooks>/roadmap-loop.mjs" item-turn --roadmap <roadmap> --change <id> --marker <marker> --session "$CLAUDE_CODE_SESSION_ID" --lang <l> --load-limit <p>, then do what the part "An item's session" of <hooks>/../skills/devkit/SKILL.md says for its output.
```

`summary` is `devkit: <id> may go on`. The order is the run file's `orders[id]`, not the message: the
message says only "read your files", so a lost message loses no decision (the ADR's Consequences),
and nothing of an owner's answer or a gate ever travels in it. `to` is `items[id].session`.

### D-8 `orderReady`, pure (ADR decision 4; AC-3)

`orderReady(run, facts, now)` in `run-file.mjs` returns the ids, in queue order, that may be ordered
now. `facts` is `localFacts`' (with `archived`, `load`, `limit`, `heldPlaces`) plus `waiting` (a set of
the ids whose `after:` is not archived, from `classifyLines`' class `waiting`, computed by `conduct`)
and `trainFirst` (step 4 claimed the train). The place and hold rules are the tick's of today, with
the orders not yet taken up counted as the claims they are about to become; nothing is counted
twice. An id is ready when every condition holds, each with its own test (T-17):

1. `facts.trainFirst` is not true;
2. `run.stopping` is false;
3. the tick's `readyIds` rule for the id (`run-file.mjs:323`): it is in `run.queue`, not in
   `facts.archived`, holds no live claim, and its hold is absent or `holdReady` (exported, D-5) says it
   is ready; so an `archived`, `skipped`, `blocked` or `boarded` hold is never ready, and a `place`
   hold is ready only while `facts.heldPlaces < run.places`, the tick's one use of `heldPlaces`
   (`run-file.mjs:303`);
4. `items[id].session` is a string and `items[id].lost` is null;
5. no `orders[id]` (the second order refused);
6. the id is not in `facts.waiting`;
7. `facts.load < facts.limit`, or the id is in `run.anyway`;
8. a place: `live + pending < run.places`, the tick's `helpers-full` rule (`live.length >=
   run.places`, `run-file.mjs:343`) with `pending` added. `live` counts the live claims (`liveClaim`)
   of `run.claims`; `pending` counts the ids with an `orders` entry whose `claimedAt` is null, whose
   `at` is younger than the claim bound (`claimStaleMs`), and that hold no live claim; each id ordered
   in the same call adds one to `pending`. `facts.heldPlaces` is not added here: a change that holds a
   live claim and an `occupied` place is one place, counted once in `live`, and a change that holds
   only an `occupied` place (no live claim, its drive waiting) holds no place by the tick's rule
   either. An id is never both in `live` and in `pending`: `item-turn` writes the claim and
   `claimedAt` in one write (D-5 rule 6), and `pending` excludes an id with a live claim besides.

Conditions 6 and 7 are AC-3's words (`after:` archived, load below the limit) applied before the
order. Condition 6 is the tick's own rule: `tickCmd` claims only a line whose class is in
`CLAIMABLE_CLASSES` (`ready`, `open`, `previous`; `roadmap-loop.mjs:1439`, used at `:1518`), so a
`waiting` line, one whose `after:` is not archived, is never claimed by a tick either. Condition 7 is
the one place the order is stricter than a tick's claim: the tick claims a loaded item and its drive
records the `load` hold (`openingOf`, `roadmap-loop.mjs:1696`), while the order applies the same load
rule one step earlier, so an item's session is never woken only to record a load wait (D-6 step 7 says
the held item to the owner instead). No item the tick would leave unclaimed is ordered.

### D-9 `wakeDue`, pure (ADR decision 4; AC-5)

`wakeDue(run, facts, now)` returns `[{ id, key }]` for each id with an order, a session (`session`
a string, `lost` null), no live claim, not archived, and a hold that is absent or `holdReady`, whose
`key` differs from `wakes[id]?.key`. `key` is `<session>|<hold kind>@<hold at>`, or with no hold
`<session>|free@<claimedAt>`. With `claimedAt` null and `orders[id].session` equal to the current
session there is no wake-up (the order's own message is that turn's); with `claimedAt` null and an
order sent to an earlier session (the item's session was replaced after its order) the new session is
woken. Each condition has its own test (T-18).

### D-10 The locks know an item's session (ADR decisions 5, 6, 7; AC-5; the ADR's third and fourth open points)

`guard.mjs`:

- `ITEM_LINE`, `/^devkit-roadmap-item: ([a-z0-9][a-z0-9-]*) ([A-Za-z0-9][\w.-]*) ([0-9a-f]{16})[ \t]*\r?$/`,
  and `itemOfMessage(content)` → `{ roadmap, change, marker }` or null: the first non-blank line of
  `startedTaskOf(content)`'s task, else of the text after `withoutLeadingNotes`, and for a list of text
  blocks with no tool result, of their joined text (the forms `tickRootOf` reads).
- `transcriptEvents`: the opening user message that is no typed command and no tick envelope, and
  that `itemOfMessage` reads, gives `{ typed: { name: 'devkit', args: 'roadmap item' }, item }`. Any
  later message is never read so (the tick's `opening` rule).
- `roadmapRunOf`: unchanged rules; when the command's event carries `item`, the result adds
  `item: { change, marker }` (the run line `item-turn` prints names the roadmap). A tick's result is
  unchanged, so the tick tests that `deepEqual` it stay as they are.
- `itemSessionOf(events)`: the opening event's `item`, or null, needing no run line (a waiting
  session's first turn, before any `item-turn`, is already an item's).
- `inDrive(input)` replaces `inTick` at every call site (`recordRefusal`, the two in `writerViolation`:
  the standing answers and the delegated gate files, and the train pull request rule): a tick's
  session or an item's session.
  An item's session writes no delegated gate file at all (the ADR, decision 9 on ADR 0044 decision 6:
  only the run's session records a gate); the retro proposals of its claimed change stay allowed
  (`retroProposals`). Its refusal reads `<file> is a gate the owner answers: the session the roadmap
  run was typed in records it, never a roadmap item's session`, with the retro sentence appended as
  for a tick.
- `ask`: refused, why `item-never-asks`, reason `ITEM_ASK_REFUSAL` = `a roadmap item's session never
  asks the owner: write the question as a line for the owner (owner-wait)`, when `itemSessionOf` is
  not null; the tick's rule unchanged.
- `conductedOf`: D-1.

How the lock reads the marker (the ADR's decision 6): the first message says the session is an
item's and names its marker; `item-turn` grants a claim only for the marker the run file records; the
stop and hand-off locks then act on the claim (`claimOfSession`, by `session_id`), so a session with a
stale marker holds no claim and hands nothing.

`roadmap-loop.mjs`:

- `roadmapStopDecision`: the driver test becomes `current.command === 'roadmap tick' ||
  current.command === 'roadmap item'`; the conducted test `isConducted(state) || state.ended`. In
  `conductedStop`, the typed session (no driver) holding the live train claim goes to `trainStop`
  (the ADR's fourth open point: the run's session drives the train), else `allow('conducted')` as today.
- `roadmapAgentDecision`: `isConducted(readRun(file))` in place of `.task`; `conductedAgent` treats an
  item's session as a tick's (its claimed change's roles only, nothing with no claim).
- The guard's train pull request rule (`guard.mjs:1819-1824`) already keys on the claim's
  `session_id`, so the run's session that `conduct` wrote into `train.claim` may open the train's pull
  request; its refusal now also covers an item's session with no live train claim (`inDrive` in place
  of `inTick`). The refusal's text is unchanged (`guard.test.mjs`'s `TRAIN_REFUSAL`, line 2535, stays
  as it is): it names the pull request and says this session does not hold the train's live claim.
  The main requirement "The tick's session that holds the train's claim opens the train's pull
  request" (`openspec/specs/roadmap-conductor/spec.md:737`) is modified to match (the
  `roadmap-conductor` delta), and the hook table row of `docs/openspec-flow.md` (line 426) is edited
  (D-14). T-38 holds each side.

### D-11 The other readers of a conducted run (ADR decisions 1, 7, 9)

Each reads `isConducted` in place of `run.task` (so an ended items run reads as not conducted, D-1).
Three land in phase 1, because a phase-1 test needs each: `localFacts`' `boarded` and `endRun` with
the run file in task 1.1 (`conduct`'s train step and end, task 1.7: T-20, T-22), and `runCmd`'s `stop`
with the typed run in task 1.3 (the stop of an items run, T-22). The others land in phase 2 before the
live run of task 2.6, with the stop and hand-off rules of D-10; no phase-1 test reads them.

Every reader of `.task` in `run-file.mjs` and `roadmap-loop.mjs` (`grep -n "\.task\b"`), with the
task that changes it or why it stays: `run-file.mjs` 160, 162 (`readConductor`, task 1.1, D-1), 251
(`localFacts`, task 1.1), 338 (`tickReady` rule 1, kept: the tick's), 358, 361 (`endRun`, task 1.1);
`roadmap-loop.mjs` 476 (the `@run` owner line, no `task` test), 551 and 584 (the board, task 2.5),
873 and 940 (`roadmapStopDecision`, `roadmapAgentDecision`, task 2.3), 1331 (`runCmd`'s `stop`, task
1.3), 1334, 1343, 1358, 1359, 1363 and 1367 (the task report, copy, `install-task` and the stop's
`roadmap-task-left`, task 1.3: removed or kept for a task run as D-2 says), 1459, 1468, 1473
(`tickCmd`, kept: the tick's; the sweep helper it calls tests no `task`, D-6), 1948 (`ownerWatchCmd`,
task 2.5), 2185 (`testRunCmd`, task 2.5), 2225 (`recordStartAnyway`, task 2.5); `change-loop.mjs`
951 (`runFactsOf`, task 2.5). No phase-1 test calls a phase-2 reader: `item-turn` (task 1.5) reads
the claims and holds, not `runFactsOf`; `conduct` reads `run.anyway` directly through `orderReady`
(T-17 writes it, no `next --start-anyway` call); the board, the owner-watch and `test-run` are not
called in phase 1.

| Reader | File | Effect for a run with items and no task |
|---|---|---|
| `localFacts` (`boarded`, task 1.1) | `run-file.mjs` | a boarded change of the run dispatches the train (D-6 step 4); an ended items run dispatches none |
| `endRun` (task 1.1) | `run-file.mjs` | ends with `task: null`, writes no `@run` line, returns null (D-1) |
| `boardPlaces`, `stateRow` (`f.run?.task`) | `roadmap-loop.mjs` | the board shows the conducted rows |
| `runCmd`'s `stop` (task 1.3) | `roadmap-loop.mjs` | the conducted stop, not `legacyStop`; an ended items run goes to `legacyStop`, as an ended task run does today |
| `ownerWatchCmd` | `roadmap-loop.mjs` | the watch goes on while any run is conducted; it ends `no-task` (the value is kept) only when none is |
| `testRunCmd` | `roadmap-loop.mjs` | the machine's test slots and caps apply |
| `recordStartAnyway` | `roadmap-loop.mjs` | the owner's start-anyway is recorded |
| `runFactsOf` | `change-loop.mjs` | the change's state reads the run's holds and lines |
| `conductedOf` | `guard.mjs` | an `openspec/`-only pull request boards no train (deliver-check) |

### D-12 The skill (ADR decisions 2, 3, 5, 7; AC-1 to AC-7; the ADR's second open point)

`plugins/openspec/skills/devkit/SKILL.md`; the frontmatter is not edited (`disable-model-invocation:
true` stays, AC-4; the `argument-hint` keeps `roadmap tick`).

- `## Roadmap`, its first paragraph: the run starts one session per item on the typed turn, each
  waits for its order, and this session orders them by message; no scheduled task.
- `### The typed command`, rewritten in this order:
  1. ToolSearch `select:mcp__ccd_session__start_session,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__get_session,SendMessage`.
     When `mcp__ccd_session__start_session` does not load: `reply roadmap-no-session-tool`, say it,
     end the turn; nothing is written. Then `run --recorded` with the owner's words through the same
     quoted heredoc as `run` (D-2); a reply is said and ends the turn. With no recorded session, no live
     flag is added and no session tool is called. Otherwise:
     - Call `mcp__ccd_session_mgmt__list_sessions` once with `{ "linked": true, "include_archived":
       false, "limit": 100 }` (no `group`): the run's family only, the sessions this session started.
       Without `linked` the answer holds every session of the app and overflows the inline answer
       (the probe, `proof/probe.txt` section 5); the skill never asks for that list. For each recorded
       session that is a row's `sessionId` with a `state` that is not `"failed"`, add `--live <id>` (a
       listed row's `live` is not read: an idle session whose process the app released still takes a
       message).
     - Every recorded session the list did not show is looked up: the list holds 100 rows (it may be
       cut), its answer is not a JSON array, the tool errs or does not load, or the session is outside
       this session's family (a run typed again from another session). For each, one
       `mcp__ccd_session_mgmt__get_session` with `{ "session_id": "<id>" }`; add `--live <id>` when its
       row's `state` is not `"failed"` and its `live` is true. An answer that errs or is no row adds
       nothing (the session counts as closed).
     - Only when `mcp__ccd_session_mgmt__get_session` does not load and a recorded session was not
       shown by the list: `--live-unknown` instead of any `--live` (every recorded session is kept, and
       `run` says so).
  2. The `run` call (as today, with the live flags and no `--after`); the replies of an unknown
     roadmap or round and `roadmap-none` as today.
  3. For each `start-session` action, call `mcp__ccd_session__start_session` with its `input` exactly;
     only on this typed turn, never on a report's, a notification's or a continuation's. Collect each
     answer: the session id the tool returns (`local_...`; its short `name` is not passed on), or the
     host's refusal words (a cap on open sessions included). Then
     one `started` call with the JSON array through the quoted heredoc and its terminator rule.
  4. Say the plain lines of `run` and `started`.
  5. Run `conduct`, say each line of its `lines` (the load line of D-6 step 7), and carry out its
     actions: `order` and `wake` with `SendMessage` (`to`, `message`,
     `summary` exactly; no `notify_when_idle`); a send that errs runs `lost --change <id>`; a
     `record-delegated` action as "A tick" step 1's sweep bullet says, then `tick-recorded`, then
     `conduct` again; `train` as "A tick" step 3, in this session; `end`: say its reply. The item
     sessions stay in the app's list after the end, each having printed its last line; the run
     neither closes them nor names them (no host tool closes a session), and the owner archives them
     in the app, as after a revert (Rollback).
  6. The owner's one place: step 3 of today kept (its `owner-watch`, `owner-waits`, the owner's lines
     asked one change at a time, `answered`, with `` `detail.readiness` and `detail.plan` `` kept), with
     `conduct` run after each `answered` (the wake-up of that item), and the `@run` sentence kept for a
     run that recorded a task.
  7. Every later turn of this session while its run is under way (an item session's report, the
     watch's end, a train command's end, the owner's message) starts with `conduct`. A turn that is not
     the owner's typed `/devkit roadmap` starts no session.
  8. Start anyway and stop as today. The session never starts a change itself, hands no stage, writes
     no `approval.md` or retro answer but from the owner's own message or a delegation it recorded, and
     never creates a scheduled task or a cron.
- `### What stays`: the places bullet says "counted by the claims and the orders not yet taken up";
  the rest stays.
- A new part `### An item's session`, after `### What stays` and before `## Status` (so the sections
  the tests cut, `### The typed command` to `### A tick` and `### A tick` to `### What stays`, keep their
  ends): a session whose first message begins `devkit-roadmap-item:`; it reads this part whole at the
  path its message names; it runs the `item-turn` call of its latest message; `wait`: say `reply` and
  end the turn, nothing else; `claim`: drive the change as "A tick" step 2, with `<session>` its own id
  (`"$CLAUDE_CODE_SESSION_ID"`) and these rules, which win: a `start` action's `open` is the go-ahead
  of the owner's typed `/devkit roadmap`; a `review` step runs `review-change` on its `agents` path
  (ADR 0008 decision 5's path for a turn the owner did not type: the ADR's decision 5 lets a real run
  show whether the Workflow runs there; the partial live run of task 2.6 stopped before any review, so
  the first real run after the merge shows it, and this change does not build that path); the pushes (step 4)
  and test capacity (step 5) as there; at the drive's end, end the turn (its report returns to the
  run's session). Never: ask the owner, call AskUserQuestion, start a session, create a cron or a
  task, open the change or create a worktree, branch or file before `item-turn` gives a claim, or
  write a gate file or a request's answer.
- `## Train`, its last sentence: the run's session dispatches the train, as the typed command's step
  5 says.
- `## Never`: the cron item becomes `Create a cron, a scheduled task or any scheduled wake-up; never
  delete, pause or run a task: a task an earlier roadmap run left is deleted by the owner in the app.`;
  a new item `In an item's session: ask the owner, call AskUserQuestion, start a session, act before
  item-turn gives a claim, write a gate file or a request answer, write product code, or run a test
  command outside test-run.`; the roadmap item adds `start a session on a turn that is not the owner's
  typed /devkit roadmap`. The tick's item stays word for word (pinned by
  `roadmap-loop-followups.test.mjs`).

### D-13 The message keys (both languages, `MESSAGES` of `change-loop.mjs`)

Nine keys, no `{why}`, `{gate}` or other family token, no prefix a test iterates (`blocked-why.`,
`waiting-`, `gate.`, `why.`), parameters from the table test's `SAMPLE` only (`id`, `count`, `error`):

| Key | en |
|---|---|
| `roadmap-no-session-tool` | `/devkit roadmap needs the app's session tools, which this session does not have: nothing was started.` |
| `roadmap-sessions-under-way` | `The run is under way: {count} sessions wait for their order, each starts its change when its turn comes, and what needs you is asked here.` |
| `roadmap-session-waiting` | `{id} waits for its order from the roadmap run.` |
| `roadmap-session-paused` | `{id} waits: the roadmap run wakes this session when it can go on.` |
| `roadmap-session-replaced` | `This session is no longer the session of {id}: it does nothing more.` |
| `roadmap-no-session-refused` | `{id} has no session: the app refused to start it ({error}).` |
| `roadmap-no-session-elsewhere` | `{id} has no session here: another machine holds it.` |
| `roadmap-no-session-lost` | `{id} lost its session: type /devkit roadmap again to start a new one.` |
| `roadmap-sessions-kept` | `The sessions already started were kept: this session could not check which are still open.` |

The pt-BR texts are the implementer's translation in the register of their neighbours
(`roadmap-task-installed`'s), each different from the en text. `roadmap-no-scheduler` and
`roadmap-task-installed` stay in the table (the tick's leftover, ADR decision 10); the skill no longer
names them. `lost` prints `roadmap-no-session-lost`. `conduct`'s load line (D-6 step 7) uses the
existing `roadmap-held` key with its existing parameters; no key is added for it.

### D-14 The documents

- `docs/openspec-flow.md`, "The roadmap coordinator" section: its first paragraph says what D-2 and
  D-6 do and cites ADR [roadmap-run-preopens-sessions] beside ADR 0044; a new paragraph
  `**The item sessions.**` after it names the start, the waiting line, the order and the wake-up, the
  four host tools, and that a task left by an earlier run is deleted in the app; the paragraph "The
  end of the run and the cleanup" says a typed run holds no scheduled task. `**The conductor**` (the
  tick's options, pinned by `guard.test.mjs`) is not edited. In the table of hooks, the row "Review
  and evidence before the PR" (line 426): its train clause reads that a train's pull request (head
  `train/<n>`) is opened only by the session that holds the train's live claim (a tick's, or in a run
  of item sessions the run's session), whatever changes are active, and is refused to any other
  session while a tick, an item's session or a live train claim is in play (D-10; no test pins the
  row's text).
- `docs/roles.md`, the `roadmap-coordinator` entry's "Played today by" line: it starts one session per
  item and orders each, in place of "creates the run's one scheduled task".
- `plugins/openspec/README.md`, the `hooks/roadmap-loop.mjs` row: `run` prints the `start-session`
  actions; `started`, `item-turn`, `conduct` and `lost` named.
- `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`: one line appended after the Note of
  helper-conductor: `Note (roadmap-run-preopens-sessions, 2026-12-06): ADR [roadmap-run-preopens-sessions]
  decision 9 (on ADR 0044 decision 8) adds the fields `items`, `orders` and `wakes` to each roadmap's
  run file, and removes none.` (`roadmap-loop-followups.test.mjs`'s run-file test reads it, T-40).
  This Note and that test's edit land in task 1.1 with the fields, not with the other documents: the
  test is in the `direct` list of `roadmap-loop.mjs` in `scripts/test-map.json`, so the phase-1 gate
  runs it, and it fails as soon as `emptyRun` holds a field that neither decision 4 nor a Note names.
  The test's helper-conductor pattern (`remove the fields (.*?), and add (.*?)\.$`) does not match
  this sentence, so the edit adds a second match,
  `/^Note \(roadmap-run-preopens-sessions, \d{4}-\d{2}-\d{2}\): .*?adds the fields (.*?) to each roadmap's run file, and removes none\.$/m`,
  asserted present, whose backticked fields join `added`; the helper-conductor match and its
  assertions stay as they are.
- `openspec/specs/roadmap-conductor/spec.md`, its `## Purpose` only (OpenSpec's rule for a Purpose):
  one typed `/devkit roadmap` starts one waiting session per item and orders each when it is ready;
  the scheduled task's ticks remain only for a task an earlier run left.

### D-15 Tests: the replaced rules, mechanically found, and the new ones

The search covers every file the suite runs: the `*.test.mjs` files of the suite's four folders
(`SUITE_FOLDERS` of `scripts/test-suite.mjs`), 87 files, counted with `find <folder> -name
'*.test.mjs' | wc -l` per folder: `plugins/openspec/hooks` 73, `plugins/openspec/skills/devkit/scripts`
8, `plugins/core/skills/review-change/scripts` 1, `plugins/compozy/kit/scripts` 5. (`find plugins
scripts -name '*.test.mjs'` gives 89: it also counts `screens-check.test.mjs` and
`evidence-names.test.mjs` under `plugins/compozy/skills/*/scripts`, outside the suite's folders; `find
.` gives 91 with two archived proofs under `openspec/changes/archive/`, which the suite does not run
either.) It searched for the keys and texts this change replaces, and for `boarded` beside
`localFacts`: `install-task`, `installs(`, `installed(`, `task=installed`,
`task=exists`, `task=refused`, `roadmap-no-task`, `roadmap-no-scheduler`, `roadmap-task-installed`,
`roadmap-task-id-unread`, `create_scheduled_task`, `list_scheduled_tasks`, `owner-watch`,
`'conducted'`, `emptyRun()`, `disable-model-invocation`, `### A tick`, `### The typed command`,
`### What stays`, `start a session`, `start_session`, `SendMessage`, `wake_when_done`, `conductedOf`,
`task-left`, `STARTED_BY_SESSION`, `'roadmap tick'`, `Create a cron`, `` `agents` path``,
`Object.keys(MESSAGES`, `startsWith('waiting-'`. Each hit, with what this change does to it:

| Test file : test (line) | Invariant | Layer | Suite | This change |
|---|---|---|---|---|
| `roadmap-loop-conductor.test.mjs` helpers `installs`, `installed` (209-213), `conducted()` (402-407) | a tick serves a run that records its task | test fixture | that file | `conducted()` makes the run with `doRun`, then writes `task: { id, cron: CRON, at }` with `patchFile`, `id` taken from the file's own `taskIdOf(root)` (line 207) in place of the `install-task` action's `input.taskId`, and still returns `{ root, id }`, so the bodies that read `id` (353 and 492 as `run.ended.task`, among others) are unchanged; `installs`/`installed` removed; every tick test using `conducted()` keeps its body (`conducted(` occurs 56 times: the definition and 55 uses) |
| same: "the first typed command ... prints one install-task" (215) | the typed run records queue and places | `runCmd` | that file | removed; T-3 holds the queue, places and no task |
| same: 233, 246, 262, 273, 283 (the task reports, `roadmap-no-task`, `roadmap-task-id-unread`) | the task report rules | `runCmd` | that file | removed (the reports are no longer read); 297 keeps "any `--after` is unknown" |
| same: "--change-sessions, --cron and --after task=deleted are refused" (297) | unknown options write nothing | `runCmd` | that file | kept unchanged |
| same: "a second roadmap's typed command copies the task" (306) | one task per project | `runCmd` | that file | replaced by T-7 (no copy; `tick` is still no roadmap name, kept as an assertion in T-7) |
| same: "typed again from another session ... keeps its task, queue, claims and lines" (327) | what outlives a session | `runCmd`, `OUTLIVES` | that file | edited: keeps `items`, `orders`, `wakes`, queue, claims, lines |
| same: stop tests 346-386 | the conducted stop | `runCmd` | that file | fixture moved to `conducted()`; 386 asserts no action of `run` or `stop` is `install-task` and no scheduled-task verb |
| same: "owner-watch: exits ... when the run records no task" (839) | the watch ends when no run is under way | `ownerWatchCmd` | that file | edited: a run with items keeps the watch; ends `no-task` when nothing is conducted |
| same: "locks stop: the typed session is allowed once the run file records the task" (1899) | the typed session's stop | `roadmapStopDecision` | that file | kept; T-34 adds the items run and the train claim |
| same: "skill typed: a listed task with the taskId ..." (2050) | the task's id rules | skill text | that file | removed |
| same: "skill typed: the typed command loads the scheduled-task tools ..." (2059) | the typed part's calls | skill text | that file | rewritten (T-27): the four host tools, `reply roadmap-no-session-tool`, `run --recorded`, `start-session`, `started`, `conduct`, `lost`, `--live`, `--live-unknown`, the owner-watch calls kept, no `install-task` or scheduled-task name |
| same: "AC-6 skill: the tick part names ..." (2151) | the tick part and the frontmatter | skill text | that file | kept unchanged |
| same: "skill never: the Never list allows the one scheduled task" (2181) | the Never list's cron rule | skill text | that file | edited to D-12's new item; its `doesNotMatch` list kept |
| same: "AC-7 board: the new texts exist in both languages" (2259) | the tick's keys exist | `MESSAGES` | that file | kept (the keys stay) |
| same: "run file: emptyRun carries the conductor fields" (67), "a broken run file reads as emptyRun" (97) | the run file's reading | `readRun` | that file | kept; T-1 covers the new fields |
| `roadmap-loop.test.mjs` "U4 the same session keeps what is under way" (840-875) | a run decides nothing but its record | `runCmd` | that file | line 860 edited: the actions are three `start-session` (a, b, c), not `install-task` |
| `roadmap-loop.test.mjs` replies (523-562) | every `blocked-why.`/`waiting-`/`gate.` key renders | `MESSAGES` | that file | kept: the new keys use none of the prefixes |
| `change-loop-next.test.mjs` "no internal term in either language" (108-150) | every key in both languages, translated, rendered with `SAMPLE`, no file name, option or backtick | `MESSAGES` | that file | kept unchanged; the nine keys must pass it (D-13) |
| `roadmap-loop-followups.test.mjs` "typed command part names the one place" (574-585) | the typed part and the tick's Never item | skill text | that file | edited: the tick part (`### A tick` to `### What stays`) names none of `start_session`, `SendMessage`, `wake_when_done`, `session-start`; the typed part's two sentences kept; the Never tick item kept |
| same: "AC-3 run file: every field ... named in ADR 0013 decision 4 as its Notes amend it" (589-620) | the run file's fields are documented | documents vs run file | that file | edited in task 1.1, with the fields: a second match for D-14's Note (its pattern in D-14), asserted present, its fields joining `added`, so `items`, `orders`, `wakes` are expected; the helper-conductor match kept |
| same: line 37-38 (the skill runs `run`, `next`, `owner-watch`, ...) | the skill's loop calls | skill text | that file | kept (`next --start-anyway` stays) |
| `guard.test.mjs` "conductedOf: some run file ... holds an object task" (2235) | the conducted predicate of the guard | `conductedOf` | guard | edited (T-36): items non-empty with no end → true; items empty, or ended → false |
| `guard.test.mjs` ask tests (2361-2392), writers (2404-2612) | a tick never asks, writes gates only after record-delegated | `ask`, `writerViolation` | guard | kept; T-32, T-33 add the item cases |
| `guard.test.mjs` frontmatter (1991), ADR list (2346), docs conductor paragraph (2302), README pin (2324) | typed only; the config list; the tick's options; the README's roadmap line | text | guard | kept (none of these texts changes) |
| `change-loop-compozy.test.mjs` 88, 1166 | typed only; the started form's first line | text, `guard.mjs` | that file | kept |
| `change-loop-declared-ends.test.mjs` 205, 324, 415; `stage-models-table.test.mjs` 424 | the tick part's items; the typed part names `` `detail.readiness` and `detail.plan` `` | skill text | those files | kept: `### A tick` is not edited and D-12 keeps the sentence |
| `review-round.test.mjs` 1782 and the `agents` path pins | the review skill's Never and paths | review-change text | that file | kept: `review-change` is not edited (D-12) |
| `tick-gate.test.mjs` "localFacts: ... boarded over every listed run file with a task" (260) | `boarded` counts only a conducted run file | `localFacts` | that file | kept unchanged: its task-null file holds no `items`, so it is not conducted under `isConducted` either (D-1); run alone in task 1.9 after the switch of task 1.1 |
| `roadmap-loop-conductor.test.mjs` train-end tests (985-997, 999-1015), "after helperEnd ... localFacts reads boarded" (1199) | a merged train leaves no boarded change; a boarded change of a task run is boarded | `localFacts` | that file | kept unchanged: task runs, `isConducted` true while the task is recorded |
| `tick-gate.test.mjs` (all) | the tick's prompt hook | `tick-gate.mjs` | that file | kept: not edited (its fixtures, 37 and 378, hold `ended.task` as a string only); T-41 adds the run with items and no task and the ended run with `ended.task` null, both read `no-task` there |
| `roadmap-board.test.mjs` 45, 61, 704-755 | the board of a task run | board | that file | kept; T-37 adds an items run |
| `roadmap-loop-upfront-check.test.mjs` 201, 247, 407-410; `roadmap-named.test.mjs` 600-810 | the run line, the machines setting, named runs | `runCmd` | those files | kept; they assert no action list. `run` now also judges `elsewhere` for ids with no folder through `remoteVerdict`, which reads the fixtures' `gh` and a fetch that fails quietly offline: each file is run alone in task 1.9 |

New tests (`roadmap-loop-sessions.test.mjs` for phase 1, `guard.test.mjs` and the same new file for
phase 2), one per guard and per labelled branch, negatives included:

| Id | What it pins | Function |
|---|---|---|
| T-1 | `readRun` keeps an `items`/`orders`/`wakes` entry only when whole (marker of 16 lowercase hex, `session` string or null, ...); `emptyRun` holds `{}` for each; `ended.task` null kept | `readConductor` |
| T-2 | `isConducted`: task → true; items with `ended` null → true; neither → false; items with `ended` set (an items run `endRun` ended) → false; a run typed again after that end (ended cleared, its queued items kept) → true. `localFacts().boarded`: an items run (no task) with a `boarded` hold → true; the same run after its end → false; a run file with neither task nor items and a `boarded` hold → false; a task run with one → true | `isConducted`, `localFacts` |
| T-3 | two pending items → two `start-session` actions whose `input` has exactly D-3's fields and limits; items recorded with distinct markers; `task` null; no `install-task`; the prompt's three lines | `runCmd`, `itemPromptOf` |
| T-4 | ticked, archived and other-round lines get no action | `runCmd` |
| T-5 | an item whose `after:` is not archived gets a session | `runCmd` |
| T-6 | an item `remoteVerdict` gives `elsewhere`, and one `placed` on another machine, get no action and one `roadmap-no-session-elsewhere` line; nothing is recorded for them | `sessionNeed` |
| T-7 | a run file's task is cleared and named with `roadmap-task-left`; another run file's task is left; `tick` is no roadmap name | `runCmd` |
| T-8 | typed again with `--live`: a session a `--live` names → no action; one no `--live` names, while another is named → a new marker; typed again with neither flag and a recorded session → a new marker (the live flags are the whole answer); refused, lost, never reported, a new line → an action each; typed again after the run's end: `ended` null, the `items`, `orders` and `wakes` entries of an id no longer queued dropped, a queued item's live session kept and its order kept | `sessionNeed`, `runCmd` |
| T-9 | typed again with `--live-unknown`: recorded sessions kept, `roadmap-sessions-kept` once; an unrecorded id still started; negatives: `--live` naming every recorded session → kept with no `roadmap-sessions-kept` line; `--live-unknown` with a `--live` → exit 3 with the run file byte-equal | `sessionNeed`, `runCmd` |
| T-10 | `started` records a session and a refusal; ignores an unknown id and an id already holding a session; a body that is no JSON array (an object, a string, a broken JSON) exits 3 with the run file byte-equal; `run` given `--after task=installed:<id>` exits 3 with nothing written (the kept test 297 holds `--after task=deleted`) | `startedCmd`, `runCmd` |
| T-11 | `item-turn` with another marker → `replaced`, the run file byte-equal | `itemTurnCmd` |
| T-12 | `item-turn` with no order → the waiting line, the run line first, the run file byte-equal, no folder, branch or worktree | `itemTurnCmd` |
| T-13 | ordered, no claim, no hold → claim for `--session`, `claimedAt` set, root printed | `itemTurnCmd` |
| T-14 | a live claim of another session → `claimed`; of this session → the claim again | `itemTurnCmd` |
| T-15 | a hold not ready → `held` with `roadmap-session-paused`; a ready hold → the claim, the hold deleted | `itemTurnCmd` |
| T-16 | a stopping run → `stopping`, no claim | `itemTurnCmd` |
| T-17 | `orderReady`, one test per condition 1 to 8 of D-8 and its negative (train first; stopping; not queued; archived; an archived, skipped, blocked or boarded hold; a ready `delegated` hold; a `place` hold with `heldPlaces` at the places → not ready, below → ready; a live claim of the id; no session; lost session; ordered already; `after:` unmet; load above the limit; start anyway; a live claim fills the place; a pending order fills it; a stale pending order frees it; an `occupied` place with no live claim fills no place for an id with no hold; a claimed change that is also `occupied` fills one place, not two; an order whose id holds a live claim counts once; two ready with one place → one) | `orderReady` |
| T-18 | `wakeDue`, one test per condition of D-9 and its negative (no order; live claim; hold not ready; hold ready; same key twice; `claimedAt` null with the same session; `claimedAt` null after a replaced session; archived; lost) | `wakeDue` |
| T-19 | `conduct`: the order is in the run file before the output; the message is D-7's, its first line a sentence naming the id, no owner's words; a second `conduct` gives no order; the load line (D-6 step 7): a ready item with the load at the limit → no order, `lines` is one `roadmap-held` line naming it with the load and the limit, the run file's `orders` unchanged; negatives: load below the limit → the order and `lines` empty; the item in `run.anyway` → the order and no line; a loaded item whose `after:` is unmet → no order and no line | `conductCmd`, `itemMessageOf` |
| T-20 | `conduct` with a boarded change → the train claim for `--session` in the default run file, one `train` action, no order; negative: a boarded change while another session holds a live train claim → no train claim written, no `train` action, the default run file's `train` byte-equal, and a ready item still ordered | `conductCmd` |
| T-21 | `conduct` with a delegated hold → `record-delegated` of the tick's shape and the `handedAt` mark; `tickCmd` still gives it for a task run (the shared helper) | `sweepAndDelegate` |
| T-22 | `conduct` when every item is archived → `ended` `{ done, task: null }`, `roadmap-ended-done`, no `@run`, and `isConducted` false after it; stopping with no live claim → `stopped` with `roadmap-ended-stopped`; stopping with a live claim → no end; `run stop` of an items run with no live claim → `ended` `{ stopped, task: null }` and the reply `roadmap-ended-stopped` with no task line; `run stop` of an ended items run → `legacyStop`, as an ended task run today; `endRun` on a run with neither task nor items → unchanged, null | `conductCmd`, `runCmd`, `endRun` |
| T-23 | `conduct` sweeps: archived hold, a due github hold dropped | `sweepAndDelegate` |
| T-24 | `lost` marks the session lost, keeps the order, prints `roadmap-no-session-lost`; a typed run starts a new session; `conduct` wakes it, orders nothing; negatives, each with the run file byte-equal and `lost: null`: an unknown id, an item whose `session` is null, an item already lost; a `--change` that is no change id exits 3 | `lostCmd` |
| T-25 | `conduct --roadmap alpha` orders only alpha's items | `conductCmd` |
| T-26 | the nine keys' en texts exactly as D-13 | `MESSAGES` |
| T-27 | the skill: typed part (D-12 items 1 to 8; step 1 pins `run --recorded`, `"linked": true`, `"include_archived": false`, `"limit": 100`, `sessionId`, `"failed"`, `mcp__ccd_session_mgmt__get_session` with `"session_id"`, `live` true, each case that sends a recorded session to the lookup: 100 rows, not a JSON array, the tool errs, does not load, outside the family; and `--live-unknown` only when `get_session` does not load; a negative: no `"limit": 500` and no `list_sessions` input without `"linked": true`), the item part (its calls, `wait`/`claim`, `agents` path, its Never), What stays, Train, Never | skill text |
| T-28 | no output of `run`, `started` or `conduct` names `install-task`, `create_scheduled_task` or a cron (AC-7) | the verbs |
| T-29 | `run --recorded`: prints the recorded sessions (a `session` string, `lost` null) of the named roadmap's run file in key order; omits an entry whose `session` is null and one marked lost; the words `alpha` read `alpha`'s run file, not the default one's; writes nothing (the run file byte-equal; with no run file, none created and an empty list); an unknown roadmap → the `roadmap-unknown` reply with nothing written; no `--session` needed | `runCmd` |
| T-30 | `itemOfMessage`: the started form; with leading notes; a plain first line; a list of text blocks; a malformed marker; a tick envelope → null | `guard.mjs` |
| T-31 | `roadmapRunOf` for an item's session: `{ command: 'roadmap item', stopping, roadmap, item }` after the run line; null without it; the line in a later message → no item | `roadmapRunOf` |
| T-32 | `ask`: refused in an item's session before any run line, and from its agent; allowed in the typed run's session, a plain session, a session whose later message holds the line | `ask` |
| T-33 | writers: an item's session cannot write `approval.md`, an answer file or the standing answers; writes its claimed change's retro proposals; its refusal is a line of `tick-refusals.jsonl` | `writerViolation`, `recordRefusal` |
| T-34 | stop: an item's session with a live claim and no wait → refused once; waiting → allowed; the typed session of an items run → allowed; holding the train claim with no train hold → refused once, then allowed | `roadmapStopDecision` |
| T-35 | hand-off: an item's session with no claim → refused; with a claim → its change's roles only | `roadmapAgentDecision` |
| T-36 | `conductedOf` and `isConducted` agree on the same run files: a task; items with no end; items with an end (both false); neither; a broken file | both |
| T-37 | the phase-2 readers of D-11 on an items run: owner-watch, test-run slots, start anyway, `runFactsOf`, the board; on the same run after its end: owner-watch ends `no-task` (`boarded` is T-2's, task 1.1) | D-11 |
| T-38 | the train pull request, one case per side of the rule: the typed run's session holding the live train claim may open it with two active changes on `main`; a tick's session holding it still may (the kept guard test); while the claim is live, an item's session, a plain session and a stage agent of the holder are refused with `TRAIN_REFUSAL`; an item's session with no live train claim is refused; a plain session with no live claim is judged as before | `guard.mjs` |
| T-39 | the started session's real first message, copied from the probe of task 1.0 (`proof/probe-first-message.txt`, held as a constant: the `<system-reminder>` note, `Background (from the session that started this one):`, the background, `Task:`, the prompt, a blank line and the `Shared notes folder ...` line): `startedTaskOf` returns the prompt's lines, its first element `devkit-roadmap-item: default probe 0123456789abcdef`, and `itemOfMessage` gives `{ roadmap: 'default', change: 'probe', marker: '0123456789abcdef' }` | `guard.mjs` |
| T-41 | `tickReady` (`run-file.mjs`, the rule the hook shares) gives `no-task` on a run with items and no task and on an items run ended with `ended.task` null; `gate()` of `tick-gate.mjs` (exported, line 97) blocks a firing of the project's task whose only run file is such a run, with no model call | `tickReady`, `gate` |
| T-42 | stop while the run is stopping (run word `stop`): the typed run's session holding the live train claim → allowed (the stop wins over the claim, as on the base); no product code change | `roadmapStopDecision` |
| T-40 | the documents: the flow page's `**The item sessions.**` paragraph; the roles line; the README row; ADR 0013's new Note (through the edited followups test) | documents |

`scripts/test-map.json`: `roadmap-loop-sessions.test.mjs` enters `files` of each module it imports
(`roadmap-loop.mjs`, `run-file.mjs`, `change-loop.mjs`, `guard.mjs`, the fixtures modules it uses) and of
`plugins/openspec/skills/devkit/SKILL.md`, the `direct` lists of `roadmap-loop.mjs` and of `run-file.mjs`
(a new `direct` key for the latter, which has none), `files` of `plugins/openspec/hooks/tick-gate.mjs` (T-41), and `slow` when the suite's own rule classes it so;
`roadmap-loop-conductor.test.mjs` and `roadmap-loop-followups.test.mjs` enter `files` of `SKILL.md` and
the conductor test the `direct` list of `run-file.mjs`, so each phase gate runs the tests of the files
it edits. These edits land in the commit that adds the test file (CLAUDE.md).

### D-16 Proof on the host (AC-10)

Two runs on the host before the merge, in a scratch project, `$HOME/devkit-proof/preopen-scratch`,
with a local bare `origin` (`$HOME/devkit-proof/preopen-origin.git`): the probe and the live run, the
second partial; what it left open is the first real run after the merge, designed below.

**The probe (task 1.0), before any code.** It needs no verb of this change: it checks the four host
facts the whole design rests on, so a host that does not wake a session by a message stops the phase
before nine tasks are built on it. On a turn the owner typed in a session of the scratch project (the
coordinator asks the owner for that one typed message), the session calls
`mcp__ccd_session__start_session` once with the input saved beforehand in `proof/probe-input.json`:
D-3's fields and values (`initiation`, `title` `devkit: probe`, `name` `probe-xxxx`, `background`,
`context` `"fresh"`, `use_worktree` false, `model`, `wake_when_done` true, no `effort`, no
`branch_name`) and a `prompt` whose first line has the item form, `devkit-roadmap-item: default probe
0123456789abcdef`, and whose next line reads `This session is a probe of the devkit roadmap run; it
asks nothing: reply with the one line "probe waiting" and end the turn; on any later message, reply
with "probe woken: " and that message's first line, and end the turn.` Recorded as text in
`proof/probe.txt`, one section each: (1) the tool's answer (the session id and `name`); (2) the
started session's first user message from its transcript, copied whole into
`proof/probe-first-message.txt` (T-39 holds it); (3) the turn the starting session gets when the
probe's turn ends (`wake_when_done`), or its absence; (4) one `SendMessage` to the probe (`to` its id, a
one-sentence `message`, a `summary`) and the probe's reply `probe woken: ...`; (5) one
`mcp__ccd_session_mgmt__list_sessions` call with `{ "include_archived": false, "limit": 500 }`, its
JSON as returned, and the probe's row. Stop rule: the start is refused on the typed turn, the answer
has no session id, the first message is not the started form `startedTaskOf` reads, the starting
session gets no turn at the probe's end, the probe takes no turn on the message, or a row lacks
`sessionId` or `state`: the phase stops before task 1.1 and the coordinator is asked; the plan does not
route around it.

The probe ran on 2026-12-06 (`proof/probe.txt`, its input `proof/probe-input.json`). It recorded: (1)
the start accepted on the owner's typed turn, its answer naming `session_id: local_...` and the host's
own name `probe-xxxx-2`; (2) the first message in the started form, copied whole into
`proof/probe-first-message.txt` (its shape in the host facts), `startedTaskOf` returning the prompt's
lines with the marker line first, and the first report `probe waiting`; (3) the starting session woken
when the probe's turn ended (`wake_when_done` took effect); (4) the `SendMessage` delivered, the probe
answering `probe woken: probe order one` and the starting session woken again; (5) the list with `{
"include_archived": false, "limit": 500 }` and no `linked`: 236,553 characters, every session of the
app, saved by the host to a file instead of returned inline, the probe's row holding `sessionId`,
`state` `"working"`, `live` true and `startedBy` the starting session. No condition of the stop rule
held. The one host fact that differed from this design is (5): D-12 step 1 now asks only for the run's
family (`linked` true, `limit` 100) and looks up with `mcp__ccd_session_mgmt__get_session` each
recorded session the list did not show, and `run --recorded` (D-2) names those sessions; the plan was
revised before task 1.1 and goes back to the owner's approval.

**The live run (task 2.6), after the locks and the readers: what was done.** The run was made once
every rule that makes an items run conducted was in (D-10's stop and hand-off rules, D-11's readers,
the guard's item recognition), on 2026-12-06, in the scratch project of task 1.0 with this branch's
packs enabled at project scope from a directory marketplace, a roadmap of two lines `p1` and
`p2 (after: p1)` and one place. It is partial, and `proof/live-run.txt` holds it as text, six
sections: (1) the typed turn started both item sessions at once, each waiting (the run file's `items`,
equal `at`, nothing refused or lost; `p2`'s one waiting line); (2) the order to `p1` by message
(`orders.p1`, no `orders.p2`); `orders.p1.at` (14:10Z) is the order, and its `claimedAt` (22:14Z) is
the later re-claim made when `p1`'s session was woken after the owner's grill answers, not the first
claim; (3) `p1` opened its change with `change-loop.mjs open` and no typed command in its session
(the scratch project's worktree and its `open p1` commit); (4) no scheduled task (`"task": null`);
(5) `p1`'s grill questions asked and answered by the run's session, not the item's session, and the
wake recorded in `wakes.p1` and delivered; (6) it stopped at `p1`'s plan stage because the app did
not read the agents of the project plugin from the directory marketplace, installed after the app
started and still not read after the app restarted (a fresh probe session confirmed it), a host
limit, not a rule of this change. It proves AC-10 as `requirements.md` words it, and on the host
AC-1, AC-2, AC-3, AC-4 and AC-7, and AC-5 in part. Its precondition, a session of the app that loads
the packs' agents, was not met, for the host limit of section (6). The run's session was opened by
the coordinator session on the owner's typed turn, not by a command typed in the scratch project.

**The first real run after the merge (the Workflow follow-up of `tasks.md`).** What the partial run
left open is not proven on the host here: the turn of the run's session started by `p1`'s report and
its `conduct` output, `p1`'s end, the order to `p2` after it, the `get_session` row, and the two
failure paths. The deferral is the owner's decision through his delegation of plan approvals to the
coordinator (`proposal.md`, Deferred live proof); here the unit tests T-8 to T-16, T-18, T-19 and T-24
carry those rules. That run follows this design: a project where the app loads the packs' agents and
a session of the app started after they are installed; recorded as text: the typed commands'
outputs, `list_sessions` before and after, the run file after each step, each item session's first
user message (`p1`'s copied whole into `proof/item-first-message.txt`, and `itemOfMessage` run on it
with `node -e`, its result recorded), `git branch` and `git worktree list` before the order and after
it, the message sent, the turn of the run's session started by `p1`'s report and its `conduct` output,
`p2`'s order after `p1`'s end. The failure paths: (a) a start refused by the host, by calling the tool
on a turn the owner did not type (a background command's end), its words recorded through `started`;
(b) a session that never answers: `p2`'s session closed in the app, the `SendMessage` to it erring,
`lost`, and the owner's second typed command starting one session for `p2` only (AC-6). The
`pr-verifier` copies the probe and the partial live run of task 2.6 into `evidence.md`.

### D-17 Siblings and order

This change's files are listed in `proposal.md`. The sibling `coordination-cleanup` edits coordination
files and documents now; before plan approval the coordinator compares its `tasks.md` with this one's
and states the order in the approval, else ADR 0044 decision 6's default: the second to reach its pull
request merges the base first. Any train change that edits `roadmap-loop.mjs`, `run-file.mjs` or
`guard.mjs` is ordered the same way.

### Alternatives considered

| Option | Why not |
|---|---|
| The item's session polls its files for its order (no message) | A sleeping process per session; ADR 0021 left about 30 stale wait loops; the ADR rejects it |
| The message carries the order itself (no `orders` record) | A lost message would lose the order and its once-only rule; the ADR records the order before the send |
| The guard reads the marker against the run file at every hook call | A file read per hook for a fact the claim already carries; the claim is granted only for the recorded marker (D-10) |
| `use_worktree: true` for each session | It creates a worktree before the order (AC-2), and `open` makes the change's own |
| One `start-session` action per `run` call, the skill looping | More calls on the one turn the host allows starts; the typed turn may end before the last |
| The run's session refuses its own stop while an order is due | The ADR's Context keeps the run's session free of stop refusals for work it does not hold; the turns of D-6 and the review trigger cover a stalled run |
| The review round's Workflow in an item's session | The ADR leaves it to a real run; the partial live run of task 2.6 stopped at `p1`'s plan stage, before any review, so the first real run after the merge shows it; ADR 0008 decision 5's Agent path is the rule for a turn the owner did not type |
| A hook refusing `mcp__ccd_session__start_session` outside the typed turn | The host already refuses it; the skill's Never says it; a hook on an app tool's name is a new seam not proved here |

### Rollback

A revert of the merge restores the scheduled-task run. Run files written by this change keep `items`,
`orders` and `wakes`, which the old `readRun` ignores (unknown fields are dropped); their `task` is
null, so the old typed run installs a task again. Item sessions left open do nothing more (their next
`item-turn` call fails on the old pack, which has no such verb): the owner archives them in the app.

## Implementation plan

Order: the probe on the host (D-16, task 1.0) → run-file data with `endRun`, `localFacts`' `boarded`
and ADR 0013's Note (D-1, D-14's Note) → the verbs (D-2 to D-9) → the skill (D-12) and keys (D-13) → the locks (D-10) → the
readers (D-11) → the live run (D-16, task 2.6) → the other documents (D-14). The live run came after
every rule that makes an items run conducted; it is partial (D-16), and what it left open is the
first real run after the merge (the Workflow follow-up); the probe keeps the early stop on a host
that never wakes a session by a message.

**Per surface.** Hooks (`run-file.mjs`, `roadmap-loop.mjs`, `guard.mjs`, `change-loop.mjs`): D-1 to
D-11, D-13. Skill (`SKILL.md`): D-12. Documents: D-14. No frontend, worker or schema.

**Files.** Create: `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; under the change's folder,
`proof/` (the probe's and the live run's text). Modify: `plugins/openspec/hooks/run-file.mjs`,
`plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/guard.mjs`,
`plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/skills/devkit/SKILL.md`,
`plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, `plugins/openspec/hooks/roadmap-loop.test.mjs`,
`plugins/openspec/hooks/roadmap-loop-followups.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
`scripts/test-map.json`, `docs/openspec-flow.md`, `docs/roles.md`, `plugins/openspec/README.md`,
`docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`, `openspec/specs/roadmap-conductor/spec.md`
(Purpose). Delete: none.

**Estimate.** Optimistic 25.5 h, likely 36 h (the table's sum), pessimistic 52.5 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| D-16 probe on the host (task 1.0) | 1 | Integration | HIGH |
| D-1 run-file fields, `isConducted` with its end test, `endRun`, `localFacts`' `boarded`, exports (`holdReady`, `trainReady`), ADR 0013's Note and the followups edit, T-1, T-2 | 2.5 | Core | LOW |
| D-2, D-3, D-4 `run`, `run --recorded`, `started`, `sessionNeed`, `itemPromptOf`, T-3 to T-10, T-28, T-29 | 5.5 | Core | MEDIUM |
| D-5 `item-turn`, T-11 to T-16 | 3 | Core | MEDIUM |
| D-6 to D-9 `conduct`, `orderReady`, `wakeDue`, `lost`, the shared sweep helper, T-17 to T-25 | 6 | Core | MEDIUM |
| D-13 keys, T-26 | 1 | Core | LOW |
| D-12 skill text, T-27, the conductor/followups/roadmap-loop test edits of D-15 | 4 | Core | MEDIUM |
| Test map (D-15) | 0.5 | Testing | LOW |
| D-10 locks, T-30 to T-36, T-38, T-39 | 4 | Core | MEDIUM |
| D-11 readers, T-37, T-41 | 2 | Core | LOW |
| D-16 live run, partial, sections 1 to 6 (task 2.6; the rest and the failure paths are the post-merge run) | 4 | Integration | HIGH |
| D-14 documents, T-40 | 1.5 | Documentation | LOW |
| Validation, evidence, train-head row | 1 | Testing | LOW |

**Assumptions** (where the plan breaks if the host differs; the source of each):

- `start_session` accepts D-3's input on the owner's typed turn in the desktop app and returns the
  session's `local_...` id and a short `name` (the coordinator's brief; the probe of task 1.0, then
  the partial live run of task 2.6, section 1).
- The started session's first message is the started form `startedTaskOf` reads, its task the prompt
  (ADR 0014 decision 4; `guard.mjs` `STARTED_BY_SESSION`); the probe of task 1.0, held in T-39. The
  partial live run of task 2.6 did not record an item session's first message
  (`proof/item-first-message.txt`); the first real run after the merge does.
- `SendMessage` reaches a session that ended its turn and starts a turn there (the coordinator's brief;
  the ADR's Consequences name it as unproven; the probe of task 1.0, then the partial live run of task
  2.6, sections 2 to 5).
- `wake_when_done: true` gives the run's session a turn when the item session's turn ends (ADR 0014
  decision 2's reports; the probe of task 1.0; with the product's `conduct`, the first real run after
  the merge, since the partial live run of task 2.6 did not record it).
- `mcp__ccd_session_mgmt__list_sessions` with `linked` true returns, inline, a JSON array of the
  calling session's family, rows with `sessionId` and `state`, an archived session only with
  `include_archived` true; `mcp__ccd_session_mgmt__get_session` returns one row with `state` and `live`
  (the probe of task 1.0, `proof/probe.txt` section 5, and the coordinator's brief after it; D-12 step
  1 reads a list of 100 rows as cut and looks up every recorded session the list did not show).
  `get_session` was not called on the host here: its row is the first real run after the merge, and
  until then the marker keeps a second session inert (D-5 rule 1).
- `CLAUDE_CODE_SESSION_ID` in an item session's Bash equals its hooks' `session_id` (`sessionTranscript`
  of `guard.mjs` relies on it).
- The model's family name is a value `start_session`'s `model` accepts (the probe of task 1.0).

**Dependencies.** ADR [roadmap-run-preopens-sessions] (`decisions.md`); the run file per roadmap of
ADR 0039 (on `main`); the tick's drive (`helperNext`, `helperEnd`, `precheck`) of ADR 0044 (on `main`).

## Risks / Trade-offs

| Risk | P × I | Mitigation |
|---|---|---|
| The host gives the run's session no turn on an item session's report, or a session no turn on a message, so ready items wait | MEDIUM × HIGH | The probe of task 1.0 checked both before any code; its stop rule sent any other host behaviour to the coordinator; the partial live run of task 2.6 showed a session taking a turn on the order and on a wake, and the first real run after the merge shows a report's turn with `conduct`; the turns (c), (d) and the owner's turns remain |
| The host's session list misses an open recorded session (a list cut at 100 rows, an answer too long to return inline, no JSON array, a tool that errs, a run typed again from another session), so a second session is started | LOW × MEDIUM | The probe of task 1.0 recorded the list's answer and its overflow without `linked`; D-12 step 1 asks for the family only (`linked` true, `limit` 100) and looks up each recorded session the list did not show with `get_session`, `--live-unknown` only when that tool does not load; the marker makes a second session inert (D-5 rule 1) |
| The app caps open sessions and refuses some starts of a long roadmap | MEDIUM × MEDIUM | Each refusal is recorded with the host's words and listed; typing again later starts only the missing ones (D-2) |
| A start succeeded but was never reported (the turn ended between the tool and `started`), so typing again starts a second session | LOW × MEDIUM | The marker: only the recorded one drives (D-5 rule 1); the other prints one line and does nothing |
| A message is lost or the session is closed | MEDIUM × LOW | The order is in the run file; `lost` lists the item; typing again starts a session that goes on from the files (D-9) |
| The model of the run's session skips `conduct` on a turn | MEDIUM × MEDIUM | The skill's step 7; the next turn's `conduct` catches up (orders are computed from files); the ADR's review trigger names a ready item with no order across two turns |
| An item's session acts before its order | LOW × HIGH | `item-turn` writes nothing without an order (T-12); the item part's Never; the locks refuse its hand-offs with no claim (T-35) |
| A task left by an earlier run keeps ticking items of another roadmap | LOW × MEDIUM | A typed run clears its own file's task and names it for deletion (D-2); ticks claim only items of a run file with a task |
| The load is at the limit when the last item session reports, so a ready item waits with no turn of the run's session due | MEDIUM × LOW | `conduct` says the held item with the load and the limit (D-6 step 7) and the owner may say to start anyway; the owner's next message, the watch's end or a report runs `conduct` again (T-19) |
| The tests that iterate the message table or the run file's fields break on the new keys and fields | HIGH × LOW | D-13's key rules; D-15's edits of the followups test and the Note of D-14 |

## Open Questions

None that changes the specs, the approach or the tasks: the four points the ADR leaves to the plan are
decided in D-3, D-6, D-10 and D-12; the probe of task 1.0 checked what the host must do before any
code, and the partial live run of task 2.6 showed sections 1 to 6 of D-16 with the product. The
failure paths (a) and (b), the order to `p2`, `p1`'s end and the `get_session` row are the first real
run after the merge (the Workflow follow-up), by the owner's decision (`proposal.md`, Deferred live
proof), with T-8 to T-16, T-18, T-19 and T-24 covering them here.
