<!-- devkit-stage specs result=passed attempt=4 commit=d2c327f5796089bfe5bcca36758210313f54d26a -->
# Spec Delta

## MODIFIED Requirements

### Requirement: One whole suite at a time on a machine, the train's first
Among the test runs that take a slot (requirement "The test runs that take a slot of the machine"),
at most one whole-suite run SHALL be in flight on one machine at a time, across every clone of that
machine, whether a run is conducted or not. A test run whose process is gone SHALL hold no slot.

#### Scenario: Two whole suites
- **WHEN** `a`'s whole suite runs and `b`'s evidence starts its whole suite on the same machine
- **THEN** `b`'s run waits, says once that it waits for a whole-suite slot, and starts when `a`'s ends

#### Scenario: The train first
- **WHEN** `a`'s whole suite runs, the train's departure asks for its suite, and then `b` asks for its whole suite
- **THEN** the train's suite starts when `a`'s ends, and `b`'s starts only after the train's

#### Scenario: Gates wait for the train
- **WHEN** the train's departure asks for its suite while one gate of `a` runs, and then `b`'s gate asks to start
- **THEN** the train's suite starts when `a`'s gate ends, `b`'s gate says once that it waits for the train's suite, and starts only after the train's suite ends

#### Scenario: Two clones on one machine
- **WHEN** a second clone of the project on the same machine has its own run, and both runs ask for a whole suite
- **THEN** one whole suite runs at a time

#### Scenario: A killed test run
- **WHEN** a gate's process is killed and leaves its slot recorded
- **THEN** the next test run that asks takes that slot

#### Scenario: A gate under a change's whole suite
- **WHEN** `a`'s whole suite runs and `b`'s gate asks to start, through the run's test command or as a direct start of the test runner
- **THEN** `b`'s gate says once `devkit-test: waiting for a whole-suite slot (a)` and starts only after `a`'s whole suite ends

#### Scenario: A change's whole suite under gates
- **WHEN** the gates of `a` and `b` run and `c` asks for its whole suite, and then `d`'s gate asks to start
- **THEN** `c`'s whole suite says once `devkit-test: the whole suite waits for 2 test runs to end (a, b)` and starts when both gates have ended, and `d`'s gate says once `devkit-test: waiting for a whole-suite slot (c)` and starts only after `c`'s whole suite ends

#### Scenario: The train before a waiting whole suite
- **WHEN** `a`'s gate runs, `c`'s whole suite waits for it, and then the train's departure asks for its suite
- **THEN** once `a`'s gate ends the train's suite starts first, and `c`'s whole suite starts only after the train's suite ends

#### Scenario: A departure outside the run's test command
- **WHEN** a lone `/devkit train` departs, its suite runs in detached worktrees, while `a`'s gate runs and `c`'s whole suite waits for it
- **THEN** each of the departure's suite runs is the train's: it waits with the train's line, and starts before `c`'s whole suite once `a`'s gate ends

### Requirement: The gates and the files at once are capped by the run file
In a conducted run, the gates in flight at once on a machine and each test run's files at once SHALL
be capped by the values the run file records: 2 gates and 4 files unless the owner's pack settings
say otherwise. A typed `/devkit roadmap` SHALL record them again from the settings. Every brief a
helper hands to a stage agent SHALL carry the cap.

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
- **WHEN** a lone `/devkit change` runs a gate command other than the repository's test runner in a project with no conducted run
- **THEN** the gate starts at once, with no slot and no cap

#### Scenario: A change's or the train's call outside a run
- **WHEN** no run is conducted on the clone, another process holds the machine's whole-suite slot, and `test-run --change a --kind suite -- <command>` and then `test-run --train --kind suite -- <command>` are run, `<command>` not the repository's test runner
- **THEN** each command starts at once, neither prints a wait line, and the machine's record of test slots is left as it was

#### Scenario: A plain suite run
- **WHEN** another process holds the machine's whole-suite slot and `node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` is started on its own, not through the run's test command
- **THEN** it says once `devkit-test: waiting for a whole-suite slot (<holder>)`, starts no test file until the holder's slot is free, and leaves no slot of its own recorded after it ends

#### Scenario: A third direct gate
- **WHEN** two gates hold slots on the machine and a third run of named test files is started directly
- **THEN** the third says once `devkit-test: waiting for a gate slot (2 of 2 in flight)` and starts when one of the two ends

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

#### Scenario: The train first outside a run
- **WHEN** no run file is on the clone, a typed whole suite of `w` runs, the repository's test runner on the branch `train/7` asks for the whole suite, and then a typed gate asks to start
- **THEN** the train's run says once `devkit-test: waiting for a whole-suite slot (w)`, the gate says once `devkit-test: waiting for the train's suite`, the train's run starts when `w`'s ends, and the gate only after the train's run

## ADDED Requirements

### Requirement: The test runs that take a slot of the machine
The test runs that take a slot of the machine's test slots SHALL be every run of the repository's
test runner that starts a test file in a checkout holding `plugins/openspec/hooks/deliver-check.mjs`,
however it is started, and every call of the run's test command that names neither a change nor the
train or is made on a clone where a run is conducted. A run under its caller's slot SHALL count as its
caller's run, and any other test command SHALL take no slot.

#### Scenario: Another test command outside a run
- **WHEN** no run is conducted on the clone, another process holds the machine's whole-suite slot, and `test-run --change a --kind suite -- <command>` is run, `<command>` not the repository's test runner
- **THEN** the command starts at once with no wait line, and the machine's record of test slots is left as it was

#### Scenario: The runner started directly
- **WHEN** another process holds the machine's whole-suite slot and `node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` is started on its own
- **THEN** it says once `devkit-test: waiting for a whole-suite slot (<holder>)` and starts no test file until the holder's slot is free

### Requirement: A whole suite and a gate never run together
Among the test runs that take a slot, a whole-suite run and a gate SHALL never be in flight together
on one machine: a gate SHALL wait while a whole suite runs or waits for the gates to end, and a
change's whole suite SHALL wait for the gates in flight, holding back every new gate while it waits.
Excepted is the rest of a caller's run after a whole run under its gates ended: it holds no slot
(test-suite, "A whole run under its callers' gates takes the whole-suite slot").

#### Scenario: A gate beside a whole suite
- **WHEN** `a`'s whole suite runs and `b`'s gate asks to start
- **THEN** `b`'s gate starts only after `a`'s whole suite ends

### Requirement: No test run starts while the train's suite runs or waits
While the train's suite runs or waits to run, no other test run that takes a slot SHALL start on the
machine: a change's whole suite and every new gate SHALL wait for the train's end; the train's SHALL wait only
for the runs already started, and SHALL start before a change's whole suite that waits.

#### Scenario: A gate beside the train's suite
- **WHEN** the train's suite runs and `b`'s gate asks to start
- **THEN** `b`'s gate starts only after the train's suite ends

### Requirement: A direct start of the test runner counts gate slots
The repository's test runner started directly, not through the run's test command, SHALL count 2
gate slots whether a run is conducted on the clone or not, and SHALL cap no files. Outside a
conducted run no other test command SHALL be capped but a call of the run's test command that names
neither a change nor the train.

#### Scenario: A direct run with both gate slots taken
- **WHEN** no run is conducted on the clone, two gates hold slots and the repository's test runner is started directly on a named test file
- **THEN** it starts that file only after one of the two gates ends

### Requirement: A nested test run runs under its caller's slot
A call of the run's test command, or a run of the repository's test runner, whose ancestor process
holds a recorded slot SHALL run under that slot and take none of its own, the caller known by the
process tree alone, so that a caller of an older pack that hands its command nothing counts too. A
whole suite under gate slots only SHALL drop every gate of its ancestors and take the whole-suite
slot.

#### Scenario: A whole suite inside a whole suite's command
- **WHEN** `test-run --kind suite -- node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- <command>` runs
- **THEN** the inner command starts at once, neither call prints a wait line, and while it runs the machine records only the outer call's whole-suite slot

#### Scenario: A gate inside a gate's command, and inside a whole suite's
- **WHEN** a typed gate's command runs `test-run --kind gate -- <command>`, and a typed whole suite's command does the same
- **THEN** each inner command starts at once with no wait line, and while it runs the machine records only the outer call's slot

#### Scenario: A whole suite inside a gate's command
- **WHEN** a typed gate's command runs `test-run --kind suite -- <command>` while no other test run holds a slot
- **THEN** while the inner command runs the machine records the inner call's whole-suite slot and no gate of the outer call, and after both end it records no slot

#### Scenario: A caller of an older pack
- **WHEN** a process records its own whole-suite slot and starts `test-run --kind suite -- <command>` as its child, handing it nothing, as an installed `test-run` older than this change does
- **THEN** the inner command starts at once with no wait line, and the machine records only the outer process's slot while it runs

### Requirement: The run's test command gives its slot back on a hang-up
A call of the run's test command that took a slot SHALL give it back, end its command's process group
and exit with the code of the signal on SIGINT, SIGTERM and SIGHUP alike.

#### Scenario: A hang-up
- **WHEN** a typed `test-run --kind suite -- sh -c 'sleep 30'` gets SIGHUP while its command runs
- **THEN** it exits 129, the `sleep` process is gone, and the machine records no slot of the call
