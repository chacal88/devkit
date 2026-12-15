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

### Requirement: Which deleted own paths read the base
Under `--own-files`, the deleted-path rule SHALL apply only to an own path that is absent from disk and
that no entry of the current `scripts/test-map.json` covers, an entry with an empty list counting as
none; the old side of a rename counts. A deleted suite test, a deleted path under `openspec/` and a
deleted Markdown file outside `plugins/` SHALL keep their result, and so SHALL a path on disk, a
deleted path the current map covers and a train branch.

#### Scenario: A deleted file no current entry covers
- **WHEN** the branch deletes `plugins/x/gone.mjs`, the current map has no entry covering it, and the run is `node scripts/test-suite.mjs --own-files`
- **THEN** the selection for that path reads the map and the test files at the tip of `origin/<base>`

#### Scenario: The same path on disk
- **WHEN** `plugins/x/gone.mjs` is an own path that exists on disk and no entry covers it
- **THEN** the run selects the whole suite naming it, as before, and reads nothing at `origin/<base>`

#### Scenario: A deleted file under a folder key of the current map
- **WHEN** the deleted path is under a folder key of the current map whose list names tests
- **THEN** it selects that key's tests, as before, and prints no `deleted` line

#### Scenario: A deleted file under a current key with an empty list
- **WHEN** the deleted path is under a folder key of the current map whose list is empty
- **THEN** the deleted-path rule applies to it

#### Scenario: The old side of a rename
- **WHEN** the branch renames `plugins/x/old.mjs` to `plugins/x/new.mjs` and no current entry covers `plugins/x/old.mjs`
- **THEN** `plugins/x/old.mjs` takes the deleted-path rule and `plugins/x/new.mjs` takes the rule it takes today

#### Scenario: Deleted paths that keep their result
- **WHEN** the branch deletes a suite test file, a file under `openspec/` or a Markdown file outside `plugins/`
- **THEN** each selects what it selects today and no `deleted` line is printed

#### Scenario: A train branch
- **WHEN** the branch is `train/<n>` and it deletes a file no current entry covers
- **THEN** the run selects the whole suite because it is a train branch, as before

### Requirement: A deleted own path takes the base map's entry first
Such a path SHALL select the tests that the map at the tip of `origin/<base>` names for it, by its exact
key, else its longest folder key, keeping only tests that are still suite test files on the branch.
In `--direct`, when its exact key has a `direct` entry in the base map, it SHALL select only that
entry's tests, kept the same way. It SHALL print
`deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>`.

#### Scenario: The base map's exact key
- **WHEN** the base map has `"plugins/x/gone.mjs": ["plugins/openspec/hooks/a.test.mjs"]` and `"scripts/test-map.json": ["plugins/openspec/hooks/a.test.mjs"]`, and the branch deletes `plugins/x/gone.mjs` and drops its key, so `scripts/test-map.json` is an own path too
- **THEN** the run prints `deleted plugins/x/gone.mjs: the entry plugins/x/gone.mjs of scripts/test-map.json at origin/main` and `selected plugins/openspec/hooks/a.test.mjs by plugins/x/gone.mjs, scripts/test-map.json`, and starts only that file

#### Scenario: A folder key of the base map
- **WHEN** the base map has no exact key for the deleted path but has the folder keys `plugins/x/` and `plugins/`
- **THEN** it selects the tests of `plugins/x/` and its line names the entry `plugins/x/`

#### Scenario: Some tests of the base entry are gone
- **WHEN** the base entry names two test files and the branch deleted one of them
- **THEN** only the remaining one is selected by the path

#### Scenario: The direct tier with a base direct entry
- **WHEN** the run is `--own-files --direct` and the base map's exact key of the deleted path has a `direct` entry
- **THEN** only the remaining tests of that `direct` entry are selected by the path, after the `tier: direct` line

#### Scenario: The direct tier with a base direct entry whose tests are all gone
- **WHEN** the run is `--own-files --direct`, the base map's exact key of the deleted path has a `direct` entry, every test of that `direct` entry is gone from the branch's suite, and a suite test at the base names the path
- **THEN** the path takes the name search, not the base `files` list, and prints `deleted <path>: named by tests at origin/<base>`

#### Scenario: The direct tier without a base direct entry
- **WHEN** the run is `--own-files --direct` and the base entry of the deleted path is a folder key, or an exact key with no `direct` entry
- **THEN** the path selects the remaining tests of that entry, as in the full tier

### Requirement: A deleted own path with no usable base entry takes the tests that name it
When the base map has no entry for the path, every test of the entry is gone from the branch's suite,
or the base map cannot be read or is not JSON, the path SHALL select the suite test files still on the
branch whose `*.test.mjs` text at the tip of `origin/<base>` holds its full repository path, a comment
included. It SHALL print `deleted <path>: named by tests at origin/<base>`.

#### Scenario: No base entry, a test names the path in a comment
- **WHEN** no base entry covers the deleted path and a suite test file at the base holds the path in a comment line
- **THEN** that test is selected by the path and the run prints `deleted <path>: named by tests at origin/main`

#### Scenario: Every test of the base entry is gone
- **WHEN** the base entry of the deleted path names only test files the branch deleted, and another suite test names the path
- **THEN** the path selects the test that names it and prints the named-by-tests line

#### Scenario: The base map cannot be read or is not JSON
- **WHEN** `scripts/test-map.json` is absent at the base, or is not JSON there
- **THEN** the base-map rule is skipped and the name search selects the tests that name the path

#### Scenario: Names that do not count
- **WHEN** a suite test at the base holds only the deleted file's basename, a fixtures module at the base holds the full path, or a test that holds the full path is no longer on the branch
- **THEN** none of them is selected by the path

### Requirement: The whole suite runs only when no rule resolves a deleted path
When neither rule finds a test for a deleted path, or git fails during the search, the run SHALL select
the whole suite. Its reason SHALL name every path no rule resolved, then add
` (deleted, and no entry or test at origin/<base> names: <paths>)`, or, after a git failure,
` (deleted, and git failed searching origin/<base> for <paths>: <why>)`. A path that resolved SHALL NOT
be named in the reason and SHALL still print its `deleted` line.

#### Scenario: Nothing names the deleted path
- **WHEN** no base entry covers the deleted path `plugins/x/gone.mjs` and no suite test at the base holds it
- **THEN** the run prints `selected the whole suite: no entry of scripts/test-map.json covers plugins/x/gone.mjs (deleted, and no entry or test at origin/main names: plugins/x/gone.mjs)` and starts every suite file

#### Scenario: Git fails in the name search
- **WHEN** git writes an error line while searching the test files at `origin/<base>` for the deleted path, whatever its exit status (an unreadable object gives `error:` lines with status 0 or 1), or exits with a status over 1
- **THEN** the whole suite runs and the reason ends ` (deleted, and git failed searching origin/main for plugins/x/gone.mjs: <git's first error line>)`, even when the search also found a test

#### Scenario: Deleted paths after a failed search
- **WHEN** the name search failed for one deleted path, a later deleted path has no usable base entry, and a third later deleted path has a base entry whose tests remain
- **THEN** the second path is not searched and is named in the failure form beside the first, and the third resolves through its base entry and prints its `deleted` line

#### Scenario: A resolved path beside an unresolved one
- **WHEN** one deleted path resolves through the base map and another deleted path resolves through no rule
- **THEN** the whole suite runs, the reason names only the unresolved path, and the resolved path's `deleted` line is printed before the whole-suite line

#### Scenario: A kept uncovered path beside a resolved deleted one
- **WHEN** a deleted path resolves and an own path on disk is covered by no entry
- **THEN** the reason is `no entry of scripts/test-map.json covers <the path on disk>` with no parenthesis, as before

### Requirement: A report run's output carries no listener-limit warning
When `scripts/test-suite.mjs` starts a file with reporters beside the run's own (a report folder set, or a file judged under a name filter), the file's output SHALL hold no line of Node's `MaxListenersExceededWarning` and no `--trace-warnings` hint raised for it, and every other warning SHALL still show. A file started with the run's reporter alone SHALL be started with the same arguments as before this change.

#### Scenario: A failing file with the folder set
- **WHEN** `node scripts/test-suite.mjs` runs with `DEVKIT_TRAIN_REPORT_DIR` set to an empty folder and a file throws before any test runs
- **THEN** the run's output holds no line with `MaxListenersExceededWarning` or `--trace-warnings`, and the report's error for that file, the end of its output, holds neither

#### Scenario: Another warning with the folder set
- **WHEN** the same run starts a file that calls `process.emitWarning('x', 'OtherWarning')`
- **THEN** the run's output still shows `OtherWarning: x`

#### Scenario: No folder and no judged file
- **WHEN** `node scripts/test-suite.mjs` runs without `DEVKIT_TRAIN_REPORT_DIR` and with no name filter, and a file records its `process.execArgv`
- **THEN** that file's arguments hold no `--disable-warning` option, while the same file in a run with the folder set holds `--disable-warning=MaxListenersExceededWarning`

### Requirement: A test pinning only an unnumbered ADR's slug citation fails on its branch
For each unnumbered ADR in the project's ADR folders, a suite test SHALL fail when a test file holds the record's bracketed slug, holds no numbered form of it, and names the path of a real document that cites the record in the slug form and that the delivery's citation rewrite reaches. The failure SHALL name the test file, the slug and the document. A tree with no unnumbered ADR SHALL pass.

#### Scenario: A test holds only the slug form of a document's citation
- **WHEN** `docs/adr/<slug>.md` is unnumbered, `docs/<page>.md` holds `ADR [<slug>]`, and a test file names `docs/<page>.md` and holds `[<slug>]` with no numbered form
- **THEN** the suite test fails with a line naming that test file, `<slug>` and `docs/<page>.md`

#### Scenario: A test holds both forms
- **WHEN** the same test file also calls the citation rewrite on the document's text, or its pattern holds a four-digit alternative beside the slug
- **THEN** the test file is not listed and the suite test passes

#### Scenario: A test holds only a numbered citation
- **WHEN** a test file names the citing document and holds `ADR <NNNN>` but not the bracketed slug
- **THEN** the test file is not listed

#### Scenario: A fixture writer that reads no real citing document
- **WHEN** a test file holds `ADR [<slug>]` only as text it writes into a fixture repository and names no file of the tree that cites the record
- **THEN** the test file is not listed

#### Scenario: No unnumbered ADR in the tree
- **WHEN** every record of the ADR folders is numbered, or the folders are absent
- **THEN** no test file is listed and the suite test passes, as it does on the repository at the change's head

### Requirement: A change's modified requirements pass the strict validation once applied
The suite SHALL fail when a requirement that an open change's spec delta lists under `## MODIFIED
Requirements`, put in place of the canonical requirement of the same name, after the delta's `## RENAMED
Requirements` pairs have renamed the canonical headers, makes `openspec validate --specs --strict` exit non-zero or
print a warning. A path under
`openspec/changes/` SHALL select that test, so a change's own gate runs it.

#### Scenario: A modified requirement over the length limit
- **WHEN** a change's delta modifies a canonical requirement with a description longer than the strict limit, and `openspec validate <id> --type change --strict` passes on that delta
- **THEN** the test fails and its message names the change, the capability and the requirement

#### Scenario: A requirement renamed and modified past the limit
- **WHEN** a change's delta renames a canonical requirement and modifies it under the new name with a description longer than the strict limit
- **THEN** the test fails, though `openspec validate <id> --type change --strict` passes on that delta

#### Scenario: A modified requirement within the limit
- **WHEN** every requirement an open change's deltas modify keeps its description within the strict limit once in place
- **THEN** the test passes

#### Scenario: A delta with nothing modified
- **WHEN** an open change's deltas hold only added or removed requirements, or the change has no `specs/` folder
- **THEN** nothing of that change is put in place and the test passes on the canonical specs alone

#### Scenario: The change's own gate selects the test
- **WHEN** `node scripts/test-suite.mjs --own-files` runs on a change whose own files are under `openspec/changes/<id>/`
- **THEN** its `selected` lines name `plugins/openspec/hooks/specs-strict.test.mjs`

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
Save for a whole run under only gates, a runner whose ancestor process holds a recorded whole-suite
or gate slot SHALL run under that slot and take none of its own, whether that ancestor is a call of
the run's test command of any version, another runner, or any process that recorded the slot; an
ancestor's whole-suite slot SHALL win over an ancestor's gate slot. With an unreadable process tree
no caller SHALL be known; a process that is not an ancestor, or is pid 1, SHALL be no caller.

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
- **WHEN** a selective run waited for its slot, then ran and passed, while another gate's slot stayed recorded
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
