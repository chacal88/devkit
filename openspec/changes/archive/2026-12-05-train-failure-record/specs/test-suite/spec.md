<!-- devkit-stage specs result=passed attempt=2 commit=00a80403d978007ccc795146e1d4485bf6c252e4 -->
# Spec Delta

## ADDED Requirements

### Requirement: The runner writes a failure report only when asked
When `DEVKIT_TRAIN_REPORT_DIR` names a folder, `scripts/test-suite.mjs` SHALL write there, once its files have run, a versioned report naming each failing test's file, name and error, with the TAP of each failing file; without the variable it SHALL write no report. No test file it starts SHALL see the variable, and the report SHALL never change the run's exit code.

#### Scenario: A failing test with the folder set
- **WHEN** `node scripts/test-suite.mjs` runs with `DEVKIT_TRAIN_REPORT_DIR` set to an empty folder, and one test of `a.test.mjs` fails while `b.test.mjs` passes
- **THEN** it exits 1, the folder holds one report naming `a.test.mjs`, the failing test's name and its error, and the TAP of `a.test.mjs`, and no TAP of `b.test.mjs`

#### Scenario: A green run with the folder set
- **WHEN** the same run has no failing file
- **THEN** it exits 0 and the folder holds one report with no failing test and no TAP

#### Scenario: A file that fails with no failing test
- **WHEN** a test file throws before any test runs, or leaves a file in its temporary folder
- **THEN** the report names that file with no test name and, as the error, the end of the file's output or the names it left, and keeps its TAP

#### Scenario: The folder not set
- **WHEN** `node scripts/test-suite.mjs` runs without `DEVKIT_TRAIN_REPORT_DIR`
- **THEN** it writes no report anywhere and its output and exit code are those of a run before this change

#### Scenario: A failing todo test
- **WHEN** the runner's failing-tests reporter (`scripts/test-suite-failed.mjs`) reads a file holding a failing test and a failing todo test
- **THEN** it names the failing test and not the todo test

#### Scenario: A test file does not see the variable
- **WHEN** a run with `DEVKIT_TRAIN_REPORT_DIR` set starts a test file that records its environment
- **THEN** that file's environment has no `DEVKIT_TRAIN_REPORT_DIR`
