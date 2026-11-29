<!-- devkit-stage specs result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A roadmap run is known from the session's own record
A session SHALL be in a roadmap run when the newest slash command typed in it, a typed `/devkit
status` aside, is `/devkit roadmap` (bare or plugin-scoped, with any argument) and a line
`devkit-roadmap: [<name> ][round <k> ]<number>` or `devkit-roadmap: [<name> ]stop` printed by the
roadmap loop follows it, naming the run's roadmap (none: the default) and round. A typed `/devkit
status` SHALL neither start nor end a roadmap run. The run of `/devkit change` SHALL be read as before.

#### Scenario: No roadmap run
- **WHEN** the session's record holds no typed `/devkit roadmap`, or holds one with no `devkit-roadmap:` line after it
- **THEN** the session is in no roadmap run and no roadmap lock refuses anything

#### Scenario: The status command during a roadmap run
- **WHEN** `/devkit status` is typed after `/devkit roadmap 2` and its `devkit-roadmap: 2` line
- **THEN** the session is still in the roadmap run

#### Scenario: Another command typed after the roadmap run
- **WHEN** a slash command other than `/devkit roadmap` and `/devkit status` is typed after the newest `/devkit roadmap`
- **THEN** the session is in no roadmap run

#### Scenario: A stop asked
- **WHEN** the newest typed command is `/devkit roadmap stop` and its `devkit-roadmap: stop` line follows it
- **THEN** the session is in a roadmap run that is stopping

#### Scenario: A change run is unchanged
- **WHEN** `/devkit status` is typed after `/devkit change x` and its `devkit-run: x` line
- **THEN** the session is in no change run, as before this change

#### Scenario: The run of a named roadmap and round
- **WHEN** the newest typed command is `/devkit roadmap alpha round 2 3` and its `devkit-roadmap: alpha round 2 3` line follows it
- **THEN** the session is in the run of round 2 of `alpha`, not stopping

#### Scenario: The newest roadmap command names the session's one run
- **WHEN** `/devkit roadmap alpha` and its line come first, then `/devkit roadmap 2` and its `devkit-roadmap: 2` line
- **THEN** the session is in the run of the default roadmap only

#### Scenario: A line that names no roadmap or a reserved word
- **WHEN** the line after `/devkit roadmap alpha` reads `devkit-roadmap: stop 2` or `devkit-roadmap: default 2`
- **THEN** the session is in no roadmap run

## ADDED Requirements

### Requirement: The locks of a roadmap run judge only the session's roadmap
The stop, hand-off and subagent locks of a roadmap run SHALL read the bookkeeping, the lines and the open
changes of the roadmap and round the session's run names, and no other. A run of one roadmap SHALL never
hold the session of another roadmap's run.

#### Scenario: A named run with work ready
- **WHEN** a session runs `alpha` and ends its turn while a change of `alpha` has a stage ready that is not under way
- **THEN** the stop is refused once naming that change, and the command it names carries the roadmap `alpha`

#### Scenario: Another roadmap's work does not hold the session
- **WHEN** a session runs the default roadmap, nothing of the default roadmap is ready, and a change of `alpha` has a stage ready
- **THEN** the stop is let through

#### Scenario: A round run
- **WHEN** a session runs `alpha round 2` and ends its turn while only a line of round 3 of `alpha` could start
- **THEN** the stop is let through
