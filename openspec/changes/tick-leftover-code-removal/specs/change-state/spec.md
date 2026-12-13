<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: A ready roadmap change of a run of item sessions is running with the reason ready
In a conducted roadmap run, a run of item sessions, an open roadmap change with no claim, no wait and no line, and a start not yet
open, SHALL give `running` with the reason `ready`, "ready, waiting for someone to continue", and
only its stage icon in the title.

#### Scenario: Waiting for its session
- **WHEN** in a run whose file records item sessions, roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a` is `running`, its reason is `ready` with "ready, waiting for someone to continue", and its title is `📝 a`

#### Scenario: A start waiting for a place
- **WHEN** the run file records change `x`, which has no folder yet, as a start handed
- **THEN** `x` is `running` with the reason `ready`, its stage is the opening of the change, and its title is `❓ x`

#### Scenario: No roadmap run file
- **WHEN** the project has no run file and the loop hands `a`'s proposal to its agent
- **THEN** `a` is plain `running`, with no reason

#### Scenario: A change outside the roadmap
- **WHEN** in a run whose file records item sessions, open change `z` is not a line of the roadmap
- **THEN** `z`'s state is the loop's, with no `ready` reason

#### Scenario: A run file that records only a task
- **WHEN** the only run file records a scheduled task an earlier version installed and no item, and roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a`'s state is the loop's, with no `ready` reason

## MODIFIED Requirements

### Requirement: Each entry carries the time its state began
Each entry of the state command SHALL carry `since`: the ISO UTC time of the roadmap run file's record
that decided its state (a stage or a wait in flight, a declared end, a line for the owner, a hold for a
place, the load or a dependency), or `null` when no such record decided it or the record holds no
readable time. A hold for a place, the load or a dependency SHALL keep its start time while the same
hold is recorded again. The time SHALL never come from the clock, file times, git or GitHub.

#### Scenario: A stage in flight
- **WHEN** the run file holds a stage of `a` in flight recorded at `2026-12-06T09:48:00.000Z`
- **THEN** `a` is `running` at that stage and its `since` is `2026-12-06T09:48:00.000Z`

#### Scenario: A wait on GitHub in flight
- **WHEN** the run file holds a wait on GitHub of `b` recorded at `2026-12-06T08:00:00.000Z`
- **THEN** `b` is `waiting-on-github` and its `since` is `2026-12-06T08:00:00.000Z`

#### Scenario: A line for the owner
- **WHEN** in a run whose file records item sessions and no end, the run file holds a line for `a`'s plan approval written at `2026-12-06T05:00:00.000Z`
- **THEN** `a` is `waiting-for-owner` and its `since` is `2026-12-06T05:00:00.000Z`

#### Scenario: A held change
- **WHEN** in a run whose file records item sessions and no end, the run file holds a hold of `c` for a place, the load or a dependency recorded at `2026-12-06T10:00:00.000Z`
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

#### Scenario: The same hold recorded again
- **WHEN** in a conducted run a hold of `c` for a place, the load or a dependency is recorded at `2026-12-06T10:00:00.000Z`, `c`'s own item turn claims `c`, and the drive records the same hold again at `2026-12-06T10:05:00.000Z` with no work handed to `c`'s session in between
- **THEN** `c`'s `since` is `2026-12-06T10:00:00.000Z`, and the hold's own record time is `2026-12-06T10:05:00.000Z`, so a wake-up of `c`'s session is given exactly as it was before the hold kept its first time

#### Scenario: Another hold, or work in between
- **WHEN** the second record is a hold for another reason, or for another dependency, or `c`'s session was handed work between the claim and the second record
- **THEN** `c`'s `since` is the second record's time

#### Scenario: The change's opening is work handed
- **WHEN** a hold of `c` for the load is recorded, `c`'s item turn claims `c`, the drive gives the session `c`'s opening, and a later call of the same drive records the hold for the load again
- **THEN** `c`'s `since` is the second record's time, and the same pair of records with no opening between them gives the first record's time

#### Scenario: A hold that does not say when it began
- **WHEN** a hold of `c` for a place, the load or a dependency holds only the time of its record, as every hold of a run file written before holds kept their first time does
- **THEN** `c`'s `since` is that record's time

### Requirement: A declared end records when it was declared
When a session declares an end of a change in a roadmap run (blocked, or waiting for the owner), or the
loop declares one itself (an id the change loop cannot open, a change only the base holds), the run
file's record of that end SHALL hold the time it was written, as an ISO UTC string. Nothing else that
the declaration writes or prints SHALL change.

#### Scenario: The session declares an end
- **WHEN** `roadmap-loop.mjs reply blocked --param id=a --param why=held` runs, then `reply waiting-pr-decision --param id=b --param url=<url>`
- **THEN** each record holds a time between the start and the end of its command, each command prints what it printed before, and `state --change a` gives `since` equal to `a`'s record's time

#### Scenario: The loop declares an end
- **WHEN** an item's drive ends `x` blocked because the change loop cannot open its id, or because only the base holds its folder
- **THEN** the declared record's time is the time the same write gives the hold and the line for the owner

## REMOVED Requirements

### Requirement: A ready roadmap change with no claim is running with the reason ready
**Reason**: Its scenarios "Waiting for the next tick" and "A change outside the roadmap" judge a run whose file
records its task, which is no longer a conducted run.
**Migration**: "A ready roadmap change of a run of item sessions is running with the reason ready".
