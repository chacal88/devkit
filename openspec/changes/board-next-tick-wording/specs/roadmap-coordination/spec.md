<!-- devkit-stage specs result=passed attempt=2 commit=9dff8550081398f0a0bd1dbed83fceb058b0f106 -->
# Spec Delta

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
- **WHEN** in a run whose file records its scheduled task, an open roadmap change has no claim and no wait recorded
- **THEN** its row is under "Under way" and says it goes on at the next tick

#### Scenario: GitHub does not answer
- **WHEN** an open roadmap change waits on GitHub because GitHub did not answer
- **THEN** its row is under "Under way" and says it is waiting on GitHub, which did not answer

#### Scenario: The board and the command agree
- **WHEN** `/devkit status` and the state command run on the same project and run file
- **THEN** every open roadmap change's block on the board is the block of its state in the command's output

## ADDED Requirements

### Requirement: The row of a ready change says how it goes on
On the board of a conducted run, the row of an open roadmap change with no claim, no wait and no line
SHALL say how it goes on: at the next tick when the run records its scheduled task; in its own session
when the run records no task and the change's item holds a session not marked lost; else that it has
no session and that typing `/devkit roadmap` again, with the roadmap's name for a named roadmap,
starts one, in English and in Brazilian Portuguese.

#### Scenario: An item with a live session
- **WHEN** a run of item sessions with no scheduled task records a session for `a`'s item, not marked lost, and `a` is open with no claim, no wait and no line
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

#### Scenario: A run with its scheduled task
- **WHEN** a run whose file records its scheduled task, with or without a live session recorded for `a`'s item, holds `a` open with no claim, no wait and no line
- **THEN** `a`'s row says, as before and byte for byte, that it goes on at the next tick of the run

#### Scenario: The state keeps its reason
- **WHEN** `/devkit status` prints its JSON board for a run of item sessions whose open change `a` is ready
- **THEN** `a`'s in-progress row carries the state `running` with the reason `ready`, "ready, waiting for someone to continue", as before
