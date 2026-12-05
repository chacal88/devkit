# test-suite Specification

## Purpose
Says what the repository's one test command reports and when it fails, so that a gate that runs it with a name
filter proves the tests of the files it names did run.

## Requirements

### Requirement: A name-filtered run fails on a judged file where no test ran
When `scripts/test-suite.mjs` runs with `--test-name-pattern=` or `--test-skip-pattern=`, a judged file is one named
as a file argument or chosen by an `--own-files` selection of files. A judged file in which no test passed or failed
SHALL be `FAIL`, and its summary line SHALL name it and end `no test ran under <the patterns>`, so the run exits 1
even when other files ran tests. A skipped or todo test SHALL NOT count as run.

#### Scenario: A pattern that matches no test of the named file
- **WHEN** `node scripts/test-suite.mjs --test-name-pattern=^nothing <file>` runs and no test of `<file>` has a matching name
- **THEN** it exits 1 and the summary holds a `FAIL` line for `<file>` ending `no test ran under --test-name-pattern=^nothing`

#### Scenario: A pattern that matches a test of the named file
- **WHEN** the same run uses a pattern that matches a test of `<file>` and that test passes
- **THEN** it exits 0 and the summary line of `<file>` is `pass`

#### Scenario: One empty file among two
- **WHEN** a filtered run names two files, a test runs and passes in the first and none runs in the second
- **THEN** it exits 1, the second file's line is `FAIL` and says no test ran, and the first file's line is `pass`

#### Scenario: A skip pattern that leaves nothing to run
- **WHEN** `--test-skip-pattern=<re>` skips every test of a named file
- **THEN** the run fails the same way, the line ending `no test ran under --test-skip-pattern=<re>`

#### Scenario: Only skipped tests match
- **WHEN** the only tests of a named file that the pattern matches are marked skip or todo
- **THEN** the file is `FAIL` and its line says no test ran

#### Scenario: A filtered selection under own-files
- **WHEN** `node scripts/test-suite.mjs --own-files --test-name-pattern=<re>` selects files and no test of one selected file matches
- **THEN** it exits 1 and that file's line says no test ran under the pattern

### Requirement: Runs outside the filtered rule keep their result
A run without a name pattern, a filtered run with no file argument and no `--own-files`, and an `--own-files` run that
selects no test file or the whole suite SHALL keep today's exit code and lines. A file with no test SHALL not fail
them.

#### Scenario: An unfiltered run over a file with no test
- **WHEN** `node scripts/test-suite.mjs <file>` runs on a file that holds no test and exits 0 on its own
- **THEN** the run exits 0 and the file's line is `pass`

#### Scenario: A filtered run over the whole suite
- **WHEN** `node scripts/test-suite.mjs --test-name-pattern=<re>` runs with no file argument and no `--own-files`, and the pattern matches tests of one file only
- **THEN** every file that passes is `pass` and the run exits 0

#### Scenario: Own files that select no test file
- **WHEN** `node scripts/test-suite.mjs --own-files --test-name-pattern=<re>` runs and the own files select no test file
- **THEN** it exits 0 and prints its `selected no test file` line, as without the pattern

### Requirement: The suite's converted tests run on a fake git unless the real-git switch is set
A run of `scripts/test-suite.mjs` with `DEVKIT_SUITE_GIT` unset or empty SHALL send every git call of a converted test, its child Node processes included, to the fake git and to no `git` program. With `DEVKIT_SUITE_GIT=real` the same tests SHALL run on real git and keep their names and results.

#### Scenario: No switch
- **WHEN** `node scripts/test-suite.mjs` runs with `DEVKIT_SUITE_GIT` unset and a counting `git` first on `PATH`
- **THEN** the counted calls come only from the real-layer tests and from the runner's own reads, and every converted test passes

#### Scenario: The switch set
- **WHEN** `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs` runs
- **THEN** every git call goes to real git, the run passes, and its sorted test names equal those of the run without the switch

### Requirement: An unknown switch value is a usage error
The runner SHALL refuse a `DEVKIT_SUITE_GIT` value other than empty or `real` before any file runs, exiting 2 with a message on standard error that names the value and the two accepted values, and a test file run on its own SHALL fail the same way.

#### Scenario: A misspelled value
- **WHEN** `DEVKIT_SUITE_GIT=Real node scripts/test-suite.mjs` runs
- **THEN** it exits 2, runs no file, and standard error names `Real` and the two accepted values

### Requirement: The whole-suite runs that guard the base run on real git
The train's command (`devkit.delivery.train` in `openspec/config.yaml`) and CI's `check` job on a push to `main` SHALL set `DEVKIT_SUITE_GIT=real`. When `--own-files`, with or without `--direct`, falls back to the whole suite because the branch is a train branch, the runner SHALL run every file with the switch set. A change's own pull request and a local `--own-files` run of either tier SHALL keep the fake.

#### Scenario: A train's pull request
- **WHEN** `node scripts/test-suite.mjs --own-files` runs with `GITHUB_HEAD_REF=train/7`
- **THEN** it selects the whole suite and each file runs with `DEVKIT_SUITE_GIT=real`

#### Scenario: The direct tier on a train branch
- **WHEN** `node scripts/test-suite.mjs --own-files --direct` runs with `GITHUB_HEAD_REF=train/7`
- **THEN** it selects the whole suite and each file runs with `DEVKIT_SUITE_GIT=real`

#### Scenario: A change's pull request
- **WHEN** the same command runs on a change branch and selects files
- **THEN** each selected file runs with the switch as the caller set it, unset in CI's pull request job

### Requirement: The fake refuses what it cannot answer
The fake SHALL answer only the command forms of its table, from the repository the test built through it. A command, a flag or a git environment variable outside the table SHALL fail the test with a message naming `git` and its arguments, even when the code under test catches the error; the fake SHALL never answer it with empty output and a zero exit.

#### Scenario: A subcommand the table lacks
- **WHEN** code under a converted test runs `git bisect start`
- **THEN** the call exits non-zero and the test fails with a message naming `git bisect start`

#### Scenario: A refusal the code under test swallows
- **WHEN** a hook wraps the refused call in a try/catch and goes on
- **THEN** the test still fails, naming the refused command

### Requirement: The real layer stays on real git
The tests of what reads or changes a repository for real (among them the guard's git readings, the collectors' contract, the train's and the release's merges, worktree creation, a change's open and push, a read of the suite's own checkout, a repository another program reads, a git state or form the fake does not hold), of git as a diff tool on no repository (`git diff --no-index`), and of the fake or the seam against real git SHALL use real git with or without the switch.

#### Scenario: A release merge test without the switch
- **WHEN** a test of `release-merge.mjs` that merges a branch runs with `DEVKIT_SUITE_GIT` unset
- **THEN** its git calls reach real git and the counting `git` on `PATH` counts them

### Requirement: Production scripts reach git only through the seam
A suite test SHALL fail, naming the file and the line, when a production script under the suite's four folders spawns git outside the seam, unless the spawn is one of the listed exceptions. No production script SHALL read the switch or the fake's variables, or import the fake, so no hook uses the fake outside a test run.

#### Scenario: A new direct spawn
- **WHEN** a production script under `plugins/openspec/hooks/` gains `spawnSync('git', ...)` outside the seam
- **THEN** the seam check fails and names that file and line

#### Scenario: A hook outside a test run
- **WHEN** a hook runs in a project with `DEVKIT_SUITE_GIT` and `DEVKIT_GIT_FAKE_STATE` set and no preload
- **THEN** it spawns real git exactly as before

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
