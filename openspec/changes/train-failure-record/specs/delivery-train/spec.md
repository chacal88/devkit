<!-- devkit-stage specs result=passed attempt=4 commit=59e2d712024d6847d0c005ad2a8f5177fc0d824d -->
# Spec Delta

## ADDED Requirements

### Requirement: The departure hands each suite run a report folder
Every whole-suite run of a departure, a bisection probe, the base's own run or `depart --update` SHALL get a new empty folder's absolute path in `DEVKIT_TRAIN_REPORT_DIR`. A report there SHALL never change the run's result, the command's exit code. A run with no readable report, or whose read reports name no failing test and no TAP file, SHALL leave the record as before this change, apart from naming a report it could not read: the last 80 lines of the output.

#### Scenario: A suite that writes no report
- **WHEN** the train's command writes nothing into the folder and fails with `beta`, the later of `alpha` and `beta`
- **THEN** `beta` leaves `red`, its `## Failure of` section holds the last 80 lines of the smallest red prefix's run and no failing test, and the train branch holds no folder `openspec/trains/1/`

#### Scenario: A report the departure cannot read
- **WHEN** the suite writes a report file of a version the departure does not know, or one that is not JSON
- **THEN** the record keeps the output tail, names that report file as not read with the reason, and the departure's result and its left entries are those of the same run with no report

#### Scenario: A green run that wrote a report
- **WHEN** the suite exits 0 and its report names a failing test
- **THEN** the run counts as passed and nobody leaves for it

#### Scenario: The command's other part fails
- **WHEN** the train's command is `node scripts/test-suite.mjs && python3 scripts/check.py`, the suite passes and writes a report with no failing test, and `check.py` fails with `beta`
- **THEN** `beta` leaves `red` with the output tail only

### Requirement: A change taken off red names its failing tests and keeps their files' TAP
When a departure takes a change off for a red suite and the smallest red prefix's run wrote a report, the record SHALL name, in that change's `## Failure of` section after the output tail, each failing test's file, name and error, and SHALL keep each failing file's TAP as a `.tap` file in `openspec/trains/<n>/`, committed in the record's commit, naming each kept file.

#### Scenario: One failing test
- **WHEN** `alpha` and `beta` are boarded in that order, the suite fails only with both, and its report names the failing test `beta clash` of `plugins/x/hooks/x.test.mjs` with the error `AssertionError: clash` and that file's TAP
- **THEN** the record of `train/1` lists `beta` as left `red`, its `## Failure of` section holds the output tail and then the file, the name `beta clash` and the error, the record's commit adds `openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap` holding that TAP, and the record names that file

#### Scenario: The run of the smallest red prefix
- **WHEN** three changes are boarded, the full train's run and the probe of the first two fail with different failing tests, and the probe of the first alone passes
- **THEN** the second change leaves, and its named tests and kept TAP files are those of the probe of the first two, the run whose tail the record keeps

#### Scenario: The leaver's details on a train that departs
- **WHEN** a change left `red` and the rebuilt train passes
- **THEN** the train's pull request carries the record and the `.tap` files, and the record still parses with the leaver's `failure` being the output tail

#### Scenario: A held entry beside a red leaver
- **WHEN** `alpha`, `beta` and `gamma` are boarded, the departure is asked to take `alpha` off (`--leave`), and the suite fails only with `beta` and writes a report
- **THEN** the train departs with `gamma`, its record's `## Left` lists `alpha` as `held` and then `beta` as `red`, only `beta` has a `## Failure of` section with its failing tests, no section is written for `alpha`, and every `.tap` file of `openspec/trains/1/` belongs to `beta`

### Requirement: The kept failure details are bounded and say what they left out
For each failing run it keeps, the departure SHALL keep at most 20 lines of error per test, name at most 50 failing tests, keep at most 256 KB of each TAP file and at most 20 TAP files, and one record's failing-test text SHALL stop at 40,000 characters over all its failures, the kept sections of earlier runs included. Past each limit the record SHALL say what was left out.

#### Scenario: More than 50 failing tests
- **WHEN** a red run's report names 60 failing tests
- **THEN** the record names the first 50 in file order and says 10 more failing tests are not named

#### Scenario: A long error
- **WHEN** a failing test's error holds 30 lines
- **THEN** the record holds its first 20 lines and a line saying 10 more lines were left out

#### Scenario: A large TAP file
- **WHEN** a failing file's TAP is 300 KB
- **THEN** the kept `.tap` file holds the last 256 KB from a line start, under a first line saying how many bytes were cut, and the record marks that file as cut

#### Scenario: The record's size limit
- **WHEN** two changes leave red in one departure and their failing tests' text would take more than 40,000 characters
- **THEN** the record names tests only while that text stays at or under 40,000 characters, and each change with tests not named for it says how many are not named for the record's size limit

#### Scenario: More than 20 failing files
- **WHEN** a red run's report keeps the TAP of 25 failing files
- **THEN** 20 `.tap` files are kept in file order and the record names the other 5 test files as not kept

#### Scenario: The size limit over a kept run section
- **WHEN** the record already holds the failure section of an earlier run whose named tests take 40,000 characters, and a new red run has a failing test
- **THEN** the new run's section names no test and says 1 more failing test is not named for the record's size limit

### Requirement: The lists of names the record holds are bounded
The names of the TAP files not kept and the lines of the reports not read SHALL each take at most 4,000 characters, measured as the length of the list's written items joined by their separator, label and count excluded. The record SHALL name whole items only and SHALL count the items it does not name.

#### Scenario: The list of TAP files not kept at its limit
- **WHEN** the names of the TAP files not kept, as written and joined by `, `, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last name
- **THEN** the record names every file in the first two cases, and in the third names all but the last and adds `and 1 more (the list's limit of 4000 characters)`

#### Scenario: The list of reports not read at its limit
- **WHEN** the lines of the reports not read, joined by newlines, take 3,999 characters, exactly 4,000 characters, or 4,001 characters with the last line
- **THEN** the record writes every line in the first two cases, and in the third all but the last and a last line `- 1 more reports not read (the list's limit of 4000 characters)`

### Requirement: A kept TAP file's name fits and is unique
A kept TAP file's name SHALL take at most 200 bytes. The departure and `depart --update` SHALL name it `<owner>__<flattened path>.tap` when that name fits and no entry of that name is in the folder, and otherwise SHALL cut it and end it with 8 hex digits of the SHA-256 of the test file's path so that it fits and is unique. A TAP file that cannot be copied SHALL be named in the record as not kept, and SHALL never stop a departure or an update.

#### Scenario: A name at the limit
- **WHEN** the plain names of three failing files' TAP take 199, 200 and 201 bytes
- **THEN** the first two are kept under their plain names, and the third under a 200-byte name ending in 8 hex digits of its path's SHA-256

#### Scenario: A long test file path on a departure
- **WHEN** a change leaves red and its run's report keeps the TAP of a failing file whose path holds 300 characters
- **THEN** the train departs, its record's commit adds that TAP under a 200-byte hashed name, and the record names that file

#### Scenario: A long test file path on an update
- **WHEN** a red `depart --update` keeps the TAP of a failing file whose path holds 300 characters
- **THEN** the update's commit adds that TAP under a 200-byte hashed name and the record names it

#### Scenario: Two paths that flatten alike
- **WHEN** a run's report keeps the TAP of `a.b.test.mjs` and of `a/b.test.mjs`
- **THEN** two `.tap` files are kept, the first under its plain name and the second under a hashed name, and two paths that do not flatten alike keep their plain names

#### Scenario: A TAP file that cannot be copied on a departure
- **WHEN** a change that stays on the train commits a file at `openspec/trains/1`, and another change leaves red with a report and a TAP file
- **THEN** the train departs, and the record names the leaver's failing file as not kept

#### Scenario: A TAP file that cannot be copied on an update
- **WHEN** the base merged by a red `depart --update` holds a file at `openspec/trains/1`
- **THEN** the update ends as a red update does, and its commit holds the record naming the failing file as not kept

### Requirement: An emptied train keeps its TAP files beside its record
A departure that ends with the result empty SHALL write the failing tests of each leaver in its uncommitted record `<git common dir>/devkit-trains/<n>.md` as a red train's record holds them, and SHALL keep their TAP files in the folder `<git common dir>/devkit-trains/<n>/`, replacing that folder: the departure SHALL remove any folder of that number first and create it only when it keeps a TAP file, with no commit and no change to the root checkout's status.

#### Scenario: Every change left red with a report
- **WHEN** `alpha` and `beta` are boarded, the highest train is 3, the suite fails on every train that holds either and writes a report each time
- **THEN** `<git common dir>/devkit-trains/4.md` names each leaver's failing tests, `<git common dir>/devkit-trains/4/` holds their `.tap` files and nothing else, no commit or branch exists, and the root checkout's status is what it was before

#### Scenario: A second empty departure of the same number
- **WHEN** the next departure is numbered 4 and empties too
- **THEN** the folder `<git common dir>/devkit-trains/4/` holds only that departure's `.tap` files

#### Scenario: An empty departure that keeps no TAP file
- **WHEN** a later departure numbered 4 empties and its suite writes no report
- **THEN** no folder `<git common dir>/devkit-trains/4/` exists after it, and its record holds each leaver's output tail only

#### Scenario: A train emptied by held entries only
- **WHEN** every boarded pull request is taken off with `--leave`, or every one not taken off conflicts at its join, and a folder `<git common dir>/devkit-trains/4/` of the departure's number is left from an earlier departure
- **THEN** no suite runs, the record `<git common dir>/devkit-trains/4.md` lists each one taken off as `held` (and each conflict as `conflict`) with no failing test, and no folder `<git common dir>/devkit-trains/4/` exists after it

#### Scenario: A held entry and a red leaver empty the train
- **WHEN** `alpha` is taken off with `--leave`, `beta` is the only other boarded change, and the suite fails with `beta` and writes a report
- **THEN** the train empties, `<git common dir>/devkit-trains/4/` holds `beta`'s `.tap` files only, and the record has no failure section for `alpha`

#### Scenario: Drafts only
- **WHEN** every open pull request is a draft, so nothing boards
- **THEN** the departure ends `nothing` with no train number, writes no record and leaves every file under `<git common dir>/devkit-trains/` as it was

### Requirement: A red base writes its record outside the checkout
When the first boarded change is the smallest red prefix and the base's own run fails, the departure SHALL write the record `<git common dir>/devkit-trains/<n>.md` with the result `base-red`, no boarded and no left change, every run, the base run's output tail and failing tests, and that run's TAP files in `<git common dir>/devkit-trains/<n>/`; it SHALL name the record in its output's `record` field and in its reply.

#### Scenario: The base itself is red, with a report
- **WHEN** the suite fails on the train, on the first change alone and on the base alone, and each run writes a report
- **THEN** no train departs, no change is taken off, the departure exits 2 with the result `base-red`, `<git common dir>/devkit-trains/<n>.md` holds the base run's failing tests and output tail, its `.tap` files are in `<git common dir>/devkit-trains/<n>/`, the reply names that record, and no commit, branch or worktree exists

#### Scenario: The base is red with no report
- **WHEN** the same departure's suite writes no report
- **THEN** the record holds the base run's output tail and no failing test, and the reply names it

### Requirement: A red update records its failing tests
When the suite fails after `depart --update` merged the base into the train, the rewritten record SHALL hold a failure section for that run with its output tail and its failing tests, the run's TAP files SHALL be committed in `openspec/trains/<n>/` in the record's commit, and the failure details the record already held SHALL stay as they were.

#### Scenario: A base that breaks the train
- **WHEN** the train of `alpha`, which `beta` left red with a failing test named, falls behind, and the suite fails after the base is merged and writes a report
- **THEN** the update ends blocked naming the base, the record's one new commit holds a failure section of that run naming its failing tests and adds its `.tap` files under `openspec/trains/<n>/`, and `beta`'s failure section and `.tap` files are unchanged

#### Scenario: A red update whose suite writes no report
- **WHEN** the suite fails after the base is merged and writes no report
- **THEN** the record's new failure section of that run holds its output tail and no failing test, and the commit adds no file under `openspec/trains/<n>/`

#### Scenario: A project that ignores TAP files
- **WHEN** the project's `.gitignore` holds `*.tap` and the update is red with a report and a TAP file
- **THEN** the update's commit adds that `.tap` file under `openspec/trains/<n>/`

#### Scenario: An output tail holding an indented fence line
- **WHEN** the red update's output holds a line of blanks followed by three backticks
- **THEN** the rewritten record parses with every failure section whole, and the next `depart --update` reads it

### Requirement: A red base's record lists no left change
The `base-red` record SHALL list no left change: not one taken off with `--leave`, nor one taken off for a conflict or taken off red earlier in the same departure. It SHALL keep no TAP file but the base run's, and its Runs table SHALL still list every run of the departure.

#### Scenario: A red base after other entries left
- **WHEN** `alpha` is taken off with `--leave`, `gamma` conflicts at its join, `delta` is taken off red by a first bisection, and then the first remaining change is the smallest red prefix and the base alone fails too
- **THEN** the departure ends `base-red` with `left` empty, its record has no `## Left` section and no `## Failure of` section of `alpha`, `gamma` or `delta`, its Runs table lists every run of the departure, and `<git common dir>/devkit-trains/<n>/` holds only the base run's `.tap` files

### Requirement: An update keeps what the record held
Every `depart --update` that rewrites the record, red or green, SHALL keep its `held` rows and every failure section it held as they were, the details after each output tail included; a green update SHALL add no failure section.

#### Scenario: A red update of a record with a held row
- **WHEN** the train's record lists `alpha` as `held` and `beta` as `red` with its failing tests named, and the suite fails after the base is merged
- **THEN** the rewritten record's `alpha` row is unchanged, `beta`'s failure section and `.tap` files are unchanged, and the new failure section of that run is the only failure section added

#### Scenario: A green update
- **WHEN** the same train falls behind and the suite passes after the base is merged
- **THEN** the rewritten record keeps the `alpha` row and `beta`'s failure section as they were, and adds no failure section
