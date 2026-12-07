<!-- devkit-stage specs result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The number can change during a run
Typing `/devkit roadmap <n>` again while the run is under way (its scheduled task an earlier run
installed exists, or it records item sessions and no end) SHALL change the number of that run, from
any session of the clone. A higher number SHALL let more changes start; a lower one SHALL interrupt no
helper or item's session and only keep new claims and orders back until the changes holding places
fall below it.

#### Scenario: A higher number
- **WHEN** a run with the number 1 has one open change and the person types `/devkit roadmap 2` while another line is ready
- **THEN** the other change is started at a later tick, or by the order the run's session records on its next turn, and the change already open goes on

#### Scenario: A lower number
- **WHEN** a run with the number 3 has three changes holding places and the person types `/devkit roadmap 1`
- **THEN** no helper or item's session is stopped or interrupted, and no change takes a place or gets an order while two or more still hold one

### Requirement: Stopping a run lets each stage end
`/devkit roadmap stop` SHALL claim and order nothing new and let each helper or item's session in
flight finish the step it is in and record its wait; once none is in flight the run SHALL record its
end, as "A run's end is recorded with no task to delete" (`roadmap-conductor`) says, or, for a run
that still records an earlier task, as "A task an earlier run left is blocked and named once" says. The reply SHALL say where each open change stays. `/devkit roadmap` SHALL then go on from those
places.

#### Scenario: Stop with two stages under way
- **WHEN** the person types `/devkit roadmap stop` while two helpers or item sessions drive a stage each and a third change waits for the owner
- **THEN** the reply says the run is stopping and where each of the three stays, no claim or order is recorded after the two drives end, and the run's end is recorded once both released their claims

#### Scenario: The run after a stop
- **WHEN** the two drives ended and the person types `/devkit roadmap`
- **THEN** no scheduled task is recorded or created, the run's end is cleared, the item sessions still open are kept and sessions are started only for the queued items that have none, and the run's session orders or wakes each change, when it is ready, to go on from its files

### Requirement: The end of a run cleans up after itself
When a run ends with every line archived, or is stopped, the run file SHALL record the end, no
session SHALL delete, pause or run a scheduled task, and the watch of the typed session SHALL end once
no run is under way, after it has shown the line about deleting the task when an earlier run left one.
Only a process that is still a wait loop of the run SHALL be stopped; the record SHALL forget every wait
loop it was asked to stop.

#### Scenario: The last change archived
- **WHEN** the last change of the roadmap is archived and a tick, or the run's session's next call, finds it
- **THEN** the run file records the end, no claim and no wait loop of the run is left, and a scheduled task an earlier run left stays until the owner deletes it in the app

#### Scenario: A stop while two changes go on
- **WHEN** the owner types `/devkit roadmap stop` while `a`'s and `b`'s helpers or item sessions drive a stage each
- **THEN** no new claim or order is recorded, both drives finish their step and record their waits, and the next firing, or the run's session's next call, after that records the run's end

#### Scenario: A process that took a wait loop's number
- **WHEN** the run ends and a wait loop of the run is recorded under a process number that now belongs to a process that is not a wait loop
- **THEN** that process keeps running, and the run records no wait loop
