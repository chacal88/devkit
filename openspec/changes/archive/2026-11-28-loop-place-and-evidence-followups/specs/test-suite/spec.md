<!-- devkit-stage specs result=passed attempt=1 commit=34449c21f3372b87abd95204484aff04ff7b87f9 -->
# Spec Delta

## Purpose

Says what the repository's one test command reports and when it fails, so that a gate that runs it with a name
filter proves the tests of the files it names did run.

## ADDED Requirements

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
