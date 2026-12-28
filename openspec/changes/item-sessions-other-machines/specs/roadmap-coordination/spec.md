<!-- devkit-stage specs result=passed attempt=5 commit=8c1bb3653200e741b41f81ac2231a6b12276e67a -->
# Spec Delta

## MODIFIED Requirements

<!-- Replaces "A change opens on the machine with the fewest open changes": "In a conducted run, each change a tick opens SHALL open on this machine, whatever the machines setting lists: a machine the app reaches as an SSH host holds no scheduled task and runs no conductor, so no change SHALL be opened for it. While this machine's load is at or above the limit, the start SHALL be held, with its line. The machines setting SHALL serve the board and the claims read on `origin`." -->
<!-- Replaces "A typed command resumes from the files": "Nothing SHALL be remembered between turns but the run's bookkeeping in its run file, kept outside every working tree; a typed run SHALL leave no scheduled task recorded there. A typed command, the run's session's call or an item's turn SHALL continue every open change from its files, starting no change twice and losing none." -->
<!-- Replaces "Stopping a run orders nothing new and records its end once none is in flight": "`/devkit roadmap stop` SHALL claim and order nothing new and let each helper or item's session in flight finish the step it is in and record its wait; once none is in flight the run SHALL record its end, as "A run's end is recorded with no task to delete" (`roadmap-conductor`) says. On a run file that records only an earlier task and no item session, the typed stop clears the task, names it and records no end. The reply SHALL say where each open change stays." -->
<!-- Replaces "The owner can start held changes anyway": "While a start is held by the load, the owner's own message saying to start anyway, typed in the session the run was typed in, SHALL let the next tick claim the changes held at that moment whatever the load. It SHALL hold for those changes only: a change that becomes ready later SHALL be held again and its hold line shown again. Nothing but the owner's own message SHALL start a held change." -->
<!-- Replaces "A run of item sessions ends by itself": "A run SHALL end when every roadmap line of its queue is archived, the run's session's call that finds it recording the end, or when a stop was asked and no drive is in flight. A run whose every open change waits for the owner or is blocked SHALL keep its item sessions waiting until an answer or a fix makes an item ready. A wait on GitHub SHALL have no time limit." -->

### Requirement: A change opens on the machine with the fewest open changes
In a conducted run, each change this machine's sessions open SHALL open on this machine, whatever the machines
setting lists: the run places no change on another machine. An item a listed machine already holds is
opened or driven by its own session there. While this machine's load is at or above the limit, the start SHALL be
held, with its line. The machines setting SHALL serve the board, the claims read on
`origin` and the items those machines hold.

#### Scenario: The fewest open changes
- **WHEN** this machine holds two open changes, `avel` holds one, both answer, the load is below the limit, and line `e` is ready at a tick
- **THEN** `e` is opened on this machine, not for `avel`

#### Scenario: A tie
- **WHEN** this machine and `avel` hold one open change each, both answer and the load is below the limit
- **THEN** the ready change is opened on this machine

#### Scenario: Several ready lines
- **WHEN** this machine and `avel` hold nothing, three lines are ready and the load is below the limit
- **THEN** the first three ticks open them, all on this machine, because the grill and the plan take no place

#### Scenario: Loaded and nobody answers
- **WHEN** the load reads 92 with the limit 80 and `avel` does not answer
- **THEN** no change is opened, and the hold line and the board say the start is held

#### Scenario: Loaded while a listed machine answers
- **WHEN** the load reads 92 with the limit 80 and `avel` answers
- **THEN** no change is opened, and the hold line and the board say the start is held

#### Scenario: An item a listed machine already holds
- **WHEN** the run file records `e` as placed on the listed machine `avel` and `e` is not open anywhere
- **THEN** `e` is not opened on this machine, and `e`'s session on `avel` opens it there on its order

### Requirement: A typed command resumes from the files
Nothing SHALL be remembered between turns but the run's bookkeeping in its run file, kept outside
every working tree; a typed run SHALL leave no scheduled task recorded there. A typed command, the run's session's call
or an item's turn SHALL continue every open change from its files, starting no change twice and losing
none.

#### Scenario: The typed session is killed
- **WHEN** the session the owner typed the run in is killed while two item sessions drive a stage each
- **THEN** both sessions record their waits, the next typed command goes on from the files, and no change is opened twice

#### Scenario: The command typed in a new session
- **WHEN** `/devkit roadmap 2` is typed in a new session while the run's item sessions are recorded
- **THEN** no session is started twice for an item whose session is live, the claims and lines are kept, and the new session shows the lines for the owner

#### Scenario: Another session reads the number
- **WHEN** `/devkit status` is typed in another session of the same repository during a run with the number 3
- **THEN** its first line shows the open changes of 3

#### Scenario: A change claimed by another machine
- **WHEN** `a` is claimed by `avel` on `origin`, the machines setting does not list `avel`, and the typed session was killed
- **THEN** `a` is not opened again, no session is started for it on this machine, and the next typed command says once that `avel` holds it and is not in the setting

#### Scenario: A change claimed by a listed machine
- **WHEN** `a` is claimed by `avel` on `origin`, the machines setting lists `avel`, and the typed session was killed
- **THEN** the next typed command keeps `a`'s session on `avel` when it is open and starts one there when it is not, and starts none on this machine

### Requirement: Stopping a run orders nothing new and records its end once none is in flight
`/devkit roadmap stop` SHALL claim and order nothing new and let each helper or item's session in
flight finish the step it is in and record its wait; once none is in flight, here or on a listed
machine, the run SHALL record its end, as "A run's end is recorded with no task to delete" (`roadmap-conductor`) says. On a run file that
records only an earlier task and no item session, the typed stop clears the task, names it and records no end.
The reply SHALL say where each open change stays.

#### Scenario: Stop with two stages under way
- **WHEN** the person types `/devkit roadmap stop` while two helpers or item sessions drive a stage each and a third change waits for the owner
- **THEN** the reply says the run is stopping and where each of the three stays, no claim or order is recorded after the two drives end, and the run's end is recorded once both released their claims

#### Scenario: Stop with a stage under way on a listed machine
- **WHEN** the person types `/devkit roadmap stop` while the only drive in flight is `e`'s on `avel`
- **THEN** the reply says the run is stopping, `e`'s drive finishes the step it is in, and the run's end is recorded once `avel` answers that no claim is live

### Requirement: The owner can start held changes anyway
While a start is held by the load, the owner's own message saying to start anyway, typed in the
session the run was typed in, SHALL let the next tick claim the changes held at that moment whatever
the load. It SHALL hold for those changes only: a change that becomes ready later SHALL be held again
and its hold line shown again. Nothing but the owner's own message SHALL start a held change. The changes a
listed machine's load holds are held changes too.

#### Scenario: Start anyway
- **WHEN** two places are free, two items are held by the load at 95 with the limit 80, and the owner says to start anyway
- **THEN** the next ticks claim both items and no line about the hold is shown

#### Scenario: A change ready later
- **WHEN** after that, in the same run, a third item becomes ready to take a place with the load still at 95
- **THEN** its start is held, the hold line is shown again, and the owner is asked again

#### Scenario: No kept permission
- **WHEN** the held changes were claimed anyway
- **THEN** the run's bookkeeping holds nothing that starts a later change

#### Scenario: Start anyway for a change on a listed machine
- **WHEN** `e` is held by the load of `avel`, another item of `avel` is held for a place, and the owner says to start anyway
- **THEN** `e` goes on whatever the load of `avel`, and the other item stays held

### Requirement: A run of item sessions ends by itself
A run SHALL end when every roadmap line of its queue is archived, the run's session's call that finds
it recording the end, or when a stop was asked and no drive is in flight, a listed
machine that holds an ordered item and does not answer counting as one in flight. A run whose every open change
waits for the owner or is blocked SHALL keep its item sessions waiting until an answer or a fix makes an
item ready. A wait on GitHub SHALL have no time limit.

#### Scenario: Everything archived
- **WHEN** the run's session runs its call and every line of the queue is archived
- **THEN** the run's end is recorded, and the reply says the roadmap is done

#### Scenario: Every place filled by changes waiting for the owner or blocked
- **WHEN** every open change waits for the owner or is blocked
- **THEN** no item's session is ordered, and `/devkit status` lists, for each, the owner's gate or the reason it is blocked

#### Scenario: A run that was stopped
- **WHEN** a stop was asked and the last item's session in flight records its wait
- **THEN** the run session's next call records the run's end, and no claim is recorded
