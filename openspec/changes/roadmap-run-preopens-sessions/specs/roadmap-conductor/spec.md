<!-- devkit-stage specs result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Spec Delta

## ADDED Requirements

### Requirement: One typed command starts one waiting session per item
`/devkit roadmap [<name>] [round <k>] [<n>]`, typed in a project set up for devkit, SHALL start on
that typed turn one session of the project per pending, unticked, unarchived item of the chosen
roadmap and round, an item whose `after:` is not archived included, with no limit of its own, and
SHALL record each item's session in that roadmap's run file. An item the host refuses SHALL be listed
as without a session.

#### Scenario: Two pending items
- **WHEN** the owner types `/devkit roadmap` in a project whose roadmap holds `a` and `b (after: a)` unticked and no run file
- **THEN** two sessions of the project are started on that turn, the run file records one session for `a` and one for `b`, and no change folder, worktree or branch exists for either

#### Scenario: One round of a named roadmap
- **WHEN** the owner types `/devkit roadmap alpha round 2` and `alpha` has unticked lines in rounds 1 and 2
- **THEN** sessions are started only for round 2's unticked lines, recorded in `alpha`'s run file

#### Scenario: Ticked and archived lines
- **WHEN** the roadmap holds `a` unticked, `c` ticked and `d` archived
- **THEN** a session is started for `a` only

#### Scenario: The host refuses one start
- **WHEN** the host refuses the start of `b`'s session and accepts `a`'s
- **THEN** the run file records `a`'s session and `b` without one, and the owner's reply names `b` as without a session with the host's words

#### Scenario: A report of a start the run does not wait for
- **WHEN** the run's session reports a session for `z`, which the run file does not record, and a second session for `a`, whose session is already recorded
- **THEN** neither report changes the run file, `a` keeps its recorded session, and both are listed as ignored

#### Scenario: A report of the starts that is no list
- **WHEN** the run's session reports the host's answers to the starts with a body that is not a JSON array
- **THEN** the report is refused with the loop's usage error and the run file is as it was before the report

#### Scenario: A task report given to the typed run
- **WHEN** the typed run is called with a report of a scheduled task, as an earlier version of the skill made it
- **THEN** the call is refused as an unknown option and nothing is written

### Requirement: Item sessions start only on the typed turn and only on this machine
No item's session SHALL be started on a turn the owner did not type, on another machine, or over SSH.
An item another machine holds SHALL be listed as without a session.

#### Scenario: A report's turn
- **WHEN** an item session's end-of-turn report starts a turn of the run's session and an item has no session
- **THEN** no session is started on that turn, and the item stays without one until the owner types the command again

#### Scenario: An item another machine holds
- **WHEN** `e` has no folder on this machine and its claim on `origin` names the machine `avel`
- **THEN** no session is started for `e`, the reply names `e` as held by another machine, and nothing is run on `avel`

### Requirement: A typed run creates no scheduled task
The typed run SHALL create no scheduled task, install no tick and have no fallback to one. Where the
host offers no session-start tool, one line SHALL say so, and nothing SHALL be written or started. A
typed run on a run file that records a scheduled task from an earlier run SHALL clear that record and
name the task for the owner to delete in the app.

#### Scenario: No task
- **WHEN** the owner types `/devkit roadmap 2`
- **THEN** no scheduled task is created and the run's output asks for none

#### Scenario: A host without the session tool
- **WHEN** the owner types `/devkit roadmap` in a host whose session-start tool does not load
- **THEN** one line says the roadmap needs the app's session tools, no run file is written and no session is started

#### Scenario: A task left by an earlier run
- **WHEN** the default run file records the scheduled task `t-1` and the owner types `/devkit roadmap`
- **THEN** the run file records no task, the reply names `t-1` to delete in the app, and sessions are started for the pending items

### Requirement: A started session waits for its order
Until its order is recorded in the run file, an item's session SHALL print one waiting line on each
turn and end the turn; it SHALL open no change and create no worktree, branch, change folder, claim
or file, and SHALL ask nothing.

#### Scenario: The first turn
- **WHEN** `b`'s session runs its first turn and the run file records no order for `b`
- **THEN** it prints one line saying `b` waits for its order, the run file and the repository are as before the turn, and no question is asked

#### Scenario: A session that is no longer the item's
- **WHEN** a session whose first message names `b` with a marker the run file no longer records for `b` runs its turn
- **THEN** it prints one line saying it is no longer `b`'s session and does nothing else, whatever the order

### Requirement: The run's session orders each item once, when it is ready
The session the run was typed in SHALL record an item's order in the run file and then send the
item's session one message, by itself, only when the item is ready: it has a session, its `after:`
items are archived, a place is free, the machine's load is below its limit or the owner said to
start anyway, the run is not stopping, and no train is ready to depart. An item SHALL be ordered at
most once.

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
- **THEN** `a` gets no order, and the run's session says that `a` is ready and held by the machine's load, with the load and the limit, and that the owner may say to start anyway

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
- **WHEN** `a`'s order is recorded and the run's session runs its call again
- **THEN** no second order is recorded for `a`

#### Scenario: An item without a session
- **WHEN** `b` is ready but the host refused its session
- **THEN** no order is recorded for `b`

### Requirement: A message carries only an order or a wake-up
A message from the run's session to an item's session SHALL say only that the item's session reads its
files again, with the call that reads them; it SHALL carry no decision, no owner's answer and no gate.
Every message after an item's order SHALL be a wake-up, sent only when the item's wait has ended and
at most once per state of the item.

#### Scenario: The order's message
- **WHEN** `a`'s order is sent
- **THEN** the message's first line is a complete sentence naming `a`, and the message holds no owner's words and no gate answer

#### Scenario: A wake-up after an owner's answer
- **WHEN** the owner answered `a`'s plan approval in the run's session and `a` holds no live claim
- **THEN** the answer is written in `a`'s files, and `a`'s session gets one wake-up message

#### Scenario: No second wake-up for the same state
- **WHEN** the run's session runs its call twice with `a`'s state unchanged since the last wake-up
- **THEN** one wake-up was sent

### Requirement: An ordered session drives its change with the typed run as its go-ahead
On its order an item's session SHALL claim its item and drive its change as a tick's session does,
opening it with `change-loop.mjs open` with no typed command: the owner's typed `/devkit roadmap` is
that go-ahead. The `devkit` skill SHALL stay not invocable by the model. At each wait the session SHALL
record the wait, release its claim and end its turn.

#### Scenario: The order opens the change
- **WHEN** `a`'s session reads its recorded order and `a` has no folder and no branch
- **THEN** it opens `a` in its own worktree with `change-loop.mjs open`, and no command is typed in that session

#### Scenario: The skill stays typed only
- **WHEN** the `devkit` skill's frontmatter is read
- **THEN** it holds `disable-model-invocation: true`

#### Scenario: A wait
- **WHEN** `a`'s drive reaches its plan approval
- **THEN** the run file holds the owner's line for `a`, `a` has no claim, and `a`'s session ends its turn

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
- **WHEN** `a`'s order is recorded, its session closed, and the owner types the command again
- **THEN** one session is started for `a`, no second order is recorded, and the new session gets a wake-up and goes on from `a`'s files

### Requirement: The run's session sweeps and dispatches the train on its own turns
On each of its turns while the run is under way (the owner's typed turns, an item session's end-of-turn
report, the end of its watch of the owner's list), the run's session SHALL sweep the run (archived
items, ended GitHub waits, stale claims), hand each gate the standing answers delegate to be recorded,
and dispatch the train when a change has boarded and no train runs. Nothing SHALL run on a timer.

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

### Requirement: An ordered session claims its item only when nothing holds it back
On a turn after its order, an item's session SHALL claim its item only when the run is not stopping,
no other session holds a live claim on it, and its recorded wait, if any, has ended; otherwise it
SHALL claim nothing, write nothing and end its turn. A session that already holds the item's live
claim SHALL go on with that claim.

#### Scenario: A stopping run
- **WHEN** `a`'s session reads its recorded order while the run is stopping and it holds no claim on `a`
- **THEN** it prints one line saying the run is stopping, records no claim, and ends its turn

#### Scenario: Another session holds the claim
- **WHEN** `a`'s session reads its recorded order while another session holds a live claim on `a`
- **THEN** it records no claim, changes nothing in the run file, and ends its turn

#### Scenario: Its own claim
- **WHEN** `a`'s session reads its recorded order while it holds the live claim on `a`
- **THEN** it gets the claim again and goes on with `a`'s drive

#### Scenario: A wait that has not ended
- **WHEN** `a`'s session reads its recorded order while `a` waits on GitHub and the wait's next look is not due
- **THEN** it prints one line saying `a` waits until the run wakes the session, records no claim, and ends its turn

#### Scenario: A wait that has ended
- **WHEN** `a`'s session reads its recorded order and `a`'s recorded wait has ended
- **THEN** it records its claim on `a`, the wait is gone from the run file, and it goes on with `a`'s drive

### Requirement: A session that does not take its message is marked lost
When the run's session cannot send a message to an item's session, the run SHALL mark that session
lost, keep the item's order, and say that the item lost its session and that typing the command again
starts a new one. A mark asked for an item the run does not know, or for one with no recorded session
or already marked, SHALL change nothing.

#### Scenario: A message that errs
- **WHEN** the run's session sends `b`'s order and the host answers with an error
- **THEN** the run file marks `b`'s session lost, `b`'s order is kept, and the reply says `b` lost its session and to type `/devkit roadmap` again

#### Scenario: An item the run does not know
- **WHEN** a mark is asked for `z`, which the run file records no session for
- **THEN** the run file is as it was and no line is said

#### Scenario: A session marked once
- **WHEN** a mark is asked for `b`, whose session is already marked lost
- **THEN** the run file is as it was

### Requirement: A run's end is recorded with no task to delete
After `/devkit roadmap stop` with no claim live and no train claim busy, or on the run session's call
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

### Requirement: A task an earlier run left is blocked and named once
A run whose file still records a scheduled task an earlier version installed SHALL end as before:
once no run records the task, the hook SHALL block every later firing before the model, the owner's
one list SHALL say once that the owner deletes the task with one click in the app, and no session
SHALL delete, pause or run it.

#### Scenario: A run that still records an earlier task
- **WHEN** a run file written by an earlier version records a scheduled task, a tick finds every queued item archived, and no other run records the task
- **THEN** the run file records the run's end, the owner's list holds one line saying to delete the task in the app, and no call to delete, pause or run the task is made

#### Scenario: Every firing after the end
- **WHEN** that task fires three times after the recorded end of every run
- **THEN** each firing is blocked by the hook with no model call, and the task stays in the app's list until the owner deletes it

### Requirement: In a run of item sessions the run's session and the item's session do the tick's work
In a run whose file records item sessions and no scheduled task, wherever a requirement of this
capability names a tick or the next tick, the sweep, the delegated gates, the train's dispatch and the
orders SHALL be done by the run's session on its next turn, and a change's drive SHALL be done by its
item's session on its turn after its order or a wake-up, under the same rules. No tick SHALL serve
such a run.

#### Scenario: A change that stopped with work left
- **WHEN** `a`'s session released its claim without recording a wait, and `a`'s next stage is ready
- **THEN** the run session's next call wakes `a`'s session once, and `a`'s session claims `a` and goes on from its files

#### Scenario: A firing of a task an earlier run left
- **WHEN** a scheduled task an earlier run left fires while the only run file of the project records item sessions and no task
- **THEN** the firing is blocked by the hook with no model call, and no item is claimed by a tick

## MODIFIED Requirements

### Requirement: A boarded change gets its train dispatched
When a change of a conducted run boards the delivery train, the next tick, or in a run of item
sessions the run session's next turn, SHALL dispatch the train before it claims or orders any change,
unless a train already runs. No boarded change SHALL wait without a dispatch. A drive that ends with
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

### Requirement: The task fires every five minutes and a tick sweeps the run
A scheduled task an earlier run installed SHALL fire every five minutes. A tick that passes the
prompt hook SHALL first read each queued change's state, record the holds that state settles, answer
the pending request files it may answer, take over the stale claims, and only then claim one item.
The typed run SHALL install no task.

#### Scenario: The schedule
- **WHEN** a run file records a scheduled task an earlier run installed
- **THEN** the task's schedule is every five minutes

#### Scenario: A pull request merged between ticks
- **WHEN** `a` waits on GitHub and its pull request merged since the last tick
- **THEN** the tick's sweep records `a`'s new state, and `a` is claimable in the same tick

#### Scenario: A change that stopped with work left
- **WHEN** `a`'s helper released its claim without recording a wait, and `a`'s next stage is ready
- **THEN** the tick claims `a` and its helper goes on from the files

### Requirement: The tick's session that holds the train's claim opens the train's pull request
The pull request hook SHALL let the session that holds the train's live claim (a tick's session, or in
a run of item sessions the session the run was typed in) open the pull request of a `train/<n>` branch
whatever changes are active on the default branch. It SHALL refuse that pull request to any other
session, an item's session included, and to a stage agent while a train claim is live, and to a tick's
session or an item's session that holds no live train claim. A `train/<n>` pull request opened by a
session that is neither a tick's nor an item's while no train claim is live SHALL be judged as before.

#### Scenario: The train's pull request with several active changes
- **WHEN** the tick's session that holds the train's live claim runs the train loop's `gh pr create --base main --head train/3 ...` and two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

#### Scenario: The typed run's session holds the train's claim
- **WHEN** in a run of item sessions the session the run was typed in holds the train's live claim and runs the train loop's `gh pr create --base main --head train/3 ...` while two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

#### Scenario: A train's pull request typed by a session that does not hold the train
- **WHEN** another session, an item's session or a stage agent runs `gh pr create --head train/3` while the train's claim is live, or a tick's session or an item's session runs it with no live train claim, with or without an active change
- **THEN** the hook refuses it, naming the pull request of `train/3` and saying that this session does not hold the train's live claim

## REMOVED Requirements

### Requirement: One typed command installs one scheduled task
**Reason**: ADR [roadmap-run-preopens-sessions] decision 1 reverses ADR 0044 decision 1: the typed run
starts one waiting session per item and creates no scheduled task.
**Migration**: type `/devkit roadmap` as before; it starts the item sessions ("One typed command starts
one waiting session per item"). A task an earlier run left is named once for the owner to delete in the
app ("A typed run creates no scheduled task"). Its firings are refused before the model once no run
file records it; while another roadmap's run file still records it, its ticks serve that run until
that roadmap is typed again.

### Requirement: The run ends and its task is blocked
**Reason**: a typed run records no scheduled task (ADR [roadmap-run-preopens-sessions] decision 1), so
a run's end names no task of its own; the requirement's scenarios assume a task every run records.
**Migration**: "A run's end is recorded with no task to delete" holds the end of a run of item
sessions, and "A task an earlier run left is blocked and named once" holds, unchanged, the end of a run
whose file still records an earlier task.

### Requirement: The run's scheduled task is the id the app gave
**Reason**: the typed run no longer reads a report of a created or listed task (`--after task=...`),
so it records no task id at all (ADR [roadmap-run-preopens-sessions] decision 1).
**Migration**: none needed: a task id recorded by an earlier version is still read by the prompt hook
("A firing is read by its task's id or that id with the app's suffix", unchanged) until a typed run of
that roadmap clears it and names it for the owner to delete.
