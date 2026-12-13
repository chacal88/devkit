<!-- devkit-stage specs result=passed attempt=1 commit=10c9524d9d31879d5c7ae3db8320d73ad92dbb79 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The overlap map is kept in a file beside the run file, one entry per group
The mediator's map SHALL be written into the run's overlaps file (`roadmap-overlaps.json`, or
`roadmap-overlaps-<name>.json`, beside the run file) only through the run's command, under its own
lock, one entry per group. The run file SHALL hold no overlap field. When a member's plan changes,
the next mediator SHALL be given the recorded map; a member that merged or was archived SHALL leave
its group.

#### Scenario: The map is recorded
- **WHEN** the mediator of the group of `a` and `b` returns its map and the driver's session that started it (a tick's or an item's) records it
- **THEN** the run's overlaps file holds one entry for `a` and `b` with that map

#### Scenario: The run file holds no overlap field
- **WHEN** the map of the group of `a` and `b` is recorded, and the run file is read, including a run file that an earlier build wrote with an `overlaps` key
- **THEN** the run read holds only the fields of the closed list and no `overlaps` field, and the overlaps file beside it holds the entry

#### Scenario: The overlaps file is no run
- **WHEN** the folder of the run files holds `roadmap-overlaps.json` and `roadmap-overlaps-x.json` and no named run file
- **THEN** the run files listed are the default run's only

#### Scenario: A sibling's plan changes
- **WHEN** `b`'s tasks name a new shared function after the map was recorded, and `a`'s next drive starts
- **THEN** one mediator is started with the recorded map and the names of the members whose plan moved, and the entry holds its new map once recorded

#### Scenario: A map for a group that does not exist
- **WHEN** the driver's session (a tick's or an item's) records a map for a group key that is not a current group of the change it names
- **THEN** the command exits 3 and the overlaps file and the run file are unchanged
