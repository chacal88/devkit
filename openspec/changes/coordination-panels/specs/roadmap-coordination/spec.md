<!-- devkit-stage specs result=passed attempt=13 commit=3145a6fd5b4f0ec8b5137208c149a08d33c454eb -->
# Spec Delta

## ADDED Requirements

### Requirement: The status command prints every roadmap's board as JSON
`roadmap-loop.mjs status --board --lang <l>` SHALL print one JSON object with `version` 1 and, per valid
roadmap, `default` first then by name: its name, archived and total line counts, the run's places or
null when it has no run file, its rounds with their delivered and total counts, and the groups in
progress, ready, waiting (with the id waited for), stuck (with the reason) and archived. It SHALL write
nothing.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file, and `status --board --lang en` runs
- **THEN** the output's `roadmaps` lists `default` with `places` 4, then `alpha` with `places` null, each with its own counts, rounds and groups, and the exit code is 0

#### Scenario: The groups
- **WHEN** a roadmap holds one change under way, one ready line, one line after a change not archived, one blocked change and two archived lines
- **THEN** each id is in its group once, the waiting one with the id it waits for, the blocked one with the reason in the person's language, and the archived ids newest first

#### Scenario: One key per field
- **WHEN** the board of any roadmap is printed
- **THEN** its object holds `name`, `file`, `archived` and `total` (the two counts), `places`, `rounds` and one `groups` object holding `inProgress`, `ready`, `waiting`, `stuck` and `archived` (the archived ids), and no key appears twice

#### Scenario: A round with no line
- **WHEN** a roadmap holds a round heading with no line under it
- **THEN** that round is listed with a total of 0

#### Scenario: A change open on another machine
- **WHEN** a line's change is open only on the machine `avell`
- **THEN** it is in the in-progress group with the machine `avell`

#### Scenario: Nothing is written
- **WHEN** `status --board` runs in a project with a run file
- **THEN** `git status`, the run files and the list of worktrees are the same before and after

#### Scenario: With the probe's flag
- **WHEN** `status --board --json` runs
- **THEN** it exits 3 with the usage error and prints no board

#### Scenario: No roadmap
- **WHEN** the project has no roadmap file
- **THEN** `roadmaps` is empty and the exit code is 0

### Requirement: The JSON board and the text board place every line alike
The JSON board and the text board of `/devkit status` SHALL take each line's place from one placing of
the roadmap's lines: a change in progress is under "Waiting for you" or "Under way", a stuck one under
"Blocked", a ready or waiting one under "In the queue", and an archived one in no block or among the
lines outside the roadmap. The text board's words SHALL stay as they are.

#### Scenario: The same roadmap, both forms
- **WHEN** `status` and `status --board` run on the same project and run file
- **THEN** every id of the JSON's in-progress group is in the text's "Waiting for you" or "Under way" block, every stuck id in "Blocked", every ready or waiting id in "In the queue", and no archived id in those blocks

#### Scenario: A waiting line in a run with a session per change
- **WHEN** in a run with a session per change, line `b` names `after: a`, `a` is not archived, and the last decision left `b` for the owner's next message
- **THEN** the JSON lists `b` under waiting with `a`, and the text board's "In the queue" row of `b` reads what it read before this change
