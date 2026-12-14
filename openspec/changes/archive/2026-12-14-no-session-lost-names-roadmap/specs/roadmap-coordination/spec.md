<!-- devkit-stage specs result=passed attempt=1 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The row of a ready change says whether a session goes on with it
On the board of a conducted run, the row of an open roadmap change with no claim, no wait and no line
SHALL say how it goes on: when the change's item holds a session not marked lost, in its own session,
or that the run is stopping while it is; else that it has no session and that typing its run's command
again starts one, in English and in Brazilian Portuguese. No row SHALL name a tick.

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

#### Scenario: An item with a live session while the run stops
- **WHEN** the same run is stopping and records a session for `a`'s item, not marked lost, and `a` is open with no claim, no wait and no line
- **THEN** `a`'s row says, in English and in Brazilian Portuguese, that the run is stopping, and does not say that `a` goes on in its own session

#### Scenario: An item with no session while the run stops
- **WHEN** the same stopping run records no live session for `a`'s item
- **THEN** `a`'s row says, as when the run is not stopping, that `a` has no session and that typing its run's command again starts one

#### Scenario: A stopping run with a task an earlier version left
- **WHEN** the same stopping run also records, beside its items, a scheduled task an earlier version left
- **THEN** `a`'s row says that the run is stopping, as for the items alone

#### Scenario: A run file that records only a task
- **WHEN** a run file written by an earlier version records its scheduled task and no item, and holds `a` open with no claim, no wait and no line
- **THEN** the run is not conducted, and `a`'s row is the row of a change outside a conducted run

#### Scenario: The state keeps its reason
- **WHEN** `/devkit status` prints its JSON board for a run of item sessions whose open change `a` is ready
- **THEN** `a`'s in-progress row carries the state `running` with the reason `ready`, "ready, waiting for someone to continue", as before

## ADDED Requirements

### Requirement: The command to type again names the item's roadmap and round
The command that the board's no-session row and the lost-session line name SHALL be `/devkit roadmap`,
then ` <name>` for a named roadmap, then ` round <k>` when the item's record was kept by a round run;
`default` and the number of places SHALL never be written. A typed run SHALL record its round on each
item of its queue it keeps, a typed run with no round SHALL remove it, and a stop SHALL change neither.

#### Scenario: An item of a round run of the default roadmap
- **WHEN** the owner typed `/devkit roadmap round 1` and `a`, an item of that run, has no live session
- **THEN** `a`'s board row and its lost-session line name `/devkit roadmap round 1`, in English and in Brazilian Portuguese

#### Scenario: An item of a round run of a named roadmap
- **WHEN** the owner typed `/devkit roadmap alpha round 2` and `a1`, an item of that run, has no live session
- **THEN** `a1`'s board row and its lost-session line name `/devkit roadmap alpha round 2`

#### Scenario: A run typed with no round after a round run
- **WHEN** the owner typed `/devkit roadmap round 1`, then `/devkit roadmap`, and `a` is an item of both runs with no live session
- **THEN** `a`'s board row and its lost-session line name `/devkit roadmap`, with no round

#### Scenario: A stop keeps the round
- **WHEN** the owner typed `/devkit roadmap round 1`, then `/devkit roadmap stop`, while another item's session holds a live claim
- **THEN** the run file still records round `1` on each item of the run

#### Scenario: A run file that records no round
- **WHEN** the run file of a named roadmap `alpha` records `a1`'s item with no round, as every run file written before this requirement does
- **THEN** `a1`'s board row and its lost-session line name `/devkit roadmap alpha`

#### Scenario: A change that is no item of the run
- **WHEN** after `/devkit roadmap round 1` the board reads `b`, open on the roadmap and no item of that run
- **THEN** `b`'s row names `/devkit roadmap`, with no round
