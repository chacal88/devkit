<!-- devkit-stage specs result=passed attempt=10 commit=48b2fd14ebf409b917cf97508bb4b4345f845c16 -->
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
<!-- Replaces "The owner's gates wait in one place": "A gate that needs the owner (grill questions nothing settles, the plan approval, the retro answers, a review round past its ceiling, a pull-request decision, a blocked end, a train's owner merge) SHALL become one run-file line for its change, shown by `/devkit status` and the session the run was typed in, with one push per new line when the host offers a notification tool. The owner's answer there SHALL be recorded and make the item ready." -->
<!-- Replaces "A boarded change gets its train dispatched": "When a change of a conducted run boards the delivery train, the next tick, or in a run of item sessions the run session's next turn, SHALL dispatch the train before it claims or orders any change, unless a train already runs. No boarded change SHALL wait without a dispatch. A drive that ends with its change boarded SHALL record the change as boarded, with no line for the owner. Once the train merges, the changes it carried SHALL no longer wait as boarded, so that each goes on to its retro." -->
<!-- Replaces "A started session waits for its order": "Until its order is recorded in the run file, an item's session SHALL print one waiting line on each turn and end the turn; it SHALL open no change and create no worktree, branch, change folder, claim or file, and SHALL ask nothing." -->
<!-- Replaces "Typed again, the command starts sessions only for the items that have none": "Typed again, the command SHALL start a session only for an item with none (never started, refused, lost, closed, or added since), never a second one for an item whose recorded session is open. It SHALL list only the run's family of sessions and look up each recorded session the list misses; when the host can do neither, every recorded session SHALL count as open and the reply SHALL say so." -->
<!-- Replaces "The run's session sweeps and dispatches the train on its own turns": "On each of its turns while the run is under way (the owner's typed turns, an item session's end-of-turn report, the end of its watch of the owner's list), the run's session SHALL sweep the run (archived items, ended GitHub waits, stale claims), hand each gate the standing answers delegate to be recorded, and dispatch the train when a change has boarded and no train runs. Nothing SHALL run on a timer." -->
<!-- Replaces "A run's end is recorded with no task to delete": "After `/devkit roadmap stop` with no claim live and no train claim busy, or on the run session's call that finds every queued item archived, the run SHALL record its end, and a run that recorded its end SHALL no longer be under way. A run that records no scheduled task SHALL end with no line about a task. A stop SHALL let each drive in flight finish its step and record its wait." -->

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
Each `start-session` action of a typed run SHALL give the host the title `💤 <machine> · <request word> · <id>` in the call's language, in place of `devkit: <id>`, `<machine>` being this machine's claim name for an item started here and the listed machine's `host` for an item started there. `started` SHALL record in `titles` the session and that title for each session it records; a refused start SHALL record none. A run typed again SHALL keep only the `titles` of the items it still conducts.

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

#### Scenario: A machine that left the setting
- **WHEN** the run file records `titles.e` for an item started on `far`, and a run is typed again with a `machines` setting that does not list `far`
- **THEN** the run file records no `titles.e`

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

### Requirement: The owner's gates wait in one place
A gate that needs the owner (grill questions nothing settles, the plan approval, the retro answers,
a review round past its ceiling, a pull-request decision, a blocked end, a train's owner merge) SHALL
become one run-file line for its change, shown by `/devkit status` and the session the run was typed
in, with one push per new line when the host offers a notification tool. The owner's answer there
SHALL be recorded and make the item ready. The lines of an item on a
listed machine stay there.

#### Scenario: A plan waits
- **WHEN** `a` reaches its plan approval in a helper and the standing answers delegate no plan approval
- **THEN** the run file holds one line for `a`'s plan approval, `/devkit status` lists it under the owner's block, and no `approval.md` is written

#### Scenario: Shown in the typed session
- **WHEN** that line is written while the session the owner typed the run in is open
- **THEN** that session shows the line once and asks the owner, naming `a`

#### Scenario: The owner answers
- **WHEN** the owner types the approval in that session
- **THEN** `a`'s `approval.md` records the owner's own words, the line is gone from the run file, and the next tick claims `a`

#### Scenario: One push per line
- **WHEN** the host offers a notification tool and two ticks see the same line
- **THEN** one push was sent for it

#### Scenario: A gate of an item on a listed machine
- **WHEN** `e`, started on the listed machine `far`, reaches its first owner gate
- **THEN** the line is in `far`'s run file only, the session the run was typed in shows no line for `e`, and `e` waits until the owner answers in `e`'s session

### Requirement: A boarded change gets its train dispatched
When a change of a conducted run boards the train here, the next tick, or in a run of item
sessions the run session's next turn, SHALL dispatch the train before it claims or orders any change,
unless a train already runs. No change boarded here SHALL wait without a dispatch. A drive that ends with
its change boarded SHALL record the change as boarded, with no line for the owner. Once the train
merges, the changes it carried SHALL no longer wait as boarded, so that each goes on to its retro.

#### Scenario: A boarded change's end holds it boarded
- **WHEN** `a`'s drive reaches the delivery step that boards `a` (its pull request's, or its archive's), and the change loop ends waiting for the next train
- **THEN** the run file records `a` boarded, no line for the owner is written, `a` has no claim, and the next tick, or the run session's next turn, claims the train before any other item

#### Scenario: One change boards
- **WHEN** `a`'s helper ends with `a` boarded and no train runs
- **THEN** the next tick, or the run session's next turn, claims the train and departs it

#### Scenario: A train already runs
- **WHEN** `b` boards while the train's helper has a live claim
- **THEN** no second train is dispatched, and `b` leaves on the next one

#### Scenario: A departed train with its checks running
- **WHEN** the train's helper departs the train and its pull request's checks are running
- **THEN** the run file records the train waiting on GitHub with the time of its next look, the train's claim is released, and no further train is dispatched while that wait stands

#### Scenario: A merged train
- **WHEN** a later look finds the train's pull request merged
- **THEN** the train's wait is cleared, no change of the run waits as boarded any more, a change the train carried goes on (a next tick claims it, or the run's session wakes its item's session, and its drive's next step is its retro, or first the close of its own pull request when GitHub left it open, or the run records it archived when the train carried its archive), and a further train is dispatched only for a change whose drive boards it again

#### Scenario: A change that leaves the train on a conflict
- **WHEN** the train leaves `b` behind because `b` conflicts with the train
- **THEN** `b` no longer waits as boarded, the next tick claims `b` or the run's session wakes `b`'s session, and its drive merges the base into `b` as for any change

#### Scenario: A train that needs the owner
- **WHEN** the train's helper reaches a merge that the project's model leaves to the owner, or finds the base itself red
- **THEN** the run file holds one line for the owner naming the train (its merge, or the red base), the train's claim is released, and no further train is dispatched until the owner answers it

#### Scenario: A red train
- **WHEN** the train's bisection names `b` as the change that makes the train red
- **THEN** the run file records `b` blocked with the reason `train-red` and one line for the owner's decision, the train departs with the other boarded changes, and no tick claims `b` and no order or wake-up reaches `b`'s session until the owner answers

#### Scenario: Outside a conducted run
- **WHEN** a change boards in a project whose run files record no scheduled task and no item session under way
- **THEN** no train is dispatched until the owner types `/devkit train`

#### Scenario: A change boarded on a listed machine
- **WHEN** `e`, started on the listed machine `far`, boards there
- **THEN** `far`'s run file records `e` boarded, the session the run was typed in claims no train for `e`, and `e` waits until the owner has a train dispatched

### Requirement: A started session waits for its order
Until its order is recorded in the run file, an item's session SHALL print one waiting line on each
turn and end the turn; it SHALL open no change and create no worktree, branch, change folder, claim
or file, and SHALL ask nothing.

#### Scenario: The first turn
- **WHEN** `b`'s session runs its first turn and the run file records no order for `b`
- **THEN** it prints one line saying `b` waits for its order, the run file and the repository are as before the turn, and no question is asked

#### Scenario: A session that is no longer the item's
- **WHEN** a session of this machine whose first message names `b` with a marker the run file no longer records for `b` runs its turn
- **THEN** it prints one line saying it is no longer `b`'s session and does nothing else, whatever the order

#### Scenario: A replaced session on a listed machine
- **WHEN** a session started on the listed machine `far` for `e` runs its turn and `far`'s run file records another marker for `e`
- **THEN** it prints the line saying `e` waits for its order and does nothing else

### Requirement: Typed again, the command starts sessions only for the items that have none
Typed again, the command SHALL start a session only for an item with none (never started, refused,
lost, closed, or added since), never a second one for an item whose recorded session is open. It
SHALL list only the run's family of sessions and look up each recorded session the list misses; when
the host can do neither, every recorded session SHALL count as open and the reply SHALL say so.

#### Scenario: A line added since
- **WHEN** the run file records open sessions for `a` and `b`, the owner added `c` to the roadmap, and types `/devkit roadmap` again
- **THEN** one session is started, for `c`

#### Scenario: A closed session
- **WHEN** `b`'s recorded session is neither in the host's list of the run's family nor shown open when the host is asked for that session, and the owner types the command again
- **THEN** one session is started for `b`, and the run file records it in place of the closed one

#### Scenario: A session the family list does not show
- **WHEN** the owner types the command again in another session, so the host's list of that session's family does not show `a`'s recorded session, and the host, asked for that session, shows it open
- **THEN** no session is started for `a`

#### Scenario: A session list that cannot be read
- **WHEN** the host's session list errs, is cut or is no list, the host, asked for `a`'s recorded session, shows it open, and the owner types the command again
- **THEN** no session is started for `a`

#### Scenario: Sessions the host can neither list nor look up
- **WHEN** the host's session list does not load, the host's lookup of one session does not load either, and the owner types the command again
- **THEN** no session is started for an item with a recorded session, and the reply says the recorded sessions were kept

#### Scenario: An ordered item whose session closed
- **WHEN** the order of `a`, an item of this machine, is recorded, its session closed, and the owner types the command again
- **THEN** one session is started for `a`, no second order is recorded, and the new session gets a wake-up and goes on from `a`'s files

#### Scenario: An ordered item of a listed machine whose session closed
- **WHEN** `e`'s order is recorded here and on the listed machine `far`, its session closed, and the owner types the command again
- **THEN** one session is started for `e` on `far`, `e`'s order here is dropped, and the new session gets one new order and no wake-up beside it

#### Scenario: A closed session whose machine cannot take a new one
- **WHEN** `e`'s recorded session on `far` closed, `far` does not answer, and the owner types the command again
- **THEN** `e` is listed as without a session with that reason, its recorded session is marked lost, and no order or wake-up is sent to it

### Requirement: The run's session sweeps and dispatches the train on its own turns
On each of its turns while the run is under way (the owner's typed turns, an item session's end-of-turn
report, the end of its watch of the owner's list), the run's session SHALL sweep the run (archived
items, ended GitHub waits, stale claims), hand each gate the standing answers delegate to be recorded,
and dispatch the train when a change has boarded and no train runs. Nothing SHALL run on a timer. The
gates and the train of an item started on a listed machine are not part of this sweep.

#### Scenario: A boarded change
- **WHEN** `a`'s drive ended with `a` boarded and an item session's report starts the run's session's turn
- **THEN** the run's session claims the train and drives it, before any order

#### Scenario: A delegated gate
- **WHEN** `a`'s drive ended at a plan approval the standing answers delegate
- **THEN** the run's session records the approval with the quoted standing answer, and `a`'s session gets a wake-up

#### Scenario: The run is done
- **WHEN** every queued item is archived and the run's session runs its call
- **THEN** the run file records the run's end and the reply says the roadmap is done, with no line about a scheduled task

#### Scenario: A train already runs
- **WHEN** `b` has boarded while another session holds a live train claim, and `a` is otherwise ready
- **THEN** no train claim is written for the run's session, no train is dispatched, the train's record is as it was, and `a` gets its order

#### Scenario: A delegated gate on a listed machine
- **WHEN** `e`, started on the listed machine `far`, ended its drive there at a plan approval the standing answers delegate
- **THEN** the run's session records no approval for `e`, and `e` waits there

### Requirement: A run's end is recorded with no task to delete
After `/devkit roadmap stop` with no claim of its items live, here or on a listed machine, and no
train claim busy, or on the run session's call
that finds every queued item archived, the run SHALL record its end, and a run that recorded its end
SHALL no longer be under way. A run that records no scheduled task SHALL end with no line about a
task. A stop SHALL let each drive in flight finish its step and record its wait.

#### Scenario: Stop with nothing in flight
- **WHEN** the owner types `/devkit roadmap stop` in a run of item sessions while no claim is live and no train claim is busy
- **THEN** the run file records the run's end with no task, the reply says the run stopped, and no line about a scheduled task is said

#### Scenario: Stop while an item's session drives
- **WHEN** the owner types `/devkit roadmap stop` while `a`'s session holds a live claim
- **THEN** the reply says the run is stopping, `a`'s session finishes its step and records its wait, no new claim or order is recorded, and the run session's next call after that records the run's end as stopped

#### Scenario: Done
- **WHEN** every queued item of a run of item sessions is archived and the run's session runs its call
- **THEN** the run file records the run's end with no task, the reply says the roadmap is done, and no line about a scheduled task is said

#### Scenario: After the end
- **WHEN** a run of item sessions has recorded its end and the session the owner typed it in watches the owner's list
- **THEN** the watch ends saying no run is under way, and no boarded change of that run gets a train dispatched by it



## ADDED Requirements

### Requirement: A remote start that cannot be made is a named reason
For an item on a listed machine, a machine that does not answer the probe, a machine that answers with an
error, a pack missing there, a pack at another version than this machine's, and a start the host refuses
SHALL each list that item as without a session with its own reason, and SHALL never stop the run, its other
items or its local starts.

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

### Requirement: An error a listed machine answers with is said in its own words
When a listed machine answers the probe with an error, the line that names the machine SHALL be in the
owner's language and SHALL hold that machine's own words for the error. The run SHALL not say it as another
pack version or as a machine that did not answer.

#### Scenario: A folder that is no project there
- **WHEN** `far` answers, and the folder the setting gives for it is missing or holds no project
- **THEN** no `start-session` action is given for `e`, and the reply says that `far` answered with an error and gives that error, not another pack version and not that `far` did not answer

#### Scenario: A pack that names no version
- **WHEN** `far` answers that the pack installed there records no version, and the call's language is `pt-BR`
- **THEN** the reply says in that language that `far` answered with an error, with `far`'s words, and holds no text `another version`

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
When a remote item is ready, the run's session SHALL record its order in this clone's run file as not
confirmed, then write the order and the item's marker into the run file of that machine's clone through the
probe, and only after that machine confirmed the write SHALL print the order's message, once. A refused
write SHALL print no message, leave this clone's record of the order as it was before, and name the
item, the machine and the reason; the run SHALL go on.

#### Scenario: The order written first
- **WHEN** `e`, started on `far`, is ready and `far` answers
- **THEN** `far`'s run file records `e` with its marker, its session and an order not yet taken up, and only then does the run's session print one order for `e`

#### Scenario: A write that is refused
- **WHEN** `e` is ready, was never ordered, and `far` answers that it cannot write its run file
- **THEN** no order message is printed for `e`, this clone's run file records no order for `e`, the reply names `e`, `far` and `far`'s words, and the other items are ordered as before

#### Scenario: A redo that is refused
- **WHEN** `e`'s order of 40 minutes ago was not taken up, it is given again, `far` refuses the write, and the owner then types the stop
- **THEN** no order message is printed for `e`, this clone's run file keeps the earlier order, and the stop is sent to `far`

#### Scenario: Two calls at once
- **WHEN** two calls of the run's session write `e`'s order on `far` at the same time
- **THEN** `far` holds one order and `e`'s session gets one message

#### Scenario: A stop while the order is written
- **WHEN** the owner types the stop in another session while the run's session writes `e`'s order on `far`
- **THEN** no order message is printed for `e`, no end is recorded before the stop is sent to `far` again after the order, and `far`'s run file is stopping, whether or not `far`'s answer to the order arrived

#### Scenario: A run already typed there
- **WHEN** `far`'s run file of the same roadmap records a run typed on `far` that has not ended
- **THEN** the write is refused, nothing is written on `far`, and the reply names that refusal

### Requirement: An order whose answer is lost is kept as not confirmed
A write of an order whose answer is lost SHALL print no message, keep the order here as not confirmed, and
name the item, the machine and the reason; the run SHALL go on. The next turn SHALL read what that machine
holds before the item is ordered again.

#### Scenario: A write whose answer is lost
- **WHEN** `e` is ready, `far` writes the order and its answer does not arrive
- **THEN** no order message is printed for `e`, this clone's run file keeps `e`'s order as not confirmed, the reply says that `far` did not confirm it, and the other items are ordered as before

#### Scenario: The next turn finds the order there
- **WHEN** `e`'s order is not confirmed, `far` holds it, `far` has one place and its load is above the limit
- **THEN** the run session's next call confirms the order and sends `e`'s session one message, or none when that session already drives `e`

#### Scenario: A stop typed on that machine meanwhile
- **WHEN** `e`'s first order is not confirmed, `far` holds it, and the owner typed the stop on `far` while `e`'s session drives there
- **THEN** the run session's next call confirms the order with no write on `far`, and `far`'s run file is still stopping

#### Scenario: An order given again whose answer is lost
- **WHEN** `e`'s order of 40 minutes ago is given again, its answer is lost, and on the next turn `far`'s load is above the limit
- **THEN** nothing is written on `far` and no message is sent, whatever `far` holds of the earlier order, and `e` is ordered again once `far`'s load and places allow it

#### Scenario: The run typed again whose rewrite's answer is lost
- **WHEN** the run was stopped and typed again with `e`'s session open, the answer to the rewrite of `e`'s order on `far` is lost, and on the next turn `far`'s load is above the limit
- **THEN** `e`'s order is written on `far` again on that turn, whatever the load, and `e`'s session gets one message once `far` confirms it, or none when that session already drives `e`

#### Scenario: The run typed again over an order not confirmed
- **WHEN** `far` wrote `e`'s first order, its answer was lost, the run was stopped and the owner typed it again with `e`'s session open
- **THEN** the run session's next call writes `e`'s order on `far`, whose run file is no longer stopping, and `e`'s session gets one message

#### Scenario: The next turn does not find the order there
- **WHEN** `e`'s order is not confirmed and `far` answers with no record of it
- **THEN** `e` is ordered only as a ready item is, by `far`'s load and places, and its order stays not confirmed here until `far` confirms one

#### Scenario: The next turn gets no answer
- **WHEN** `e`'s order is not confirmed and `far` does not answer, or has left the `machines` setting
- **THEN** nothing is written on `far`, no message is sent, the order stays not confirmed here, and the reply names `far`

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
For an item a conducted run started on a listed machine, with no folder of its change here and no
`after:` to wait for, the board's row SHALL say that it has a session on that machine, that the run is
stopping there, or that it has no session there and which command starts one; a claimed one SHALL also
keep what its machine says of it. The row's block and group, and a local item's rows, SHALL stay as they are.

#### Scenario: A remote item with its session
- **WHEN** `/devkit status` runs during an items run whose item `e` was started on `far`, has no folder here, and its session is recorded and not lost
- **THEN** `e`'s row says it has a session on `far`, whether `e` is claimed on `origin` or only placed

#### Scenario: A remote item while the run stops
- **WHEN** the same run is stopping
- **THEN** `e`'s row says the run is stopping on `far`

#### Scenario: A remote item that waits for a dependency
- **WHEN** `e (after: a)` was started on `far`, is not claimed, and `a` is not archived
- **THEN** `e`'s row says it waits for `a`, as before

#### Scenario: A remote item without a session
- **WHEN** `e` was started on `far` and its session was refused or lost
- **THEN** `e`'s row says it has no session on `far` and names the command to type again

### Requirement: A remote item started again gets a new order on its machine
When a typed run starts a new session for a remote item whose earlier session is closed or lost, it
SHALL drop that item's order and wake-up here, so that the next turn of the run's session orders
the new session and writes its new marker there, which SHALL drop the item's old claim there. The place
that claim holds SHALL count as free for the order. An item ordered in a call SHALL get no wake-up in it. On that machine an item's turn SHALL never claim with a
marker the file does not record.

#### Scenario: A closed remote session replaced
- **WHEN** `e` was ordered on `far`, its session closed, and the owner types the run again with no live flag naming it
- **THEN** this clone's run file records `e`'s new session and marker with no order, the next `conduct` writes the new marker and order on `far` and prints one order to the new session, and that session's next turn claims `e`

#### Scenario: One place there, held by the old session
- **WHEN** `far` has one place, the old session's claim of `e` on it is live, and the typed run started a new session for `e`
- **THEN** `e` is ordered on the next call, while an item whose place is held by another item's claim is not

#### Scenario: No wake-up beside the order
- **WHEN** the old session's claim there is stale or released, and `far` reports a wake for the old session
- **THEN** the next `conduct` prints the new session's order and no wake-up for `e`

#### Scenario: The old session's claim there
- **WHEN** `far`'s run file holds a claim of `e` by its old session and the new marker is written there
- **THEN** that claim is dropped, so the new session's turn is not held as claimed by it

#### Scenario: The old session wakes on the other machine
- **WHEN** the old session of `e` runs its turn on `far` after the new marker was written there
- **THEN** it prints the waiting line, writes nothing and claims nothing

### Requirement: A stop reaches the listed machines
`/devkit roadmap stop` SHALL write the stop flag, through the probe, into that roadmap's run file on
each listed machine where the run ordered an item that is not over, confirmed or not. A machine that does
not answer, refuses the write or left the setting SHALL be named with its items and how to stop them there;
the run SHALL stay stopping and each later turn SHALL send the flag again. The next order written on that
machine SHALL clear the flag.

#### Scenario: A drive in flight on a listed machine
- **WHEN** `e`'s session holds a live claim on `far` and the owner types `/devkit roadmap stop`
- **THEN** `far`'s run file is stopping, the reply says the run is stopping, no end is recorded, and the run session's first call after `e`'s claim is released records the end as stopped

#### Scenario: A drive whose order was not confirmed
- **WHEN** `far` wrote `e`'s order, its answer was lost, `e`'s session claimed `e` on a turn of its own and the owner types the stop
- **THEN** `far`'s run file is stopping, no end is recorded, and the run session's first call after `e`'s claim is released, and a minute after the order, records the end as stopped

#### Scenario: The stop's answer is lost
- **WHEN** `far` writes the stop flag and its answer does not arrive
- **THEN** the reply says that `far` did not confirm the stop, the run stays stopping, and the run session's next call asks again

#### Scenario: Nothing in flight there
- **WHEN** `e` is ordered on `far`, no claim is live here or on `far`, no train claim is busy, and the owner types the stop
- **THEN** `far`'s run file is stopping and the run's end is recorded at once

#### Scenario: An order not taken up
- **WHEN** `e`'s order is on `far`, not taken up, and the stop's flag was written there
- **THEN** `e`'s next turn on `far` claims nothing

#### Scenario: A machine that does not answer the stop
- **WHEN** `far` does not answer when the owner types the stop
- **THEN** the reply names `far`, its error, `e` and the command to type there, the run stays stopping, and the run session's next call sends the flag again

#### Scenario: A run typed on that machine
- **WHEN** `far`'s run file records a run of the same roadmap typed on `far` that has not ended
- **THEN** that file is left as it was and `far` is named with that refusal

#### Scenario: A machine with nothing to stop
- **WHEN** the only item of `far` is archived or was never ordered
- **THEN** `far` is not asked

#### Scenario: The run typed again after a stop
- **WHEN** `e` was ordered on `far`, the run was stopped, and the owner types the run again with `e`'s session open
- **THEN** the run session's next call writes `e`'s order on `far`, which clears the flag, and sends `e`'s session one message

#### Scenario: Typed again after a stop with the session closed
- **WHEN** `e` was ordered on `far`, the run was stopped, and the owner types the run again with `e`'s session closed and `far` silent
- **THEN** `e`'s session is marked lost, and no later call writes `e`'s old order on `far` or sends that session a message, even once `far` answers

### Requirement: A run is not recorded stopped while an order may still arrive
While an order of an item that is not over was sent to a listed machine less than a minute ago and is not
confirmed, a stop SHALL not record the run's end, and the reply SHALL say that the order may still be on its
way. A later turn SHALL send the stop again before it records the end.

#### Scenario: A stop right after a lost answer
- **WHEN** the answer to `e`'s order was lost ten seconds ago, `far` answers that no claim is live, and the owner types the stop
- **THEN** no end is recorded and the reply names `e` and `far`; the run session's first call after the minute sends the stop to `far` again and records the end

#### Scenario: The second stop is lost
- **WHEN** the owner typed the stop while `e`'s order was written, `far` confirmed the order, and the stop sent after it does not arrive
- **THEN** the run stays stopping, and the run session's next call sends the stop again

### Requirement: Start anyway reaches the items a listed machine's load holds
On the owner's own message to start anyway, the permission SHALL be written, through the probe, into the
run file of each listed machine for the items of this run its load holds at that moment, ordered or
not, and for no other. It SHALL lift the load hold only. A machine that does not confirm it SHALL be named,
and the permission SHALL not be kept to be sent later: its items SHALL stay held, unless the write arrived
and only its answer was lost.

#### Scenario: An ordered item held there
- **WHEN** `e`'s drive on `far` holds for the load and the owner says to start anyway
- **THEN** `far`'s run file permits `e`, and the run session's next call wakes `e`'s session, which goes on whatever the load

#### Scenario: An item not yet ordered
- **WHEN** `e` is ready, `far`'s load is above the limit and the owner says to start anyway
- **THEN** `far`'s run file permits `e`, the run session's next call orders `e` when a place there is free, and the permission is gone here once the order is written

#### Scenario: An item whose order was not confirmed
- **WHEN** `far` wrote `e`'s first order, its answer was lost, `e`'s drive holds for the load there, every place of `far` is taken, and the owner says to start anyway
- **THEN** `far`'s run file permits `e`

#### Scenario: An item held for something else
- **WHEN** `e` holds for a place on `far`, or is not ordered and no place is left for it there, or waits for its `after:`, and the owner says to start anyway
- **THEN** no permission is written for `e`

#### Scenario: Start anyway against a stop or a train
- **WHEN** `far`'s load holds `e`, the owner said to start anyway, and the run is stopping or a train is ready to depart
- **THEN** the run session's call gives `e` no order and no wake-up; the stop or the train goes first

#### Scenario: A machine that does not take the permission
- **WHEN** `far` cannot be reached, or refuses because a run is typed there
- **THEN** the reply names `far` and `e`, no file permits `e`, and `e` is held until the owner says it again

#### Scenario: The permission's answer is lost
- **WHEN** `e` is ordered and held by `far`'s load, `far` writes the permission and its answer does not arrive
- **THEN** the reply says that `far` did not confirm it, no permission is kept here, and the run session's next call wakes `e`'s session

### Requirement: An ended run on a listed machine leaves nothing on the next order
Writing an order into a run file whose run has ended SHALL first make that file the file of a clone with
no run, keeping only the train's record, what the clone's other changes left and any live claim of another item, so that the ordered item is driven there as part of a run under way with the places the
order names.

#### Scenario: An order over an ended run
- **WHEN** `far`'s run file records an ended run with two places, a hold for `e` and a stop, and `e` is ordered there with one place
- **THEN** the file is a run under way with one place, `e`'s order and no hold for `e`, and it is not stopping

#### Scenario: An ended run's leftovers are not counted
- **WHEN** `far`'s run file records an ended run with an order never taken up
- **THEN** `far` answers no place taken by it

### Requirement: The machines setting is read on every turn
Each turn of the run's session SHALL reach a listed machine only by the entry the `machines` setting
holds on that turn. An item whose recorded machine left the setting SHALL get no order and no wake-up,
nothing SHALL be asked of that machine, and the turn SHALL name it.

#### Scenario: A machine that left the setting
- **WHEN** `e` was started on `far`, the owner took `far` out of the setting, and the run's session runs its call
- **THEN** nothing is run on `far`, `e` gets no order and no wake-up, and one line names `far`

#### Scenario: A changed entry
- **WHEN** the setting now gives `far` another folder and one place
- **THEN** the call asks `far` in that folder and orders by one place
