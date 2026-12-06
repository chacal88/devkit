<!-- devkit-stage specs result=passed attempt=1 commit=0a4efc431a1b3e9bce2a6f0700066160d8eea8b0 -->
# Spec Delta

## ADDED Requirements

### Requirement: Each entry carries the time its state began
Each entry of the state command SHALL carry `since`: the ISO UTC time of the roadmap run file's record
that decided its state (a stage or a wait in flight, a declared end, a line for the owner, a hold for a
place, the load or a dependency), or `null` when no such record decided it or the record holds no
readable time. The time SHALL never come from the clock, file times, git or GitHub.

#### Scenario: A stage in flight
- **WHEN** the run file holds a stage of `a` in flight recorded at `2026-12-06T09:48:00.000Z`
- **THEN** `a` is `running` at that stage and its `since` is `2026-12-06T09:48:00.000Z`

#### Scenario: A wait on GitHub in flight
- **WHEN** the run file holds a wait on GitHub of `b` recorded at `2026-12-06T08:00:00.000Z`
- **THEN** `b` is `waiting-on-github` and its `since` is `2026-12-06T08:00:00.000Z`

#### Scenario: A line for the owner
- **WHEN** in a run whose file records its task, the run file holds a line for `a`'s plan approval written at `2026-12-06T05:00:00.000Z`
- **THEN** `a` is `waiting-for-owner` and its `since` is `2026-12-06T05:00:00.000Z`

#### Scenario: A held change
- **WHEN** in a run whose file records its task, the run file holds a hold of `c` for a place, the load or a dependency recorded at `2026-12-06T10:00:00.000Z`
- **THEN** `c` is `running` with that hold's reason and its `since` is the hold's time

#### Scenario: A declared end
- **WHEN** the run file holds an end declared for `a` with a time
- **THEN** `a`'s state is that end and its `since` is the end's time

#### Scenario: No record decides the state
- **WHEN** the project has no run file, or the run file names `a` only as a start, a live claim or a ready change with no line, or its state comes from the loop's action alone
- **THEN** `a`'s `since` is `null`

#### Scenario: A record with no readable time
- **WHEN** the record that decides `a`'s state was written before this field existed, or its time is not a string a date can be read from
- **THEN** `a`'s `since` is `null` and every other field of the entry is the one the same record gives

#### Scenario: The rest of the entry
- **WHEN** the same change is read with its run file's records holding their times, and with every time removed
- **THEN** both entries hold the same state, reason, stage, stage title, phase, icons, title, script, root, branch and stages, in the same order of changes

#### Scenario: The board and next
- **WHEN** `status --board` prints an in-progress row of this clone, and `next` prints an action outside a roadmap run
- **THEN** the row's state entry carries the same `since` as the state command's entry for that change, and the action's `state` carries `since` `null`

### Requirement: A declared end records when it was declared
When a session declares an end of a change in a roadmap run (blocked, or waiting for the owner), or the
loop declares one itself (an id the change loop cannot open, a change only the base holds), the run
file's record of that end SHALL hold the time it was written, as an ISO UTC string. Nothing else that
the declaration writes or prints SHALL change.

#### Scenario: The session declares an end
- **WHEN** `roadmap-loop.mjs reply blocked --param id=a --param why=held` runs, then `reply waiting-pr-decision --param id=b --param url=<url>`
- **THEN** each record holds a time between the start and the end of its command, each command prints what it printed before, and `state --change a` gives `since` equal to `a`'s record's time

#### Scenario: The loop declares an end
- **WHEN** a tick's drive ends `x` blocked because the change loop cannot open its id, or because only the base holds its folder
- **THEN** the declared record's time is the time the same write gives the hold and the line for the owner

### Requirement: The time changes no text output
The text outputs that read the state SHALL print the same text with and without `since`: the session
title, the status line and the text board of `/devkit status`.

#### Scenario: The text board
- **WHEN** `status` prints the board of a run whose records hold their times, and of the same run with every time removed
- **THEN** both outputs are byte-identical

#### Scenario: The status line
- **WHEN** the status line prints a change whose state entry carries a `since`
- **THEN** the line is the one it prints for the same entry with `since` `null`
