<!-- devkit-stage specs result=passed attempt=4 commit=7be96c7b58f5f42f79fd98eb16f84c321adcd4ac -->
# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Item sessions start only on the typed turn and only on this machine`
- TO: `### Requirement: Item sessions start only on the typed turn, here or on a listed machine`

## MODIFIED Requirements

<!-- Replaces "Item sessions start only on the typed turn and only on this machine": "No item's session SHALL be started on a turn the owner did not type, on another machine, or over SSH. An item another machine holds SHALL be listed as without a session." -->
<!-- Replaces "A change opens on its own machine and is left to the machine that claims it": "A change SHALL be opened on the machine whose session drives it, and its branch SHALL be pushed to `origin` after the opening. A typed run SHALL start no session for a queued change whose claim on `origin` names another machine, and SHALL say once that another machine holds it. No step SHALL run on another machine from this one, and no session of this machine SHALL take over a change that another machine claimed." -->
<!-- Replaces "The run's session renames the idle item sessions": "Each `conduct` SHALL print a `rename` action, `{ kind, change, to, title }`, to an item's recorded live session when `titles` records it and the title differs: an item archived or skipped (`🏁 <this machine> · <archiving word> · <id>`), held for GitHub or boarded (the change loop's title), blocked by a train left red or a red live check (the recorded title marked 🙋), or with no hold and no order (its waiting title). Each SHALL be recorded before it is printed; no other item gets one." -->
<!-- Replaces "The run's session orders each item once, when it is ready": "The session the run was typed in SHALL record an item's order in the run file and then send the item's session one message, by itself, only when the item is ready: it has a session, its `after:` items are archived, a place is free, the machine's load is below its limit or the owner said to start anyway, the run is not stopping, and no train is ready to depart. An item SHALL be ordered at most once, except that an order no session took up SHALL be given again after 30 minutes." -->
<!-- Replaces "An item's session starts with its waiting title": "Each `start-session` action of a roadmap run's typed command SHALL give the host the title `💤 <this machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, its other fields unchanged. `started` SHALL record in the run file's `titles` the session and that title for each session it records; a refused start SHALL record no title. A run typed again SHALL keep the `titles` of its queue's items and drop the others." -->

### Requirement: Item sessions start only on the typed turn, here or on a listed machine
No item's session SHALL be started on a turn the owner did not type. An item the run file records on,
or whose claim names, a machine of the `machines` setting SHALL get its session on that machine through
the host's SSH target; no session SHALL be started on a machine outside that setting, nor by the run's
own SSH command. An item held by an unlisted machine, or whose claim names none, SHALL be listed as
without a session with that reason.

#### Scenario: A report's turn
- **WHEN** an item session's end-of-turn report starts a turn of the run's session and an item has no session
- **THEN** no session is started on that turn, and the item stays without one until the owner types the command again

#### Scenario: An item a listed machine holds
- **WHEN** the `machines` setting lists the host `far` with its folder, `e` has no folder on this machine, its claim on `origin` names `far`, and `far` answers with the pack at this machine's version
- **THEN** the typed run gives one `start-session` action for `e` whose input holds `target` `ssh`, `host` `far` and `cwd` the folder of `far`, `e` is not listed as without a session, and nothing but the machine probe is run on `far`

#### Scenario: An item another machine holds
- **WHEN** `e` has no folder on this machine and its claim on `origin` names `other-box`, which the `machines` setting does not list
- **THEN** no session is started for `e`, the reply names `e` as held by `other-box`, which is not in the setting, and nothing is run on `other-box`

#### Scenario: A claim that names no machine
- **WHEN** `e` has no folder on this machine and its claim on `origin` names no machine
- **THEN** no session is started for `e` and the reply says its claim names no machine

#### Scenario: No machines setting
- **WHEN** the `machines` setting is unset and the run file records `e` as placed on `far`
- **THEN** no session is started for `e`, no machine is asked over SSH, and the reply names `e` as held by `far`, which is not in the setting

#### Scenario: An item of this machine
- **WHEN** the `machines` setting lists `far` and `a` has no claim and no record of another machine
- **THEN** `a`'s `start-session` input holds no `target`, no `host` and no `cwd`, and its other fields are as before

### Requirement: A change opens on its own machine and is left to the machine that claims it
A change SHALL be opened on the machine whose session drives it, and its branch SHALL be pushed to
`origin` after the opening. A typed run SHALL start no session on this machine for a queued change
whose claim on `origin` names another machine; it SHALL start that change's session on that machine
only when the `machines` setting lists it. No stage SHALL run on another machine from this one, and no
session of this machine SHALL take over a change another machine claimed.

#### Scenario: Opened here
- **WHEN** the machines setting lists `other-box` and the item's session of `e` opens `e`
- **THEN** `e` is opened on this machine, its branch is on `origin` and its claim names this machine

#### Scenario: Loaded with another machine listed
- **WHEN** the machines setting lists `other-box`, this machine's load is above the limit and `e`'s implementation is ready
- **THEN** `e` is held for the load and not opened for `other-box`

#### Scenario: Claimed by another machine
- **WHEN** the owner types `/devkit roadmap` while `e` is queued with no local folder, its claim on `origin` names `other-box` and the machines setting does not list `other-box`
- **THEN** no session is started for `e`, the reply says once that `other-box` holds `e` and is not in the setting, and the run file records no hold and no item for `e`

#### Scenario: Claimed by a listed machine
- **WHEN** the owner types `/devkit roadmap` while `e` is queued with no local folder and its claim on `origin` names `far`, which the machines setting lists
- **THEN** `e`'s session is started on `far` and no session of this machine takes `e` over

### Requirement: An item's session starts with its waiting title
Each `start-session` action of a typed run SHALL give the host the title `💤 <machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, `<machine>` being this machine's claim name for an item started here and the listed machine's `host` for an item started there. `started` SHALL record in `titles` the session and that title for each session it records; a refused start SHALL record none. A run typed again SHALL keep the queue's `titles` and drop the others.

#### Scenario: The start title
- **WHEN** the typed command of an items run gives a `start-session` action for the item `a` with `--lang en`
- **THEN** its input's title is `💤 <this machine> · request · a`, and with `--lang pt-BR` it is `💤 <this machine> · pedido · a`

#### Scenario: The start title of an item on a listed machine
- **WHEN** the typed command gives a `start-session` action for the item `e` started on the listed machine `far`, with `--lang en`
- **THEN** its input's title is `💤 far · request · e`, and the title `started` records for `e`'s session is the same

#### Scenario: The started session's title is recorded
- **WHEN** `started` records the session `local_a` for the item `a`
- **THEN** the run file's `titles.a` holds the session `local_a`, that title and the time

#### Scenario: A refused start
- **WHEN** `started` records a refused start for the item `b`
- **THEN** the run file holds no `titles.b`

#### Scenario: A run typed again
- **WHEN** the run file records `titles` for `a` and `b`, and a run is typed again whose queue holds `a` and not `b`
- **THEN** the run file still records `titles.a` as it was and records no `titles.b`

#### Scenario: A malformed record
- **WHEN** the run file holds a `titles` entry whose title is not a string, or that has no time, or whose key is no change id
- **THEN** the run file read drops that entry and keeps the whole ones

### Requirement: The run's session renames the idle item sessions
Each `conduct` SHALL print a `rename` action, `{ kind, change, to, title }`, to an item's recorded live session when `titles` records it and the title differs: an item archived or skipped (`🏁 <its machine> · <archiving word> · <id>`), held for GitHub or boarded (the change loop's title), blocked by a train left red or a red live check (the recorded title marked 🙋), or with no hold and no order (its waiting title). Each SHALL be recorded before it is printed; no other item gets one.

#### Scenario: Four idle items
- **WHEN** `conduct` runs on an items run whose item `a` has no order and no hold, whose item `c` is archived, whose item `s` is skipped and whose item `g` is held for GitHub at its plan, each with another title recorded for its session
- **THEN** the output holds a `rename` to each of their sessions with `💤 <machine> · request · a`, `🏁 <machine> · archiving · c`, `🏁 <machine> · archiving · s` and `🏃 <machine> · plan · g`, and the run file records each

#### Scenario: A remote item's renames
- **WHEN** `conduct` runs on an items run whose item `e`, started on the listed machine `far`, has no order and no hold and another title recorded, and whose item `f`, started on `far`, is archived
- **THEN** the output holds a `rename` to `e`'s session with `💤 far · request · e` and one to `f`'s session with `🏁 far · archiving · f`, and neither names this machine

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

### Requirement: The run's session orders each item once, when it is ready
The session the run was typed in SHALL record an item's order in the run file and then send the
item's session one message, by itself, only when the item is ready: it has a session, its `after:`
items are archived, a place of its machine is free, its machine's load is below its limit or
the owner said to start anyway, the run is not stopping, and no train is ready to depart. An item SHALL
be ordered at most once, except that an order no session took up SHALL be given again after 30 minutes.

#### Scenario: A ready item
- **WHEN** `a` has a session, no `after:`, one place is free and the load is below the limit
- **THEN** the run file records `a`'s order and one message is sent to `a`'s session

#### Scenario: A dependency not archived
- **WHEN** `b (after: a)` has a session and `a` is not archived
- **THEN** no order is recorded for `b` and no message is sent

#### Scenario: No place free
- **WHEN** the run has one place and `a`'s order is recorded and not yet taken up
- **THEN** `c` gets no order

#### Scenario: The machine loaded
- **WHEN** `a` is ready but the load is above the limit and the owner did not say to start anyway
- **THEN** `a` gets no order, and the run's session says that `a` is ready and held by the machine's load, with the load and the limit, and that it starts once the session looks again with the load below the limit; the line does not offer to start anyway

#### Scenario: The machine no longer loaded
- **WHEN** the load is below the limit and `a` is ready
- **THEN** `a` gets its order and no line about the load is said

#### Scenario: A loaded item that waits for its dependency
- **WHEN** the load is above the limit and the only item without an order is `b (after: a)` with `a` not archived
- **THEN** `b` gets no order and no line about the load is said

#### Scenario: The train first
- **WHEN** a change has boarded, no train runs, and `a` is otherwise ready
- **THEN** the run's session claims the train and records no order in that call

#### Scenario: Ordered once
- **WHEN** `a`'s order was recorded less than 30 minutes ago and the run's session runs its call again
- **THEN** no second order is recorded for `a`

#### Scenario: An item without a session
- **WHEN** `b` is ready but the host refused its session
- **THEN** no order is recorded for `b`

#### Scenario: An item of another machine
- **WHEN** `e` waits on the listed machine `far`, this machine's load is above the limit and its places are full, and `far` answers a load below the limit with a place free
- **THEN** `e` gets its order, and no local item's order or place changes because of it

## ADDED Requirements

### Requirement: A remote start that cannot be made is a named reason
For an item on a listed machine, a machine that does not answer the probe, a pack missing there, a
pack at another version than this machine's, and a start the host refuses SHALL each list that item as
without a session with its own reason, and SHALL never stop the run, its other items or its local
starts.

#### Scenario: A machine that does not answer
- **WHEN** `e` is held by the listed machine `far` and `far` does not answer the probe
- **THEN** no `start-session` action is given for `e`, the reply names `far` as not answering with its error, and the other items get their actions

#### Scenario: A pack that is missing there
- **WHEN** `far` answers that no devkit-openspec pack is installed for its folder
- **THEN** no `start-session` action is given for `e` and the reply names the missing pack on `far`

#### Scenario: A pack at another version
- **WHEN** `far` answers with the pack at another version than this machine's
- **THEN** no `start-session` action is given for `e` and the reply names `far` and the version it holds

#### Scenario: The host refuses the remote start
- **WHEN** the host refuses the start of `e`'s session on `far` and accepts a local item's
- **THEN** the run file records the local session and `e` without one, and the reply names `e` as without a session with the host's words

### Requirement: A remote item's prompt and messages name its machine's pack
The prompt and every message of an item started on a listed machine SHALL name the hooks folder that
machine's probe reported and SHALL run the item's turn in its remote form, in which a run file of that
machine that records no entry for the item, or another marker, reads as waiting for the order: such a
turn SHALL write nothing and claim nothing.

#### Scenario: The remote prompt
- **WHEN** `far`'s probe reports the hooks folder `/opt/pack/hooks` and `e` is started on `far`
- **THEN** `e`'s prompt and its order message name `/opt/pack/hooks/roadmap-loop.mjs` and none names this machine's hooks folder

#### Scenario: The first turn on the other machine
- **WHEN** `e`'s session runs its first turn on `far` and `far`'s run file records nothing for `e`
- **THEN** it prints the waiting line for `e`, writes nothing and asks nothing

#### Scenario: A marker that file does not record
- **WHEN** `far`'s run file records `e` with another marker than the one `e`'s session was started with
- **THEN** that session prints the waiting line for `e`, writes nothing and claims nothing

### Requirement: A remote item's order is written on its machine before its message
When a remote item is ready, the run's session SHALL record its order in this clone's run file, then
write the order and the item's marker into the run file of that machine's clone through the probe, and
only after that write succeeded SHALL print the order's message. A write that fails SHALL print no
message, keep no order here, and name the item, the machine and the reason; the run SHALL go on.

#### Scenario: The order written first
- **WHEN** `e`, started on `far`, is ready and `far` answers
- **THEN** `far`'s run file records `e` with its marker, its session and an order not yet taken up, and only then does the run's session print one order for `e`

#### Scenario: A write that fails
- **WHEN** `e` is ready and the probe's write on `far` fails
- **THEN** no order message is printed for `e`, this clone's run file records no order for `e`, the reply names `e`, `far` and the reason, and the other items are ordered as before

#### Scenario: A run already typed there
- **WHEN** `far`'s run file of the same roadmap records a run typed on `far` that has not ended
- **THEN** the write is refused, nothing is written on `far`, and the reply names that refusal

### Requirement: A remote item is ordered and woken by its own machine
A remote item SHALL be ordered only when its own machine's answer, read once per turn of the run's
session, shows a load below the limit (or the owner said to start anyway) and a free place of that
machine's `places`, its own order not taken up there counted as free; this machine's load and places
SHALL neither hold it nor be taken by it. An answer with no numeric load and places is no answer. It
SHALL be woken by the wake its machine's run file shows due, once per state and after 30 minutes.

#### Scenario: Loaded here, free there
- **WHEN** this machine's load is above the limit, `e` waits on `far` and `far` answers a load below it with a place free
- **THEN** `e` gets its order and no local item loses a place to it

#### Scenario: Loaded there
- **WHEN** `far` answers a load at or above the limit
- **THEN** `e` gets no order

#### Scenario: No place there
- **WHEN** `far` answers as many live claims and pending orders as its `places`
- **THEN** `e` gets no order

#### Scenario: A redo on a machine with one place
- **WHEN** `far` has one place, `e`'s order was given 40 minutes ago, `far` counts it among its taken places and `e`'s session has not taken it up
- **THEN** `e`'s order is given again

#### Scenario: An answer with no load or places
- **WHEN** `far` answers on a turn with a `load` or `taken` that is not a number
- **THEN** `e` gets no order and no wake-up on that turn, and one line names `far` as a machine that does not answer

#### Scenario: A machine that does not answer the turn
- **WHEN** `far` does not answer on a turn of the run's session
- **THEN** `e` gets no order and no wake-up on that turn, and one line names `far`

#### Scenario: A wake due there
- **WHEN** `e` was ordered and `far`'s run file shows its hold ready to go on
- **THEN** one wake-up is printed for `e`'s session, and the same state gives none again before 30 minutes

#### Scenario: A wake while this clone's order is not taken up
- **WHEN** `e`'s order in this clone's run file was never taken up (its session took it up on `far`) and `far` shows a wake due for `e`
- **THEN** one wake-up is printed for `e`'s session, as `far`'s wake says

#### Scenario: A machine silent while the owner said to start anyway
- **WHEN** the owner said to start anyway and `far` does not answer on a turn of the run's session
- **THEN** `e` gets no order on that turn and one line names `far`

### Requirement: A recorded remote session is kept by the host's answer
A typed run SHALL count a recorded session of a remote item as open by the host's answer about it, as
for a local one, and as open when the run is told the host cannot say; it SHALL start a new session for
that item only when the answer counts it closed.

#### Scenario: A live remote session
- **WHEN** the run is typed again with `--live` naming `e`'s recorded session on `far`
- **THEN** no session is started for `e` and its marker is kept

#### Scenario: The host cannot say
- **WHEN** the run is typed again with `--live-unknown`
- **THEN** `e`'s recorded session is kept and the run says the sessions were kept

#### Scenario: A kept remote session with the machine silent
- **WHEN** the run is typed again with `--live` naming `e`'s recorded session while `far` does not answer
- **THEN** `e`'s session is kept, `e` is not among the items with no session, and no line says `far` is silent for `e`

#### Scenario: A closed remote session
- **WHEN** the run is typed again with no live flag naming `e`'s session
- **THEN** a new `start-session` action is given for `e` on `far` with a new marker

### Requirement: The board names the machine of a remote item's session
For a ready item of a conducted run that the run started on a listed machine, the board SHALL say that
the item has a session on that machine, or, when it has none, that it has no session on that machine
and which command starts one. A local item's rows SHALL stay as they are.

#### Scenario: A remote item with its session
- **WHEN** `/devkit status` runs during an items run whose item `e` was started on `far` and its session is recorded and not lost
- **THEN** `e`'s row says it has a session on `far`

#### Scenario: A remote item without a session
- **WHEN** `e` was started on `far` and its session was refused or lost
- **THEN** `e`'s row says it has no session on `far` and names the command to type again

### Requirement: A remote item started again gets a new order on its machine
When a typed run starts a new session for a remote item whose earlier session is closed or lost, it
SHALL drop that item's order and wake-up records in this clone's run file, so that the next turn of the
run's session orders the new session and writes its new marker on that machine. Writing a new marker
there SHALL drop the item's old claim there. On that machine an item's turn SHALL never claim with a
marker the file does not record.

#### Scenario: A closed remote session replaced
- **WHEN** `e` was ordered on `far`, its session closed, and the owner types the run again with no live flag naming it
- **THEN** this clone's run file records `e`'s new session and marker with no order, the next `conduct` writes the new marker and order on `far` and prints one order to the new session, and that session's next turn claims `e`

#### Scenario: The old session's claim there
- **WHEN** `far`'s run file holds a claim of `e` by its old session and the new marker is written there
- **THEN** that claim is dropped, so the new session's turn is not held as claimed by it

#### Scenario: The old session wakes on the other machine
- **WHEN** the old session of `e` runs its turn on `far` after the new marker was written there
- **THEN** it prints the waiting line, writes nothing and claims nothing

