# Design

Change: `session-titles-show-stage` · Date: 2026-12-12 · Owner: the coordinator, for the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [tasks.md](tasks.md), [decisions.md](decisions.md);
the record `docs/adr/session-titles-show-stage.md`, cited `ADR [session-titles-show-stage]`, decisions 1 to 11).
Plan base: the branch at `24de934c` (`main` at `5728575d`). Script: `devkit-lite` (this file is the plan's how;
the script tracks no design stage). D-n are the decisions below, T-n the tests, E-n the edits of existing
tests, R-n the real runs.

## Context

- `sessionTitle(icon, id, stateIcon)` (`plugins/openspec/hooks/change-loop.mjs`) builds the state's title;
  `changeState` stores it as `state.title`, and `nextAction` copies it into `action.sessionTitle` when it
  is not null. Nothing outside the hooks reads `sessionTitle`: no skill, agent, kit file or doc names it
  (searched with `grep -rn sessionTitle plugins docs .compozy scripts`), and no skill renames a session.
- `roadmap-loop.mjs`: `sessionDecide`'s held action sets `sessionTitle: state.title`; its merge-base action
  copies `a.sessionTitle`; `helperEnd` strips `sessionTitle` from a held action and from every action that
  is not an end, and keeps it on the ends; `startInputOf` gives the host `title: devkit: <id>`;
  `startedCmd` records each item's session; `conductCmd` sweeps, ends, dispatches the train, orders and
  wakes. An item's session drives its change through `helper-next` (the skill's "An item's session" part).
- The machine: `open` writes `x-devkit-machine: <machine ?? thisMachine()>` in the change's
  `.openspec.yaml`; a change placed on another machine is opened with `--machine <host>`, the `host` of the
  run's `machines` setting; `parseClaim` reads it. `thisMachine()` is the hostname up to its first dot.
- The Jira key: `recordedTask(readRequirements(...))` in `nextAction`; `taskIdPrefix(key)` in
  `plugins/openspec/hooks/jira-task.mjs`.
- The pull request: `nextAction`'s `deliveredPr` (`buildReport(...).pr`, the change's own pull request,
  or its archive's on the archive branch); the boarded end's `params.number` is the same number; the
  `on-train` and `wait-train` ends carry only `params.what: 'train'`.

## Decisions

### D-1 One title, built in one place (ADR [session-titles-show-stage] decisions 2 to 7)

New exports of `plugins/openspec/hooks/change-loop.mjs`, placed right after `sessionTitle`, which stays
unchanged (it still builds `state.title`):

- `TITLE_MARK = Object.freeze({ working: '🏃', waiting: '💤', person: '🙋', train: '🚂', done: '🏁' })`.
- `TITLE_SEPARATOR = ' · '` (a space, U+00B7, a space) and `TITLE_MAX = 59`.
- `stageWordOf(stage)`: the word code of a stage id, from this table, else `null`:
  `open`, `requirements` → `request`; `mockup`, `decisions`, `proposal`, `specs`, `design`, `tasks`,
  `readiness`, `approval` → `plan`; `implementation` → `build`; `unit-tests`, `e2e-tests`, `evidence` →
  `tests`; `review` → `review`; `delivery` → `delivery`; `retro` → `archiving`.
- `sessionTitleOf({ mark, machine, stage, number = null, key = null, id, lang })`, pure: the parts are
  `${mark} ${machine}`; then, when `stageWordOf(stage)` is not null, `render(lang, 'title-stage.<word>')`
  followed by ` #<number>` when `number` is a positive integer; then `key` when it is a string; then the
  rest of the id (D-4). The parts are joined with `TITLE_SEPARATOR`. A rest that is empty is left out
  with its separator. The joined string is cut to its first `TITLE_MAX` code points (`[...s]`), and a cut
  that ends in spaces or middle dots loses them (`/[ ·]+$/u`). Pure, no I/O.
- `titleMarkOf(state, { merged = false } = {})`, pure, the first row that matches (`state` is a
  `changeState` result):

  | Row | When | Mark |
  |---|---|---|
  | M1 | `state.state === 'archived'` | `done` |
  | M2 | `waiting-for-owner` with `reason.code === 'waiting-train'`, or `waiting-on-github` with `reason.code === 'train'` | `train` |
  | M3 | `running` with `reason.code` one of `held-place`, `held-load`, `held-after`, `ready` (ready for a session to go on: a reason only the run's facts give, as the board reads them, never `nextAction` alone); or `blocked` with `reason.code === 'no-place'` | `waiting` |
  | M4 | `waiting-for-owner` or `blocked` (any other reason) | `person` |
  | M5 | `merged` is true | `done` |
  | M6 | anything else (`running`, `waiting-on-github`) | `working` |

- `withMark(title, mark)`: a string title with its first code point replaced by `mark`, the rest kept as
  it is; `null` for anything that is not a non-empty string.
- `changeSessionTitle(action, { machine, key = null, number = null, archiving = false }, lang)`, pure: with
  `state = action.state`, `merged = archiving || state.stage === 'retro' || action.step === 'tag-release'`,
  `mark = TITLE_MARK[titleMarkOf(state, { merged })]`, the stage `'retro'` when `state.state` is
  `archived` and `state.stage` otherwise, the number only when the mark is `train`; returns
  `sessionTitleOf({ mark, machine, stage, number, key, id: action.change, lang })`.
- `claimMachineOf(dir)`: `parseClaim` of `<dir>/.openspec.yaml`'s text, its `machine`, else `thisMachine()`
  (a missing or unreadable file, or a value `parseClaim` refuses, reads as no machine). Not exported.

Why one place: the change loop and the roadmap loop both need the form (the change's own title, the
held title, the start title, the archived title); every one of them goes through `sessionTitleOf`.

### D-2 `nextAction` gives the new title (AC-1 to AC-5, AC-8)

In `nextAction`, the two lines after `action.state = changeState(action, null, { lang })`:

- the `task` read (`recordedTask(readRequirements({ root: found.root, id }))`) moves up, above the title,
  unchanged, and the `if (task)` block below keeps using it;
- `if (action.state.title !== null) action.sessionTitle = action.state.title;` becomes
  `action.sessionTitle = changeSessionTitle(action, { machine: claimMachineOf(dir), key: task?.key ?? null,
  number: deliveredPr?.number ?? action.params?.number ?? null, archiving }, normalizeLang(lang));`.

`sessionTitle` keeps its place in the action's keys (right after `state`) and is now always present.
`action.state` and `action.icon` do not change. No other caller of `changeState` changes.

### D-3 The seven message keys (ADR decision 3)

Added to `MESSAGES.en` and `MESSAGES['pt-BR']` of `change-loop.mjs`, next to each other, after the
`what.*` keys of each table. No existing key is changed. The sibling `board-next-tick-wording` edits this
table now; these seven keys are the whole of this change's edit of it.

| Key | en | pt-BR |
|---|---|---|
| `title-stage.request` | `request` | `pedido` |
| `title-stage.plan` | `plan` | `plano` |
| `title-stage.build` | `build` | `implementação` |
| `title-stage.tests` | `tests` | `testes` |
| `title-stage.review` | `review` | `revisão` |
| `title-stage.delivery` | `delivery` | `entrega` |
| `title-stage.archiving` | `archiving` | `arquivando` |

The pt-BR words are written precomposed (NFC), each `ç`, `ã` one code point. Every pair differs, so the
translation check of `change-loop-next.test.mjs` (`EXEMPT_EQUAL`) needs no entry.

### D-4 The task key (ADR decision 6, AC-3)

`sessionTitleOf`'s rest of the id: when `key` is a string and `prefix = taskIdPrefix(key)`, the id less
`${prefix}-` when it starts with it; the empty string when the id equals `prefix`; the whole id otherwise.
With no key, the whole id.

### D-5 The machine (ADR decision 5, AC-5)

`claimMachineOf(dir)` of D-1. The run's `machines` setting is not read: a change placed on another machine
was opened with `--machine <host>` of that setting, so its claim already names that host; a change opened
here names this machine. No test, fixture or proof file holds a real hostname: tests write made-up claim
names (`box-a`, `box-b`) or compare with `thisMachine()` computed at run time, and the real-run proofs
write `<this-machine>` in place of this machine's name.

### D-6 The run file's `titles` (ADR decisions 9 and 10)

`plugins/openspec/hooks/run-file.mjs`:

- `emptyRun()` gains `titles: {}` right after `wakes: {}`, under the item sessions' comment, which names it.
- `readSessions` reads `titles { <id>: { session, title, at } }`: an entry is kept only when the id is a
  change id and `session`, `title` and `at` are strings; its comment line names the shape.
- `giveTitle(run, id, session, title, now)`: records `run.titles[id] = { session, title, at: now }` and
  returns true, unless `session` or `title` is not a string or the record already holds that session and
  that title (then false, nothing written). Mutates `run`; no I/O.
- `renamesDue(run, titleOf, now = Date.now())`: for each id of `run.items`, in its order, whose session is
  live (a string, `lost` null), whose `titles` record names that same session, and whose claim is not live,
  calls `titleOf(id)`; when it gives a string that differs from the record's title, the id is due:
  `[{ id, to: <session>, title }]`. No I/O.

`OUTLIVES` (`change-loop.mjs`) gains `'titles'` after `'wakes'`, so a run typed again keeps them.

### D-7 The item session's start title (ADR decision 10)

`roadmap-loop.mjs`: a function `waitingTitleOf(id, lang)` = `sessionTitleOf({ mark: TITLE_MARK.waiting,
machine: thisMachine(), stage: 'open', id, lang })` (an item's session runs on this machine, ADR 0054
decision 8). `startInputOf` gives `title: waitingTitleOf(id, lang)` in place of `` `devkit: ${id}`.slice(0, 59) ``;
the input's keys and their order are unchanged. `startedCmd`, for each session it records, calls
`giveTitle(run, id, session, waitingTitleOf(id, lang), now)` (`now` the call's ISO time); a refused start
records no title.

### D-8 The held title (AC-2)

`sessionDecide`'s `held`: `sessionTitle: withMark(a.sessionTitle, TITLE_MARK.waiting)` in place of
`sessionTitle: state.title`; `state` and `icon` stay as they are. The merge-base action keeps
`a.sessionTitle`.

### D-9 `helper-next` gives the title only to the item's own session (ADR decision 8, AC-6, AC-7)

The two ids of an item's session differ: `run.items[id].session` is the `local_...` id the host's
`start_session` answered (recorded by `started`), while the session itself passes
`--session "$CLAUDE_CODE_SESSION_ID"`, a UUID, to `item-turn` and `helper-next` (`itemPromptOf`,
`itemMessageOf`; the skill's "An item's session" part). `item-turn` knows the session by the marker and the
order, then records `run.claims[id] = { session: <the UUID> }`. So `helper-next` knows the item's own
session by its live claim and its order, never by comparing with `run.items[id].session`.

In `helperNext`, inside its `updateRun` callback, first of all (before any branch, since `helperEnd`
releases the claim on an end): `mine = typeof session === 'string' && liveClaim(run.claims[id], Date.parse(now))
&& run.claims[id]?.session === session && Object.hasOwn(run.orders, id) && typeof run.items[id]?.session === 'string' && run.items[id].lost ===
null`. The title to give is the `sessionTitle` of the action before `helperEnd` (the `mergeGate` result on
the main branch; none on the stand-in, opening and stopping branches). After `printed` is set on every
branch, `printed = titledForItem(run, id, printed, { mine, title, now })`, a new function of
`roadmap-loop.mjs`: it drops `sessionTitle` from `printed`, then, when `mine` is true and `giveTitle(run,
id, run.items[id].session, title, now)` recorded a new title, puts `sessionTitle: title` back. The record
is kept under the item's `local_...` id, the one `conduct`'s renames go to (D-10), so one record serves
the session's own renames (`self`) and the run's.

A tick's session (ADR 0044: a task run has no items and no orders), a session whose claim is not the
item's, an item whose session is lost, and an item's session whose title did not change get no
`sessionTitle`. A lone `/devkit change` session is not concerned: it calls `change-loop.mjs next`, whose
action always carries `sessionTitle` (D-2), holds no claim of a run file, and compares the title with the
last one it set itself (D-11, S-1).

### D-10 `conduct` renames the idle item sessions (ADR decision 9, AC-7)

In `conductCmd`, right after `sweepAndDelegate` returns and before `if (delegated) { ... }`, from a fresh
`readRun(file)`, so that a turn that records a delegated gate gives its renames too (they come before the
`record-delegated` action), and before step 3 (the end):

- `actionOf(id)`: `nextAction(ctx.cwd, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh })`,
  memoized per id for the call, `null` when it throws; the sweep's `waiting` uses the same memo.
- `titleOf(id)`, by the item's hold first, then its order:
  1. an id in `factsOf(run).archived`, or held `archived` or `skipped`: `sessionTitleOf({ mark:
     TITLE_MARK.done, machine: thisMachine(), stage: 'retro', id, lang })`;
  2. held `github` or `boarded`: `actionOf(id)?.sessionTitle ?? null`;
  3. held `blocked` with `params.why` `train-red` or `live-docs-red`: `withMark(run.titles[id]?.title,
     TITLE_MARK.person)`, the recorded title with 🙋 first. These two holds are written outside the item's
     own drive while its session idles: `train-red` by the train's session when a train leaves the change
     red (`trainEndCmd`, the `whys[i] === 'red'` branch), `live-docs-red` by `live-check`, which also deletes
     the claim, so no later `helper-next` turn of the item gives the title;
  4. held for any other kind or reason (`owner`, `place`, `load`, `after`, `delegated`, `escalated`,
     `elsewhere`, any other `blocked`): `null`. Each of these is written on the item's own drive, which gets
     the held or ended title on that same turn (D-9: `helperEnd` writes `place`, `load`, `after`,
     `escalated` and `blocked`; the drive's `request` and `owner-wait` write `owner` and `delegated` right
     after the `helper-next` end that gave 🙋), or, for `elsewhere`, by the claim sweep for a change with no
     folder here that another machine holds, before this run ordered it, so its session here, if any,
     still shows its true 💤 start title;
  5. no hold and no order (`!Object.hasOwn(run.orders, id)`): `waitingTitleOf(id, lang)`;
  6. otherwise `null`. An ordered item with no hold and no live claim is woken by the same turn's
     `wakeDue` (step 6), and its session gives itself the title on that turn's `helper-next`: this is how
     a change a train merged (the train's `merged` branch deletes every `boarded` hold) leaves 🚂 for 🏁.

  Every hold writer of `roadmap-loop.mjs` was read for this list (each `run.holds[id] = ...` line):
  `archived` and the `github` recheck (the sweep), `elsewhere` (the claim sweep), the `helperEnd` kinds,
  `delegated` and `owner` (`request`), `owner` (`owner-wait`), `blocked` `train-red` (the train's end),
  `blocked` `live-docs-red` (`live-check`), `skipped` (row 1).
- When `renamesDue(run, titleOf, at)` is not empty: `updateRun(file, (cur) => { for each due of
  renamesDue(cur, titleOf, at): giveTitle(cur, due.id, due.to, due.title, now) and keep it })`, then one
  action per kept rename, in that order: `{ kind: 'rename', change: <id>, to: <session>, title }`.

The renames are thus recorded before they are printed, printed before the delegated action, the end, the
train, the orders and the wake-ups, and given on the turn that records the run's end too. A run with a task
and no items, an item with no recorded title (a session an earlier release started), a lost session, a
record naming another session, a live claim, and every hold of row 4 give none.

A rename never goes to the run's own session, by construction rather than by a check: `to` is always
`run.items[id].session`, a `local_...` id the host gave for a session the run's session started, and the
run's session is the owner's typed session, which no `start_session` answered. `conduct --session` takes
`$CLAUDE_CODE_SESSION_ID`, a UUID, so a comparison with it would never match and is not made. R2 relies on
the same fact the other way round: it writes the conducting session's own `local_...` id as an item's
session in a scratch run file, which a real run never does, and the rename goes to it because nothing
compares.

### D-11 The skill (ADR decision 8, AC-6)

`plugins/openspec/skills/devkit/SKILL.md`, three edits, no heading added:

- S-1, `## Loop`: a new paragraph right after the paragraph that begins "An action whose `baseFetch.ok`
  is false", exactly:

  > The session's title: when an action carries a `sessionTitle` that differs from the last title this session set or tried to set, set it once with the app's `mcp__ccd_session_mgmt__set_session_title`, `{ "session_id": "self", "title": "<the sessionTitle, exactly>" }`, loading the tool first with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`. When the tool does not load, errs or is refused (the person renamed the session by hand), say nothing about it and do not call it again for that title. Only the main session sets it, never a subagent; an action with no `sessionTitle` changes nothing.

- S-2, `### An item's session`, the `claim` bullet: one sentence appended at its end, exactly:
  "The session's title is set as the `## Loop` part of this file says, for each `sessionTitle` that
  `helper-next` prints: it prints one only to the item's own session, and only when the title changed."
- S-3, `### The typed command`, step 5: after "`train` as "A tick" step 3, in this session;" the words
  "`rename` with `mcp__ccd_session_mgmt__set_session_title`, `{ "session_id": "<to>", "title": "<title>" }`
  exactly as given, loaded with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`,
  one call per action, saying nothing and calling nothing again for that action when the tool does not
  load, errs or is refused;" are inserted; and "the run neither closes them nor names them (no host tool
  closes a session)" becomes "the run does not close them (no host tool closes a session) and renames them
  only through `rename` actions".

The tick part, the Train part, the CompozyOS part and the Project part are not edited: those sessions set
no title.

### D-12 The documents (ADR decisions 1 to 11)

- `docs/openspec-flow.md`, the paragraph that starts `**A session per change.**`: its text after the bold
  words is replaced by the text below, in which the two links are written in code spans here only, so this
  plan file holds no link that resolves from `docs/` alone; on the page they are plain Markdown links: "A roadmap run gives each item a session of the app, started on your typed
  `/devkit roadmap` (`[ADR 0054](adr/0054-roadmap-run-preopens-sessions.md)`), and a `/devkit change` you
  run yourself is a session too. Each such session carries the title
  `<mark> <machine> · <stage> · <change id>` (ADR [session-titles-show-stage], `[its record](adr/session-titles-show-stage.md)`): 🏃 at work, a
  wait on the checks or the merge included; 💤 waiting for a place, the load, a dependency or its order;
  🙋 waiting for you or blocked; 🚂 boarded or on a train, with ` #<pull request>` after the stage; 🏁
  merged or archived. The machine is the one its claim names, the stage one of `request`, `plan`, `build`,
  `tests`, `review`, `delivery` and `archiving` in your language, and a change opened from a Jira task has
  the key after the stage and the id less the key's prefix; a title holds at most 59 code points, the end
  of the id cut first. The session sets its own title when it changes, once per new title, and says nothing
  when the app has no tool for it or refuses (a title you set by hand is asked about once); the run's
  session renames an item's session that sits idle while its change moves (boarded, merged by a train,
  archived). The board, `change-loop.mjs state`, the status line and the panels keep the state's own
  title, the stage icon and the id, ❓ requirements, 📝 plan, 🛠️ code, 🔍 review, 🚀 delivery, 📦 archive,
  with the state icon first while the change is stopped (🙋, ⏳ or ⛔), as `🙋 📝 feat`. The board says of a change of a run of item sessions that it goes on in its own session, or that it has none and
  typing `/devkit roadmap` again, or `/devkit roadmap <name>` for a named roadmap, starts one. A session you
  close is not restarted by anything; `/devkit change` resumes it anywhere."
- `docs/openspec-flow.md`, the paragraph `**The run file.**`: "the orders (`orders`), the wake-ups
  (`wakes`) and the end (`ended`)" becomes "the orders (`orders`), the wake-ups (`wakes`), the last title
  given to each item's session (`titles`) and the end (`ended`)".
- Five accepted records get one Context Note each and one `- Amended by ADR [session-titles-show-stage]
  (session-titles-show-stage.md)` header line (after the record's last `- Amended by` line, or after
  `- Status:` when it has none); no decision text is edited. Each Note is the first paragraph after
  `## Context` and its blank line, except ADR 0013's, which goes right after its line that begins
  `Note (roadmap-run-preopens-sessions,`, a blank line between:
  - ADR 0013: "Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage]
    (session-titles-show-stage.md) decision 9 adds the field `titles` to each roadmap's run file, and
    removes none." (one line, as the test of E-9 reads it)
  - ADR 0014: "Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage]
    (session-titles-show-stage.md) amends decision 3, as ADR 0017 and ADR 0020 amended it: a change
    session's title is `<mark> <machine> · <stage> · <change id>`, with no stage icon; the stage icons stay
    those of the state's own title, which the board shows. Decisions 1, 2 and 4 to 6 are unchanged."
  - ADR 0017: "Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage]
    (session-titles-show-stage.md) amends decision 4: its form is the state's own title (`state.title`),
    which the board, the state command, the status line and the panels show; the title a session is given
    is that record's `<mark> <machine> · <stage> · <change id>`. Decisions 1 to 3 are unchanged."
  - ADR 0020: "Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage]
    (session-titles-show-stage.md) amends decision 8 for the title a session is given: a change waiting
    for a place carries the waiting mark 💤 and its stage word; the state's own title stays `⏳ <id>`. The
    other decisions are unchanged."
  - ADR 0054: "Note (session-titles-show-stage, 2026-12-12): ADR [session-titles-show-stage]
    (session-titles-show-stage.md) amends decision 7: the run's session's turns also print a `rename` for
    each idle item session whose title moved, and the start of an item's session gives the waiting title in
    place of `devkit: <id>`; an item's session sets its own title again. The other decisions are unchanged."

## Alternatives considered

The record's table holds them (ADR [session-titles-show-stage], "Alternatives considered"). Two more,
of the plan only: a new test file for the title (rejected: it needs `scripts/test-map.json` entries for
three sources, while the existing files already hold the fixtures the tests need); the title built in
`changeState` (rejected: `changeState` has no claim, task or pull request, and every reader of the state
would pay for it).

## Test table

Every new test's name starts `session-titles T<n>`. The new tests of phase 1 go into
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` (after the test `change-state AC-7 next:
every action carries its state ...`), T13 into `plugins/openspec/hooks/delivery-train-boarding.test.mjs`;
those of phase 2 and T25 to T26 into `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`. `M` below is
`thisMachine()` imported from `change-loop.mjs`. Each row says which variants it asserts; a row naming
several asserts each.

| Test | What it asserts | AC, variants |
|---|---|---|
| T1 | `sessionTitleOf` gives `🏃 box-a · plan · feat` with `lang` `en` and `🏃 box-a · plano · feat` with `pt-BR`; the separator is U+00B7 between spaces | AC-1: the form; both languages |
| T2 | for every stage id of the `devkit` and `devkit-lite` flows, `stageWordOf` is D-1's word and the rendered word is D-3's in each language; `stageWordOf` of `nope`, `null` and a `devkit-project` stage (`business`) is `null`, and a title with such a stage is `🏃 box-a · feat` | AC-1: each of the seven words, both languages, no stage |
| T3 | `titleMarkOf` on one `changeState`-shaped state per row: M1 archived; M2 `waiting-train` and github `train`; M3 `held-place`, `held-load`, `held-after`, `ready`, blocked `no-place`; M4 `grill`, `waiting-approval`, `waiting-budget`, `waiting-pause`, `waiting-merge`, `waiting-draft`, blocked `tests-red`, blocked `held`; M5 `running` with `merged`; M6 `running` with no reason, github `checks`, github `merge`, github `silent` | AC-2: each state of answer 5 |
| T4 | precedence: blocked with `merged` is 🙋; `waiting-train` with `merged` is 🚂; archived with `merged: false` is 🏁; `held-place` with `merged` is 💤 | AC-2: the order of the rows |
| T5 | `changeSessionTitle` of a boarded end (`decide`'s `waiting-train`, as the conductor test builds it) with `number: 12` is `🚂 box-a · delivery #12 · feat`; an on-train end (github `train`) with 12 is the same; with no number `🚂 box-a · delivery · feat`; a `working` action given `number: 12` has no `#` | AC-2: `#<n>` on the train marks only |
| T6 | `changeSessionTitle` of a `retro` session action, of a `tag-release` delivery action and of any action with `archiving: true` is 🏁 (`archiving` word for retro, `delivery` for the tag); an archived end is `🏁 box-a · archiving · feat` | AC-2: merged and archived |
| T7 | the key: `PROJ-482` with id `proj-482-add-login` gives `🏃 box-a · plan · PROJ-482 · add-login` and the text holds `PROJ-482` once and `proj-482` never; `MY_APP-7` with `my-app-7-fix` gives `· MY_APP-7 · fix`; id `proj-482` alone gives a title ending `· PROJ-482`; id `other-name` with key `PROJ-482` keeps `other-name` whole | AC-3: each id shape |
| T8 | the cut: a 70-character id gives 59 code points starting with the whole part before the id; a title of exactly 59 is not cut and one of 60 is cut to 59; with a key and with `#12` the part before the id stays whole; a 50-character machine name puts the cut inside the part before the id, and the title does not end in a space or `·` | AC-4: each case |
| T9 | `withMark('🏃 box-a · build · feat', '💤')` is `💤 box-a · build · feat`; `withMark(undefined, '💤')`, `withMark('', '💤')` and `withMark(3, '💤')` are `null` | AC-2: the held form |
| T10 | `next` (fixtures `planChange` and the archived root of the AC-7 next test) gives: the grill `🙋 M · request · feat`, a plan stage `🏃 M · plan · feat`, the approval `🙋 M · plan · feat`, the previous script `🙋 M · feat`, archived `🏁 M · archiving · feat`; and each `action.state.title` is the one the AC-7 next test pins (`🙋 ❓ feat`, `📝 feat`, `🙋 📝 feat`, `⛔ feat`, `📦 feat`) | AC-1, AC-2, AC-5 (no claim), AC-8: `next` |
| T11 | `next` with `--lang pt-BR` on the plan-stage fixture gives `🏃 M · plano · feat` | AC-1: the call's language |
| T12 | the machine: `.openspec.yaml` with `x-devkit-machine: box-a` gives `box-a`; with `x-devkit-machine: box-b` and `x-devkit-places: 1` (a change placed on another machine) gives `box-b`; with `x-devkit-machine: "bad name!"` gives `M` | AC-5: claim here, placed elsewhere, unreadable claim |
| T13 | `nextAction` on the boarded change of the test `delivery-train AC-2: a change approved at its head is boarded ...` (its `project()` and `addChange(p, 'feat')`) ends `waiting-train` with `sessionTitle` `🚂 <its claim> · delivery #<its number> · feat` | AC-2: `#<n>` through `next` |
| T14 | `next` on the plan-stage fixture whose `requirements.md` `## Request` starts `Jira: PROJ-482 https://example.atlassian.net/browse/PROJ-482`, the change named `proj-482-add-login`, gives `🏃 M · plan · PROJ-482 · add-login` | AC-3: through `next` |
| T15 | `emptyRun().titles` is `{}`; `readRun` keeps a whole `titles` entry and drops one with a number title, one with no `at`, one under `../d` and one that is a string; `OUTLIVES` includes `titles` | AC-7: the record |
| T16 | `run` gives each `start-session` input `title` `💤 M · request · <id>` (en) and `· pedido ·` (pt-BR), and the input's keys are unchanged | AC-1, AC-5: the start title |
| T17 | `started` records `titles.a = { session: 'local_a', title: '💤 M · request · a', at }` for a started session and nothing for a refused one | AC-7: the record at the start |
| T18 | an items run whose item `a` has `items.a.session` `local_a`, an order, at its plan stage, and a live claim `{ session: '7f3c2a10-0000-4000-8000-00000000000a' }`: `helper-next --change a --session 7f3c2a10-0000-4000-8000-00000000000a` prints `sessionTitle` `🏃 M · plan · a` and records `titles.a` under `local_a`; a second call at the same stage prints none and keeps the record; `--session local_a` (the `local_` id, not the claim's) prints none and records nothing; `--session T1` with `T1`'s own claim on a run with no order for `a` prints none; with `items.a.lost` set the claim's session prints none; with the claim's heartbeat older than the stale time the claim's session prints none | AC-6: the item's session by its live claim and order, both id forms, a stale claim; AC-7: once per title |
| T19 | `conduct` on an items run with `titles` recorded: `a` with no order and no hold and a recorded `devkit: a` gives `{ kind: 'rename', change: 'a', to: 'local_a', title: '💤 M · request · a' }`; `c` archived gives `🏁 M · archiving · c`; `s` held `skipped` gives `🏁 M · archiving · s`; `g`, ordered, held `github`, at its plan stage, gives `🏃 M · plan · g`; `b`, ordered, held `boarded`, gives a title equal to the `sessionTitle` that a `change-loop.mjs next --change b` call on the same fixture prints, the test making that call; `r`, ordered, held `blocked` with `why` `train-red`, its recorded title `🚂 M · delivery #12 · r`, gives `🙋 M · delivery #12 · r`; `l`, ordered, held `blocked` with `why` `live-docs-red` and no claim, its recorded title `🏃 M · delivery · l`, gives `🙋 M · delivery · l`; after the call each is recorded, and a second `conduct` gives no rename | AC-7: no order, archived, skipped, GitHub hold, boarded, train left red, live check red; recorded before printed; no second call |
| T20 | `conduct` gives no rename to: an item with no recorded title; a lost session; a record naming another session; an item with a live claim; an ordered item and an unordered item each held `owner`, `place`, `load`, `after`, `delegated`, `escalated`, `elsewhere` and `blocked` with `why` `tests-red` (sixteen cases, each with a recorded title that differs from the waiting one); an item held `blocked` `train-red` whose recorded title already starts with 🙋; and a run with a task and no items gives no rename action | AC-7, AC-6: every branch with no rename, row 4 of D-10 with and without an order, row 3 already shown |
| T21 | `conduct` on a run whose last item is archived and whose title moved records the end and prints the rename and the `end` in the same output | AC-7: the end turn |
| T22 | the renames go only to the items' recorded sessions: `conduct --session 7f3c2a10-0000-4000-8000-0000000000aa` on an items run with three moved titles gives three `rename` actions whose `to` values are exactly the three `items.<id>.session` values, none of them the `--session` value; and a turn whose sweep records a delegated gate prints its renames before the `record-delegated` action | AC-6: no rename to the run's own session, by construction (D-10); AC-7: the delegated turn |
| T23 | `sessionDecide`'s held action for place, load and after on an action with `sessionTitle` `🏃 M · build · a` (`🏃 M · plan · a` for after) is that title with `💤` first, its `state.title` the state's `⏳ a`; the merge-base action keeps `a.sessionTitle` | AC-2: held; AC-8: the state's title |
| T24 | the run file round trip: `updateRun` keeps `titles` and the overlap test's field list holds it (E-6) | AC-7 |
| T25 | the skill: the `## Loop` holds S-1 exactly; the item part's `claim` bullet ends with S-2; step 5 holds S-3's `rename` words; `set_session_title` appears in the skill only in those three places (not in "A tick", "What stays", "## Train", "## On the CompozyOS driver", "## Project") | AC-6: the lone session, the item's session, the run's session, no other |
| T26 | the documents: the flow page's `**A session per change.**` paragraph names the five marks and `titles` is in its `**The run file.**` paragraph; each of the five records holds its D-12 Note (its citation read as `ADR [session-titles-show-stage]` or `ADR \d{4}`) | AC-6, AC-7, AC-8: the documents |

Real runs (phase 3, `Conductor:`, CLAUDE.md: the change alters what a session writes), each saved under
`proof/` with extracted lines only and this machine's name written `<this-machine>`:

| Run | What | AC |
|---|---|---|
| R1 | In the conducting session in the app: the scratch project of R0 at a plan stage; `change-loop.mjs next` from this worktree prints a `sessionTitle`; the session carries out S-1: one `set_session_title` with `self`; a second `next` with the same title makes no call; then one call that sets the session's title back. Saved: each `sessionTitle`, each call's input and the host's answer | AC-6: a session renaming itself; once per title |
| R2 | In the conducting session: the scratch project's items run file holds item `x`, with no order and no hold, whose session is the conducting session's own `local_...` id (read with `mcp__ccd_session_mgmt__get_session` or the list tool; D-10 says why a real run never holds such an entry and why the rename still goes to it) and a recorded title other than its waiting title; `roadmap-loop.mjs conduct` prints one `rename` to that id; the session calls the tool with it, then a second `conduct` prints none; then the title is set back. Saved: the action, the call, the answer, the second output's actions | AC-7: a rename with a `local_` id; recorded before printed |
| R3 | `claude -p` in the scratch project, with this worktree's packs (`--plugin-dir`), the session typing `/devkit change` on the scratch change at its grill: the tool is absent; the stream shows a ToolSearch that finds no such tool or none at all, no `set_session_title` call, and the last message holds no sentence about a title | AC-6: the tool absent, silent |

R0, the scratch project: a temporary folder outside the repository (`mktemp -d` under `/var/tmp`), a git
repository set up for devkit-lite with one change `feat` at its proposal (R1, R2) or its grill (R3) and,
for R2, `.git/devkit/roadmap-run.json` holding the items run; removed after the runs.

## Existing tests the design alters

Searched by literal and by field and key names (`sessionTitle`, `state.title`, `title:` of a start input,
`devkit: `, `OUTLIVES`, `emptyRun`, the run file's field lists, `MESSAGES` key iterations, the skill
sections S-1 to S-3 edit, the flow page's two paragraphs, ADR 0013 decision 4's field test). For each, the
invariant, its layer and its suite:

| Edit | Test (file) | Invariant · layer · suite | The edit |
|---|---|---|---|
| E-1 | `followups AC-14 next: every action of change-loop next carries the icon of its stage and its session title` (`change-loop-compozy.test.mjs`) | each `next` action carries its stage icon and a title · `nextAction` · change-loop | `action.sessionTitle === action.state.title` becomes `action.state.title === wanted[i]`; `action.sessionTitle` is checked against T10's titles; `done.sessionTitle` is `🏁 M · archiving · feat` and `done.state.title` `📦 feat`; `previous.sessionTitle` is `🙋 M · feat` and `previous.state.title` `⛔ feat` |
| E-2 | `change-state AC-7 next: every action carries its state and its sessionTitle is the state's title` (`change-loop-remote-state-budget.test.mjs`) | `next`'s state and title · `nextAction` · change-loop | the test's name ends "and its sessionTitle is the session's own title"; the `sessionTitle` line compares with T10's title of each case; the `state.title` line is kept |
| E-3 | `remote-worker ... no-place` test at `a.sessionTitle === '⏳ mine'` (`change-loop-remote-worker.test.mjs`) | a change waiting for a place is a wait, not a fault · `nextAction` · change-loop | `a.sessionTitle` is `💤 avel · build · mine` (the fixture's claim `avel`); one line added: `a.state.title` is `⏳ mine` |
| E-4 | `sessions T-3 run: two pending items give two start-session actions with exactly D-3's fields ...` and `sessions T-3 run: the name keeps an id of 30 characters to 19, the title to 59 ...` (`roadmap-loop-sessions.test.mjs`) | the start input · `startInputOf` · roadmap-loop | `s.input.title` is `💤 M · request · <id>`; the long-id test asserts 59 code points and the whole `💤 M · request · ` before the id |
| E-5 | `upfront AC-10 helper-next: every held end carries the state changeState derives, and its title and icon come from it` (`roadmap-loop-upfront-board.test.mjs`) | the held end's state is `changeState`'s · `sessionDecide` · roadmap-loop | the fixture actions get a `sessionTitle` (`🏃 M · build · a`, `🏃 M · plan · a`); `h.sessionTitle` is that with `💤`; the line `h.sessionTitle === h.state.title` becomes `h.state.title === title` (`⏳ a`) |
| E-6 | `overlap AC-4 run file: emptyRun and a run read from a file holding overlaps carry the closed field list and no overlaps` (`roadmap-overlaps.test.mjs`) | the run file's closed field list · `emptyRun`, `readRun` · roadmap-loop | `RUN_FIELDS` gains `'titles'` (sorted, after `'task'` and before `'train'`), its length 30; the comment names this change |
| E-7 | the start-anyway test holding `UPFRONT` (`roadmap-loop-followups.test.mjs`, the line `const UPFRONT = [...]`) | the run file gains no field but those listed · `next --start-anyway` · roadmap-loop | `UPFRONT` gains `'titles'` after `'wakes'` |
| E-8 | `upfront AC-8 helper-next: a plan stage waits for an unarchived dependency with ⏳`, `upfront AC-9 helper-next: no free place or a loaded machine holds the change with why place or load`, `upfront AC-10 helper-next: a held change is titled ⏳ <id> and a claimed one its stage icon again` (`roadmap-loop-followups.test.mjs`) | the held action · `sessionDecide` · roadmap-loop | the fixture actions carry a new-form `sessionTitle`; the expected `h.sessionTitle` is it with `💤`; in the third test the name ends "is titled with the waiting mark ..." and the gate and claimed cases keep their own title |
| E-9 | the test reading ADR 0013 decision 4 and its Notes (`roadmap-loop-followups.test.mjs`, after `const keys = Object.keys(stateOf(root)).sort();`) | every run-file field is named by decision 4 or a Note · the documents · roadmap-loop | one more Note read, `^Note \(session-titles-show-stage, \d{4}-\d{2}-\d{2}\): .*?adds the field (.*?) to each roadmap's run file, and removes none\.$`, its fields joined to `added`; it needs ADR 0013's Note of D-12 in the same phase (task 2.7) |
| E-10 | `followups ADR 0014: the documents follow` (`roadmap-loop-followups.test.mjs`) | ADR 0014 and the flow page follow · the documents · roadmap-loop | none: it stays green (the six icons stay in ADR 0014, the paragraph keeps its bold start); listed because D-12 edits both files |
| E-11 | `conductor AC-?` tests at `printed.sessionTitle` undefined (lines near 566, 578, 580, 657 of `roadmap-loop-conductor.test.mjs`) and `upfront AC-8 helper-next: the roadmap of the main checkout ...`, `upfront AC-9 helper-next: a stage that is no gate ...` (`roadmap-loop-followups.test.mjs`) | a tick's session gets no title · `helperEnd`, `helperNext` · roadmap-loop | none: they must stay green, pinning that a session that is not the item's gets none (D-9) |
| E-12 | `change-loop replies: no internal term in either language` (`change-loop-next.test.mjs`) | every message renders, is translated and names no internal term · `MESSAGES` · change-loop | none: the seven keys of D-3 pass it as they are |

No other test asserts the old session title: `grep -rn "sessionTitle" plugins --include='*.test.mjs'`
lists only the files above, and every other `title` assertion of the change-state, board, state-command,
status-line and panel tests reads `state.title`, which does not change (AC-8, proven by those tests staying
green unedited).

## Implementation plan

Dependency order: the helpers and the messages (phase 1), `nextAction` (phase 1), the run file and the
roadmap loop (phase 2), the skill, the documents and the records (phase 3), the real runs (phase 3).

- File structure. Modified: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/roadmap-loop.mjs`,
  `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md`,
  `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`,
  `docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md`,
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md`,
  `docs/adr/0020-a-change-can-run-on-another-machine.md`, `docs/adr/0054-roadmap-run-preopens-sessions.md`,
  and the eight test files the two tables above edit. Created before the approval, by the adr-author:
  `docs/adr/session-titles-show-stage.md`. Deleted: none.
- Estimate: optimistic 9 h, likely 13 h, pessimistic 20 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| D-1 to D-5: helpers, keys, `nextAction`, T1 to T14, E-1 to E-3 | 4 | Core | MEDIUM |
| D-6 to D-10: run file, start, held, `helper-next`, `conduct`, T15 to T24, E-4 to E-9 | 5 | Core | MEDIUM |
| D-11, D-12: skill, flow page, five Notes, T25, T26 | 1.5 | Documentation | LOW |
| R0 to R3: the real runs | 2 | Testing | MEDIUM |
| Gates and evidence | 0.5 | Testing | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| A test pins the old title in a way the searches missed | LOW × MEDIUM | the phase gates select every direct test of the three hooks; a red test there is named in the gate's output and fixed in its phase |
| `conduct` gets slower | LOW × LOW | the change loop is read only for items held `github` or `boarded` with a recorded title, through the memo the sweep shares |
| The host refuses a call the person set by hand | MEDIUM × LOW | one call per title, no retry (answer 8); R1 records what the host answers |
| The sibling `board-next-tick-wording` edits the same message table | MEDIUM × LOW | D-3 names the seven keys; the coordinator orders the two before approval; a conflict is a resolve-base-conflict hand-off |
| R2 cannot read the conducting session's own `local_` id | MEDIUM × MEDIUM | the list tool's own row, else `get_session` on the id the app shows; if neither gives it, R2 records that and AC-7's real proof moves to the next round, said in `evidence.md` |
| A hostname reaches a proof file | LOW × HIGH | the proof files write `<this-machine>`; a task checks `grep -rlF "$(hostname -s)" proof/` prints nothing |

- Assumptions: the tool's fields and refusal behaviour are those of `requirements.md` Assumptions (from the
  host's tool schema, relayed by the coordinator); `deliveredPr` is the change's own pull request
  (`deliver-check.mjs` `buildReport`); an item's session runs on this machine (ADR 0054 decision 8).
- Dependencies: none unfinished; ADR 0054's item sessions are on `main`.
- Rollback: revert the merge; a run file written with `titles` reads back fine on the older release, which
  drops the field at its next write.
