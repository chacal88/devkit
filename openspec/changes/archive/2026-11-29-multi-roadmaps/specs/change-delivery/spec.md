<!-- devkit-stage specs result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Spec Delta

## ADDED Requirements

### Requirement: The roadmap tick goes to the roadmap file that lists the change
After the archive, the delivery checker SHALL look for the change's line in `openspec/roadmap.md` and in
every named roadmap file, and SHALL answer the `tick-roadmap` step, naming that file and the line, while
the line is unticked. A change no roadmap lists SHALL get no such step.

#### Scenario: A change listed in a named roadmap
- **WHEN** `feat` is archived on its archive branch and `openspec/roadmaps/alpha.md` lists `- [ ] feat`
- **THEN** `deliver-check.mjs feat` answers `next.step` `tick-roadmap` with `next.file` `openspec/roadmaps/alpha.md` and `next.line` that line

#### Scenario: A change listed in the default roadmap
- **WHEN** `feat` is archived and `openspec/roadmap.md` lists `- [ ] feat`
- **THEN** the step is `tick-roadmap` with `next.file` `openspec/roadmap.md` and the line, as before this change

#### Scenario: The line already ticked
- **WHEN** the line of `feat` in `openspec/roadmaps/alpha.md` is ticked
- **THEN** no `tick-roadmap` step is answered

### Requirement: The archive file rule admits a named roadmap file
The archive pull request's file rule SHALL let `openspec/roadmaps/<name>.md`, for a valid roadmap name,
pass unnamed as it lets `openspec/roadmap.md` pass. Any other file under `openspec/roadmaps/` SHALL still
need an approved proposal naming it.

#### Scenario: The tick of a named roadmap
- **WHEN** the archive pull request of `feat` ticks its line in `openspec/roadmaps/alpha.md` and no proposal names that file
- **THEN** the file check reports no unnamed file

#### Scenario: A file with an invalid roadmap name
- **WHEN** the same pull request also changes `openspec/roadmaps/Beta.md`
- **THEN** the file check names `openspec/roadmaps/Beta.md` as unnamed
