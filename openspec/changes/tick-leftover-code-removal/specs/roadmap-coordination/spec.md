<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: The roadmap command reads its number, a name or stop
`/devkit roadmap` SHALL take the number of changes that may be open at once from the word after it:
none is 1, a whole number written in digits from 1 to 99 is that number, and `stop` stops the run. `tick` SHALL
be no reserved word: it is read as any other word. Any other word, or a number below 1, SHALL be answered in one plain sentence
naming the word, and nothing SHALL be started or written.

#### Scenario: No number
- **WHEN** the person types `/devkit roadmap` in a project whose roadmap has three ready changes and none open
- **THEN** one change is started and the other two stay in the queue

#### Scenario: A number
- **WHEN** the person types `/devkit roadmap 3` in a project whose roadmap has three ready changes and none open
- **THEN** the three changes are started

#### Scenario: A word that is not a number
- **WHEN** the person types `/devkit roadmap many`, `/devkit roadmap 0`, `/devkit roadmap -1` or `/devkit roadmap 1.5`
- **THEN** the reply names the word and says the command takes a whole number from 1 up or `stop`, no change is started, and no file is written

#### Scenario: The arguments as typed
- **WHEN** the run receives the person's arguments as typed, `roadmap 2`, `roadmap stop`, `roadmap` or `roadmap many`, instead of the word alone
- **THEN** it reads them as `2`, `stop`, no number and `many`: the first call of `/devkit roadmap 2` starts the run with up to two changes, and `many` is answered by name

#### Scenario: Tick is a name
- **WHEN** the person types `/devkit roadmap tick` in a project with no `openspec/roadmaps/tick.md`
- **THEN** the reply says there is no roadmap named `tick` and lists the roadmaps there are, no change is started, and no file is written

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
- **WHEN** `a` is claimed by `avel` on `origin` and the typed session was killed
- **THEN** `a` is not opened again, no session is started for it on this machine, and the next typed command says once that another machine holds it

### Requirement: A run of item sessions ends by itself
A run SHALL end when every roadmap line of its queue is archived, the run's session's call that finds
it recording the end, or when a stop was asked and no drive is in flight. A run whose every open change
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

### Requirement: The row of a ready change says whether a session goes on with it
On the board of a conducted run, the row of an open roadmap change with no claim, no wait and no line
SHALL say how it goes on: in its own session when the change's item holds a session not marked lost;
else that it has no session and that typing `/devkit roadmap` again, with the roadmap's name for a named
roadmap, starts one, in English and in Brazilian Portuguese. No row SHALL name a tick.

#### Scenario: An item with a live session
- **WHEN** a run of item sessions records a session for `a`'s item, not marked lost, and `a` is open with no claim, no wait and no line
- **THEN** `a`'s row is under "Under way", says in English and in Brazilian Portuguese that `a` goes on in its own session, and says nothing about a tick

#### Scenario: An item whose session was lost
- **WHEN** the same run marks `a`'s session lost
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: An item the host refused
- **WHEN** the same run records no session for `a`'s item and the host's refusal to start it
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: An item not started yet
- **WHEN** the typed run recorded `a`'s item and no session was reported for it yet
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: A change that is no item of the run
- **WHEN** a run of item sessions records items for other changes only, and `a` is open on the roadmap with no claim, no wait and no line
- **THEN** `a`'s row says that `a` has no session and that typing `/devkit roadmap` again starts one

#### Scenario: A change of a named roadmap with no session
- **WHEN** the named roadmap `alpha` lists `a1`, its run of item sessions records no session for `a1`'s item, and `a1` is open with no claim, no wait and no line
- **THEN** `a1`'s row on the board says that `a1` has no session and that typing `/devkit roadmap alpha` again starts one, while a change of the default roadmap in the same case still reads, byte for byte, that typing `/devkit roadmap` again starts one

#### Scenario: A run file that records only a task
- **WHEN** a run file written by an earlier version records its scheduled task and no item, and holds `a` open with no claim, no wait and no line
- **THEN** the run is not conducted, and `a`'s row is the row of a change outside a conducted run

#### Scenario: The state keeps its reason
- **WHEN** `/devkit status` prints its JSON board for a run of item sessions whose open change `a` is ready
- **THEN** `a`'s in-progress row carries the state `running` with the reason `ready`, "ready, waiting for someone to continue", as before

### Requirement: A tick a requirement of this capability names is a session's turn
Wherever a requirement of this capability names a tick, a tick's session, a firing or the next tick, it
SHALL be read as the run's session's next call for the sweep, the orders and the train, and as the
item's session's next turn for a change's drive. No scheduled task SHALL be created, read or counted.

#### Scenario: A requirement that names the next tick
- **WHEN** a requirement of this capability says a change goes on at the next tick
- **THEN** the change goes on at its item's session's next turn after an order or a wake-up of the run's session

## MODIFIED Requirements

### Requirement: The board places each open change by its state
`/devkit status` SHALL place the row of each open change by the change's state as the state command
gives it: `waiting-for-owner` in the block of changes waiting for the owner, `blocked` in the blocked
block, `running` and `waiting-on-github` under way. Its blocks, its counts and the words of every row
SHALL stay as they are, but for the row of a ready change of a conducted run, which says how the
change goes on.

#### Scenario: One change in each state
- **WHEN** a run holds one change at the plan approval, one claimed and driven by its helper, one waiting on GitHub's checks, one blocked by red tests and one archived
- **THEN** the board lists the first under "Waiting for you", the second and third under "Under way", the fourth under "Blocked", and the archived one in no block

#### Scenario: A change with no session of its own
- **WHEN** a run file written before the run had a task says its changes run in sessions of their own, and open change `a` has no session recorded
- **THEN** that record is not read, and `a`'s row is the one its claim, its waits and its lines give

#### Scenario: A change waiting for the next tick
- **WHEN** in a run whose file records its item sessions and no end, an open roadmap change has no claim and no wait recorded
- **THEN** its row is under "Under way" and says it goes on at the next tick

#### Scenario: GitHub does not answer
- **WHEN** an open roadmap change waits on GitHub because GitHub did not answer
- **THEN** its row is under "Under way" and says it is waiting on GitHub, which did not answer

#### Scenario: The board and the command agree
- **WHEN** `/devkit status` and the state command run on the same project and run file
- **THEN** every open roadmap change's block on the board is the block of its state in the command's output

## REMOVED Requirements

### Requirement: The roadmap command reads its number
**Reason**: `tick` is no longer a reserved word (ADR 0054 decision 9 reverses ADR 0044 decision 1), so the scenario
"The tick's word" goes.
**Migration**: "The roadmap command reads its number, a name or stop".

### Requirement: A typed command or a tick resumes from the files
**Reason**: Its bookkeeping names the scheduled task, a tick resumes nothing any more, and its scenario "A change
claimed by another machine" names the `elsewhere` hold, which is deleted.
**Migration**: "A typed command resumes from the files".

### Requirement: A change claimed by another machine is driven here only from its pushed branch
**Reason**: The takeover by this machine's tick is deleted with the tick.
**Migration**: The roadmap-conductor requirement "A change opens on its own machine and is left to the machine that
claims it".

### Requirement: A tick leaves a line it cannot read unclaimed
**Reason**: The `tick` verb is deleted. `helper-next` and the board keep their own handling of an unreadable line.
**Migration**: None.

### Requirement: A run ends by itself
**Reason**: It speaks of the firings of the task and of the ticks refused before the model, which are deleted.
**Migration**: "A run of item sessions ends by itself".

### Requirement: The row of a ready change says how it goes on
**Reason**: The row "at the next tick of the run" and its scenario "A run with its scheduled task" are deleted: a run
that records only its task is no longer conducted.
**Migration**: "The row of a ready change says whether a session goes on with it".
