<!-- devkit-stage specs result=passed attempt=1 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Each entry carries the time its state began
Each entry of the state command SHALL carry `since`: the ISO UTC time of the roadmap run file's record
that decided its state (a stage or a wait in flight, a declared end, a line for the owner, a hold for a
place, the load or a dependency), or `null` when no such record decided it or the record holds no
readable time. A hold for a place, the load or a dependency SHALL keep its start time only through
its claim's mark. The time SHALL never come from the clock, file times, git or GitHub.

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

## ADDED Requirements

### Requirement: A hold keeps its start time only through its claim's mark
A hold for a place, the load or a dependency SHALL keep its start time only when the drive that records
it again holds a claim taken from that hold, of the same reason and dependency, with no work handed to
the session in between. A hold recorded with no such claim (none, one the sweep or `helper-release`
dropped, or a session's own stale claim taken again) SHALL start a new time.

#### Scenario: A session's own stale claim taken again
- **WHEN** `c`'s item turn runs in the session whose own claim of `c`, marked from a hold, is stale, and the run file holds no hold of `c`
- **THEN** the claim the turn records carries no mark, and the hold its drive records next starts a new time

#### Scenario: A claim given back before the hold is recorded again
- **WHEN** a hold of `c` for the load is recorded, `c`'s item turn claims `c`, `helper-release` gives the claim back, and the next item turn's drive records the hold for the load again
- **THEN** `c`'s `since` is the time of that last record

#### Scenario: A hold recorded with no claim
- **WHEN** the run file holds a hold of `c` for the load that began earlier, no claim of `c`, and a drive's end records the same hold again
- **THEN** the hold records no start time of its own, and `c`'s `since` is the time of that record
