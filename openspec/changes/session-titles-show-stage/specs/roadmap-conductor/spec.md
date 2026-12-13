<!-- devkit-stage specs result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Spec Delta

## ADDED Requirements

### Requirement: An item's session starts with its waiting title
Each `start-session` action of a roadmap run's typed command SHALL give the host the title `💤 <this machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, its other fields unchanged. `started` SHALL record in the run file's `titles` the session and that title for each session it records; a refused start SHALL record no title. A run typed again SHALL keep `titles`.

#### Scenario: The start title
- **WHEN** the typed command of an items run gives a `start-session` action for the item `a` with `--lang en`
- **THEN** its input's title is `💤 <this machine> · request · a`, and with `--lang pt-BR` it is `💤 <this machine> · pedido · a`

#### Scenario: The started session's title is recorded
- **WHEN** `started` records the session `local_a` for the item `a`
- **THEN** the run file's `titles.a` holds the session `local_a`, that title and the time

#### Scenario: A refused start
- **WHEN** `started` records a refused start for the item `b`
- **THEN** the run file holds no `titles.b`

#### Scenario: A malformed record
- **WHEN** the run file holds a `titles` entry whose title is not a string, or that has no time, or whose key is no change id
- **THEN** the run file read drops that entry and keeps the whole ones

### Requirement: helper-next gives a title only to the item's own session
`helper-next` SHALL print the change's `sessionTitle` only when `--session` holds the item's live claim, the item has an order and a session not lost, and the title differs from the one `titles` records for the item's session, and SHALL then record it under that session's recorded id. A held action SHALL carry the title with the mark 💤, its `state.title` staying the state's. Every other call SHALL print no `sessionTitle`.

#### Scenario: A new title for the item's session
- **WHEN** `helper-next --change a --session <id>` runs with `<id>` the session id holding the claim of the ordered item `a`, whose recorded session is `local_a`, the change at its plan, another title recorded
- **THEN** the action carries `sessionTitle` `🏃 <machine> · plan · a` and the run file records it for `local_a`

#### Scenario: The same title again
- **WHEN** the same call runs again at the same stage
- **THEN** the action carries no `sessionTitle` and the record is unchanged

#### Scenario: A session that does not hold the claim
- **WHEN** `helper-next --change a` runs with a `--session` that does not hold the item's live claim, the item's recorded `local_a` and the session of a stale claim included
- **THEN** the action carries no `sessionTitle` and the run file records no title

#### Scenario: A claim with no order
- **WHEN** `helper-next --change a --session T1` runs with `T1` holding the claim of a change the run has not ordered, as a scheduled tick does
- **THEN** the action carries no `sessionTitle`

#### Scenario: A lost session
- **WHEN** the item's recorded session is marked lost
- **THEN** the action carries no `sessionTitle`

#### Scenario: A held change
- **WHEN** the change is held for a place, the load or a dependency
- **THEN** the held action's `sessionTitle`, before the call strips or keeps it, starts with 💤 and its `state.title` is `⏳ <id>`

#### Scenario: A drive the stopping run ends
- **WHEN** `helper-next --change a --session <id>` runs on a stopping run, `<id>` holding the claim of the ordered item `a`, whose recorded title is `🏃 <machine> · plan · a`, whether the run read stopping at the call's start or became stopping before its record
- **THEN** the `stopping` end carries `sessionTitle` `💤 <machine> · plan · a`, the run file records it for the item's session, and a `--session` that does not hold the claim gets none

#### Scenario: An end of the drive through helper-next
- **WHEN** `helper-next` run by the item's own session ends the change waiting for the owner's approval of its plan, or holds it for the load or a place
- **THEN** the action carries the title with 🙋, or with 💤 for the hold, and the run file records it for the item's session

### Requirement: The commands that end an item's drive give its session its title
The rule of `helper-next` SHALL reach `owner-wait`, `request` and `roadmap-loop.mjs reply` with an end key: for an item with an order and a live session, each SHALL give its recorded title with the mark of the state it has just recorded, as `changeState` derives it, when that differs from the record, and record it; in `sessionTitle`, or for `reply` on a last line `devkit-title: <title>`. Any other call SHALL print no title.

#### Scenario: The grill's questions
- **WHEN** `owner-wait --change a --gate grill --question q` runs for the ordered item `a`, whose session `local_a` is live and whose recorded title is `🏃 <machine> · build · a`
- **THEN** its JSON carries `sessionTitle` `🙋 <machine> · build · a` and the run file records it for `local_a`

#### Scenario: A request for the owner
- **WHEN** `request --change a --gate decision --file <draft>` runs for the same item, with no delegation of that gate
- **THEN** its JSON carries `sessionTitle` `🙋 <machine> · build · a`

#### Scenario: A delegated request
- **WHEN** `request --change a --gate approval --file <draft>` runs for the same item, the standing answers delegating the approval
- **THEN** its JSON carries `sessionTitle` `💤 <machine> · build · a`, the mark of a change ready for the sweep, as the board reads it

#### Scenario: A red gate declared
- **WHEN** `roadmap-loop.mjs reply blocked --param id=a --param why=tests-red --param phase=1` runs for the same item
- **THEN** the first line is `devkit-end: a blocked` and the last line is `devkit-title: 🙋 <machine> · build · a`

#### Scenario: No order, a lost session or the same title
- **WHEN** `owner-wait` runs for an item with no order, for an item whose session is marked lost, or for an item whose recorded title is already the marked one
- **THEN** its JSON carries no `sessionTitle` and the run file's `titles` is unchanged

### Requirement: The run's session renames the idle item sessions
Each `conduct` SHALL print a `rename` action, `{ kind, change, to, title }`, to an item's recorded live session when `titles` records it and the title differs: an item archived or skipped (`🏁 <this machine> · <archiving word> · <id>`), held for GitHub or boarded (the change loop's title), blocked by a train left red or a red live check (the recorded title marked 🙋), or with no hold and no order (its waiting title). Each SHALL be recorded before it is printed; no other item gets one.

#### Scenario: Four idle items
- **WHEN** `conduct` runs on an items run whose item `a` has no order and no hold, whose item `c` is archived, whose item `s` is skipped and whose item `g` is held for GitHub at its plan, each with another title recorded for its session
- **THEN** the output holds a `rename` to each of their sessions with `💤 <machine> · request · a`, `🏁 <machine> · archiving · c`, `🏁 <machine> · archiving · s` and `🏃 <machine> · plan · g`, and the run file records each

#### Scenario: A second turn
- **WHEN** `conduct` runs again with nothing moved
- **THEN** its output holds no `rename` action

#### Scenario: Items that get no rename
- **WHEN** an item has no recorded title, a lost session, a record naming another session, a live claim, an order with no hold (a turn wakes it, unless the run is stopping), or a hold for the owner, a place, the load, a dependency, a delegation, an escalation, another machine or any other block, with or without an order
- **THEN** `conduct` prints no `rename` for it

#### Scenario: A change a train left red
- **WHEN** an item's change is held blocked because its train left it red, its recorded title `🚂 <machine> · delivery #12 · <id>`
- **THEN** `conduct` prints a `rename` to its session with `🙋 <machine> · delivery #12 · <id>`, and none on the next turn

#### Scenario: A red live check
- **WHEN** an item's change is held blocked because its live check was red, its recorded title `🏃 <machine> · delivery · <id>`
- **THEN** `conduct` prints a `rename` to its session with `🙋 <machine> · delivery · <id>`

#### Scenario: A run with a task
- **WHEN** `conduct` runs on a run with a task and no items
- **THEN** its output holds no `rename` action

#### Scenario: The end turn
- **WHEN** the run's last item is archived and its title moved
- **THEN** the same output holds the `rename` and the `end`

#### Scenario: A turn that records a delegated gate
- **WHEN** the sweep of a `conduct` records a delegated gate and an item's title moved
- **THEN** the output holds that item's `rename` before the delegated action

#### Scenario: Only the items' sessions
- **WHEN** `conduct` gives renames for three items
- **THEN** each `rename` goes to that item's recorded session, and none to the `--session` of the call

### Requirement: An archived item's rename keeps its task key
The title of a `rename` to an archived or skipped item's session SHALL carry the Jira key the change's `requirements.md` records, live or archived, as the title of a change opened from a task carries it; an item whose requirements record no key, or that has no folder, SHALL keep the title with no key.

#### Scenario: An archived change opened from a task
- **WHEN** `conduct` runs on an items run whose archived item `proj-482-add-login` records the task `PROJ-482` in its archived `requirements.md`, another title recorded for its session
- **THEN** the output holds a `rename` to its session with `🏁 <machine> · archiving · PROJ-482 · add-login`

#### Scenario: An archived change with no task
- **WHEN** the same run's archived item `c2` records no task
- **THEN** its `rename` title is `🏁 <machine> · archiving · c2`

### Requirement: A declared end of an item's change is recorded for its session
`change-loop.mjs reply` with an end key SHALL, for a change that is an ordered item of a run with a live session, record its `devkit-title:` title in `titles` for that session before it prints it, and print the line only when the title is new for that session; for any other change it SHALL print the line and record nothing.

#### Scenario: An item's merge-base conflict
- **WHEN** `change-loop.mjs reply blocked --param id=a --param why=base-conflict --param error=x` runs for the ordered item `a`, whose session `local_a` is live and whose recorded title is `🏃 <machine> · plan · a`, at its plan stage
- **THEN** the last line is `devkit-title: 🙋 <machine> · plan · a` and the run file records it for `local_a`

#### Scenario: The same end again
- **WHEN** the same command runs again
- **THEN** it prints no `devkit-title:` line and the record is unchanged

#### Scenario: A change that is no ordered item
- **WHEN** the same command runs with no order for `a`
- **THEN** it prints the `devkit-title:` line and the run file's `titles` is unchanged
