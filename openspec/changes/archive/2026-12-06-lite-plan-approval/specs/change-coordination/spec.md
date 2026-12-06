<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The triage ships as flow version 2
The triage agent SHALL be a helper of the requirements stage from version 2 of the `devkit` and
`devkit-lite` flows on; version 1 SHALL stay as it was released, and the `devkit-project` flow SHALL
stay at version 1. A change that follows version 1 (recorded, or no recorded flow) SHALL keep its
flow's grill: the triage SHALL NOT be offered, and every question SHALL be asked of the owner, until
the owner moves the change to the installed flow.

#### Scenario: A change opened on flow 2
- **WHEN** a `devkit` or `devkit-lite` change is opened with this release's schemas installed
- **THEN** a `devkit` change's `.openspec.yaml` records `x-devkit-flow: 2` and a `devkit-lite` change's records `x-devkit-flow: 3`, the version that adds the plan approval and keeps the triage, and the grill of either hands the drafted questions to the triage agent first

#### Scenario: A project slice
- **WHEN** a `devkit-project` slice is opened with this release's schemas installed
- **THEN** its `.openspec.yaml` records `x-devkit-flow: 1`

#### Scenario: A change on flow 1 keeps its flow's grill
- **WHEN** the grill of a change whose `.openspec.yaml` records `x-devkit-flow: 1`, or no flow version, is asked with flow 2 installed
- **THEN** the grill action names no triage helper, the triage agent is not handed the questions, every question is asked of the owner, and the hand-off of `devkit-core:requirements-triage` for that change is refused as a role its flow does not list

#### Scenario: A change moved to flow 2
- **WHEN** the owner asks to move a change on flow 1 to the installed flow before its grill
- **THEN** its `.openspec.yaml` records the installed version (`x-devkit-flow: 2` for `devkit`, `x-devkit-flow: 3` for `devkit-lite`), and its grill hands the questions to the triage agent first
