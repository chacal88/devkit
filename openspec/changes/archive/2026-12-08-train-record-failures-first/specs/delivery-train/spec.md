<!-- devkit-stage specs result=passed attempt=1 commit=3fa3d01638026a1fe94573d0fbf77a9905aa3e5e -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The departure hands each suite run a report folder
Every whole-suite run of a departure, a bisection probe, the base's own run or `depart --update` SHALL get a new empty folder's absolute path in `DEVKIT_TRAIN_REPORT_DIR`. A report there SHALL never change the run's result, the command's exit code. A run with no readable report, or whose read reports name no failing test and no TAP file, SHALL leave the record as before this change, apart from naming a report it could not read: the last 80 lines of the output once its `pass` lines are dropped.

#### Scenario: A suite that writes no report
- **WHEN** the train's command writes nothing into the folder and fails with `beta`, the later of `alpha` and `beta`
- **THEN** `beta` leaves `red`, its `## Failure of` section holds the last 80 lines of the smallest red prefix's run once its `pass` lines are dropped and no failing test, and the train branch holds no folder `openspec/trains/1/`

#### Scenario: A report the departure cannot read
- **WHEN** the suite writes a report file of a version the departure does not know, or one that is not JSON
- **THEN** the record keeps the output tail, names that report file as not read with the reason, and the departure's result and its left entries are those of the same run with no report

#### Scenario: A green run that wrote a report
- **WHEN** the suite exits 0 and its report names a failing test
- **THEN** the run counts as passed and nobody leaves for it

#### Scenario: The command's other part fails
- **WHEN** the train's command is `node scripts/test-suite.mjs && python3 scripts/check.py`, the suite passes and writes a report with no failing test, and `check.py` fails with `beta`
- **THEN** `beta` leaves `red` with the output tail only

#### Scenario: The suite's pass lines leave the tail
- **WHEN** a red run's output holds lines that start `pass <seconds>s ` (the summary line of a passing file), a `FAIL` line, a `LEFT` line, lines that hold the word `pass` anywhere else or start `pass` without the seconds, and the `suite:` line
- **THEN** the run's tail, in its `## Failure of` section and in the reply of a red `depart --update`, holds no line that starts `pass <seconds>s ` and holds every other line in its order, the `FAIL`, `LEFT` and `suite:` lines included

#### Scenario: The window counts the lines left
- **WHEN** a red run's output holds 100 other lines, then 79 lines that start `pass <seconds>s `, a `FAIL` line and the `suite:` line
- **THEN** the tail holds the last 80 of the 102 lines left, the other lines from the 23rd on, the `FAIL` line and the `suite:` line, and a run whose output holds no line that starts `pass <seconds>s ` keeps the last 80 lines of its output as before
