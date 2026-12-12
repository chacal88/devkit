<!-- devkit-stage specs result=passed attempt=1 commit=5a676ada605f4e35cd95276bb34b8d9ffaadf227 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The gates and the files at once are capped by the run file
In a conducted run, the gates in flight at once on a machine and each test run's files at once SHALL
be capped by the values the run file records: 2 gates and 4 files unless the owner's pack settings
say otherwise. A typed `/devkit roadmap` SHALL record them again from the settings. Every brief a
helper hands to a stage agent SHALL carry the cap. Outside a conducted run nothing SHALL be capped
but a call of the run's test command that names neither a change nor the train.

#### Scenario: The gates' cap
- **WHEN** the run file records 2 gates and three changes' gates ask to start at once
- **THEN** two run, and the third starts when one of them ends

#### Scenario: The files' cap
- **WHEN** the run file records 4 files at once and a gate of this repository's suite starts through the run's test command with `--concurrency=14`
- **THEN** the run's summary line reads `concurrency 4`

#### Scenario: The defaults and the settings
- **WHEN** the owner types `/devkit roadmap` with no test setting filled, then sets 3 gates and 6 files in the pack's settings and types `/devkit roadmap` again
- **THEN** the run file records 2 gates and 4 files after the first command, and 3 gates and 6 files after the second

#### Scenario: The brief carries the cap
- **WHEN** a helper hands `a`'s implementation to its agent with the run file recording 4 files at once
- **THEN** the brief tells the agent to run every test command through the run's test command and with at most 4 files at once

#### Scenario: A lone change
- **WHEN** a lone `/devkit change` runs its gate in a project with no conducted run
- **THEN** the gate starts at once, with no slot and no cap

#### Scenario: A change's or the train's call outside a run
- **WHEN** no run is conducted on the clone, another process holds the machine's whole-suite slot, and `test-run --change a --kind suite -- <command>` and then `test-run --train --kind suite -- <command>` are run
- **THEN** each command starts at once, neither prints a wait line, and the machine's record of test slots is left as it was

#### Scenario: A plain suite run
- **WHEN** another process holds the machine's whole-suite slot and `node scripts/test-suite.mjs` is started on its own, not through the run's test command
- **THEN** it runs at once and leaves the machine's record of test slots as it was

## ADDED Requirements

### Requirement: A typed test run takes the machine's slot outside a run
A call of the run's test command that names neither a change nor the train SHALL take its slot of the
machine's test slots in every project, whether a run is conducted on the clone or not, under the same
rules as a change's call, and SHALL record the folder name of the worktree it runs in as the slot's
holder. With no conducted run it SHALL count 2 gate slots and leave the caller's files-at-once setting
as it is; with one, that run's caps SHALL apply.

#### Scenario: Two whole suites outside a run
- **WHEN** no run file is on the clone and two calls of `test-run --kind suite -- <command>` are started together in the worktree folder `w`
- **THEN** the second says once `devkit-test: waiting for a whole-suite slot (w)`, its command starts only after the first command ended, and no slot is recorded after both end

#### Scenario: Three gates outside a run
- **WHEN** no run file is on the clone and three calls of `test-run --kind gate -- <command>` ask to start while the first two still run
- **THEN** the first two run at once, the third says once `devkit-test: waiting for a gate slot (2 of 2 in flight)`, and no command sees `DEVKIT_TEST_CONCURRENCY` unless the caller's environment set it

#### Scenario: Inside a conducted run
- **WHEN** a conducted run on the clone records 1 gate and 5 files at once, and two typed gate calls ask to start
- **THEN** the second says once `devkit-test: waiting for a gate slot (1 of 1 in flight)`, and the first one's command sees `DEVKIT_TEST_CONCURRENCY` set to 5, as a typed whole-suite call's command does

#### Scenario: An empty or missing change id
- **WHEN** `test-run --change '' --kind gate -- true` is run, or `--change` is given no value before `--`
- **THEN** it exits 3 and takes no slot
