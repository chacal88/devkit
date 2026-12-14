<!-- devkit-stage specs result=passed attempt=3 commit=d0cfa26eb4e63fea9157dde8ebe072e471bd1b54 -->
# Spec Delta

## ADDED Requirements

### Requirement: The runner takes the machine's test slot itself
`scripts/test-suite.mjs` SHALL take a slot of the machine's test slots after its selection and before
its first test file starts: the whole-suite slot for a whole run (no file argument and no
`--own-files`, or an `--own-files` run that selects the whole suite), and a gate slot for every other
run that starts a test file. A run that starts no test file SHALL take none. A run started directly
SHALL count 2 gate slots.

#### Scenario: A run that starts no file
- **WHEN** a whole suite holds the slot and the runner is started with `--own-files` on a branch whose own files select no test file, or with an unknown option
- **THEN** it ends at once with its usual output and exit code, prints no wait line, and the machine's record of test slots is left as it was

### Requirement: A checkout without the ledger module takes no slot
A runner whose checkout holds no `plugins/openspec/hooks/deliver-check.mjs` SHALL take no slot, wait
for none, print nothing about a slot, and run its files as it did before the machine's test slots
existed.

#### Scenario: A tree without deliver-check.mjs
- **WHEN** a whole suite holds the slot and a whole run starts in a tree that holds the runner and test files but no `plugins/openspec/hooks/deliver-check.mjs`
- **THEN** it starts its files at once, prints no `devkit-test:` line, and the machine's record of test slots is left as it was

### Requirement: The runner waits for a taken slot and names its holder
A run whose slot is taken SHALL print one wait line naming the holder, start no test file until the
slot is free, and then run as it would have; it SHALL never refuse a run for a taken slot, and the
wait SHALL add no exit code. A run's holder SHALL be `@train` when `DEVKIT_TRAIN_REPORT_DIR` is set or
the branch is `train/<n>`, and otherwise the folder name of the checkout it runs in.

#### Scenario: A selective run under a held whole suite
- **WHEN** a whole suite of `w` holds the machine's whole-suite slot and `node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` is started
- **THEN** it prints once `devkit-test: waiting for a whole-suite slot (w)`, prints no `start` line while `w` holds the slot, and runs `a.test.mjs` once the slot is free

#### Scenario: Each kind of selective run
- **WHEN** a whole suite holds the slot and an `--own-files` run that selects some files, with and without `--direct`, is started
- **THEN** each prints its `selected` lines, then the same wait line, and no `start` line while the slot is held

#### Scenario: Under the train's suite
- **WHEN** the train's suite holds the slot and a selective run is started
- **THEN** it prints once `devkit-test: waiting for the train's suite` and no `start` line while the train's suite runs

#### Scenario: A whole run under gates
- **WHEN** gates of `a` and `b` hold slots and `node scripts/test-suite.mjs` is started in the folder `w`
- **THEN** it prints once `devkit-test: the whole suite waits for 2 test runs to end (a, b)`, no `start` line until both gates end, and while it waits a selective run started on the machine prints once `devkit-test: waiting for a whole-suite slot (w)`

#### Scenario: An own-files run that selects the whole suite
- **WHEN** a gate holds a slot and an `--own-files` run selects the whole suite because git cannot tell the own files
- **THEN** it waits as a change's whole run, with `devkit-test: the whole suite waits for 1 test runs to end (<owner>)`

#### Scenario: The train's run
- **WHEN** a gate holds a slot and a whole run starts on the branch `train/7`, or with `DEVKIT_TRAIN_REPORT_DIR` set in a detached worktree as a departure runs it
- **THEN** it prints once `devkit-test: the train waits for 1 test runs to end`, records the train's wait, and starts before a change's whole suite that waits

#### Scenario: A ledger that cannot be used
- **WHEN** the machine's record of test slots cannot be written (its folder is a file), or its lock stays held past the lock's wait
- **THEN** the run prints one line `devkit-test: the test-slot ledger cannot be used: <why>` on stderr, starts no test file and exits 1

### Requirement: A runner does not wait for its own caller
Save for a whole run under only gates, a runner whose ancestor process holds a whole-suite or gate
slot the machine records SHALL run under that slot and take none of its own, whether that ancestor is a call of the run's test command of any
version, another runner, or any process that recorded the slot; an ancestor's whole-suite slot SHALL
win over an ancestor's gate slot. With an unreadable process tree no caller SHALL be known; a process
that is not an ancestor SHALL be no caller.

#### Scenario: A selective run inside a gate's command
- **WHEN** `test-run --kind gate -- node scripts/test-suite.mjs plugins/openspec/hooks/a.test.mjs` runs
- **THEN** the runner starts at once with no wait line, and while it runs the machine records only the call's gate slot

#### Scenario: A run inside a whole suite's command
- **WHEN** `test-run --kind suite -- node scripts/test-suite.mjs`, and the same with a named test file, run
- **THEN** each runner starts at once with no wait line, and while it runs the machine records only the call's whole-suite slot

#### Scenario: Under an ancestor's suite and an ancestor's gate
- **WHEN** an installed `test-run --kind suite` older than this change runs an installed `test-run --kind gate`, which records its gate beside the suite and runs `node scripts/test-suite.mjs`
- **THEN** the runner starts at once with no wait line, and while its files run the machine records the outer whole-suite slot and the inner gate slot and nothing of the runner

#### Scenario: A caller that hands nothing
- **WHEN** a process records its own gate slot and starts the runner on a named test file as its child with no variable of its own, as an installed `test-run` older than this change does
- **THEN** the runner starts at once with no wait line, and while it runs the machine records only that process's gate slot

#### Scenario: A runner started by a test file
- **WHEN** a test file of a selective run starts another selective run on the same machine's record of test slots
- **THEN** the inner runner starts at once with no wait line, and while it runs the machine records only the outer run's gate slot

#### Scenario: A sibling's slot
- **WHEN** a process that is not the runner's ancestor holds the whole-suite slot and a selective run is started
- **THEN** the runner waits for its own slot

### Requirement: A whole run under its callers' gates takes the whole-suite slot
A whole run whose ancestors hold gate slots and no whole-suite slot SHALL drop every gate slot of its
ancestors and take the whole-suite slot in their place.

#### Scenario: A whole run inside a gate's command
- **WHEN** `test-run --kind gate -- node scripts/test-suite.mjs` runs while no other test run holds a slot
- **THEN** while its files run the machine records the runner's whole-suite slot and no gate slot of the call

### Requirement: The runner gives its slot back
A runner that took or waited for its own slot SHALL leave no slot or wait of its own recorded when it
ends and when it gets SIGINT, SIGTERM or SIGHUP, waiting or running, and SHALL remove no slot or wait
of another process but its ancestors' gates under a whole run. A signal SHALL end the run with exit
code 130, 143 or 129, and a signal while it waits SHALL start no test file. A slot it cannot give back
SHALL print one warning line and leave the run's exit code as it was.

#### Scenario: A run that ends
- **WHEN** a selective run waited for a whole suite, then ran and passed, while another gate's slot stayed recorded
- **THEN** it exits 0, and the machine records the other gate's slot and nothing of the runner

#### Scenario: A signal while it waits
- **WHEN** a waiting selective run gets SIGINT, another SIGHUP, and a whole run waiting for gates gets SIGTERM
- **THEN** they exit 130, 129 and 143, start no test file, and the machine records the holders' slots as before and neither runner's slot or wait

#### Scenario: A signal while its files run
- **WHEN** a whole run and a selective run each get SIGINT, then SIGTERM, then SIGHUP, each in a pair of runs of its own, while one of their files runs and the machine records another process's entry
- **THEN** each exits 130, 143 or 129, and the machine records the other process's entry and nothing of the runner

#### Scenario: A slot that cannot be given back
- **WHEN** a selective run's files pass and the lock of the machine's record of test slots is held past the lock's wait when the run gives its slot back
- **THEN** it prints `devkit-test: the test slot could not be given back: <why>` once on stderr, keeps its `suite:` line and exits 0
