<!-- devkit-stage specs result=passed attempt=1 commit=d091094036273ddc570d301932e0eed026bda3c0 -->
# Spec Delta

## ADDED Requirements

### Requirement: A test slot taken more than two hours ago holds no slot
A test slot recorded on the machine SHALL hold no slot once the time it was taken is more than two
hours old, even while a process with its process id is alive. A slot taken two hours ago or less, or
whose recorded time cannot be read as a date, SHALL be judged by its process alone. Every reader of
the machine's test slots and every test run that asks for one SHALL judge a slot alike.

#### Scenario: A process id given again
- **WHEN** a gate's slot was taken three hours ago, a live process now has that slot's process id, and with the gates' cap at 1 another gate asks to start
- **THEN** the new gate starts at once, and the old slot is no longer recorded

#### Scenario: Two hours exactly
- **WHEN** a gate's slot was taken exactly two hours ago, its process is alive, and with the gates' cap at 1 another gate asks to start
- **THEN** the new gate waits for a gate slot

#### Scenario: No readable time
- **WHEN** a whole suite's slot records an empty time, or a time that is not a date, its process is alive, and another whole suite asks to start
- **THEN** the second whole suite waits for the whole-suite slot

#### Scenario: A train's wait past the bound
- **WHEN** the train's wait for the whole-suite slot was recorded three hours ago, its process is alive, the train does not ask again, and a change's whole suite asks to start
- **THEN** the change's whole suite starts at once

#### Scenario: A train's suite past the bound is no work
- **WHEN** a train claim's last heartbeat is older than the idle bound, no departure holds the train's lock, and the only train suite recorded on the machine was taken three hours ago by a live process
- **THEN** the next tick reads no departure at work and claims the train again
