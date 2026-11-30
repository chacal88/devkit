<!-- devkit-stage specs result=passed attempt=27 commit=ebefdde142e1519d66709fdd01547423dfc317ac -->
# Spec Delta

## ADDED Requirements

### Requirement: The status command prints every roadmap's board as JSON
`roadmap-loop.mjs status --board --lang <l>` SHALL print one JSON object with `version` 1 and, per valid
roadmap, `default` first then by name: its name, archived and total line counts, the run's places or
null when it has no run file, its rounds with their delivered and total counts, and the groups in
progress (each row of this clone with its state entry), ready, waiting (with the id waited for), stuck
(with the reason) and archived. It SHALL write nothing.

#### Scenario: Two roadmaps
- **WHEN** the project has `openspec/roadmap.md` with a run file of 4 places and `openspec/roadmaps/alpha.md` with no run file, and `status --board --lang en` runs
- **THEN** the output's `roadmaps` lists `default` with `places` 4, then `alpha` with `places` null, each with its own counts, rounds and groups, and the exit code is 0

#### Scenario: The groups
- **WHEN** a roadmap holds one change under way, one ready line, one line after a change not archived, one blocked change and two archived lines
- **THEN** each id is in its group once, the waiting one with the id it waits for, the blocked one with the reason in the person's language, and the archived ids newest first

#### Scenario: One key per field
- **WHEN** the board of any roadmap is printed
- **THEN** its object holds `name`, `file`, `archived` and `total` (the two counts), `places`, `rounds` and one `groups` object holding `inProgress`, `ready`, `waiting`, `stuck` and `archived` (the archived ids), and no key appears twice

#### Scenario: The state entry on an in-progress row
- **WHEN** `status --board --lang en` and `change-loop.mjs state --change a --lang en` run on the same project, `a` under way on this clone
- **THEN** `a`'s in-progress row carries `state`, the same object as the state command's entry for `a`, whichever roadmap's run file records `a`; a row whose change has no readable action, and a row open on another machine, carry `state` null

#### Scenario: A change another roadmap's run file records
- **WHEN** `a`'s line is on the roadmap `alpha`, which has no run file, while the default roadmap's run file records `a` (queued for a place, a declared blocked end, or an in-flight wait on GitHub)
- **THEN** `a`'s row in `alpha`'s board carries the same state entry as the state command's for `a`, its `state`, `reason`, `stateIcon` and `title` included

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
The JSON board and the text board SHALL take each line's place from one placing: in progress under
"Waiting for you" or "Under way", stuck under "Blocked", ready or waiting under "In the queue", archived in
no block or outside the roadmap; the text's words as the base has them. A change another roadmap lists,
printed in its state's block naming that roadmap, SHALL be in no group of this board's JSON, only in the
JSON board of the roadmap that lists it.

#### Scenario: The same roadmap, both forms
- **WHEN** `status` and `status --board` run on the same project and run file
- **THEN** every id of the JSON's in-progress group is in the text's "Waiting for you" or "Under way" block, every stuck id in "Blocked", every ready or waiting id in "In the queue", and no archived id in those blocks

#### Scenario: A change another roadmap lists
- **WHEN** the default roadmap's text board prints `a1`, a change the named roadmap `alpha` lists and that is open here, under "Under way" with "· roadmap alpha"
- **THEN** the default roadmap's JSON board has `a1` in no group, and `alpha`'s JSON board has it in its in-progress group

#### Scenario: A change another roadmap lists that cannot be read here
- **WHEN** a change the named roadmap `alpha` lists is open in a worktree whose branch is not its id, and `status` and `status --board` run
- **THEN** `status` exits 0 with every board and that change a row of "Outside the roadmap"; `status --board` exits 0, its board of `alpha` shows the change under stuck with the reason that its folder is on a branch with another name, and every other board is as without that worktree

#### Scenario: A waiting line in a run with a session per change
- **WHEN** in a run with a session per change, line `b` names `after: a`, `a` is not archived, and the last decision left `b` for the owner's next message
- **THEN** the JSON lists `b` under waiting with `a`, and the text board's "In the queue" row of `b` reads what it read before this change
