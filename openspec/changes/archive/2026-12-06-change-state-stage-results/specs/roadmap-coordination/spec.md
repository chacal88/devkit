<!-- devkit-stage specs result=passed attempt=1 commit=a4b3617a89d92ce44f5ec5128d0c3bca288e0500 -->
# Spec Delta

## MODIFIED Requirements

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
- **THEN** `a`'s in-progress row carries `state`, the same object as the state command's entry for `a` less its `stageResults`, which a row never carries, whichever roadmap's run file records `a`; a row whose change has no readable action, and a row open on another machine, carry `state` null

#### Scenario: A change another roadmap's run file records
- **WHEN** `a`'s line is on the roadmap `alpha`, which has no run file, while the default roadmap's run file records `a` (queued for a place, a declared blocked end, or an in-flight wait on GitHub)
- **THEN** `a`'s row in `alpha`'s board carries the same state entry as the state command's for `a` less its `stageResults`, its `state`, `reason`, `stateIcon` and `title` included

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
