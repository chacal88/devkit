<!-- devkit-stage specs result=passed attempt=12 commit=22c5de546d7dda49762cd4bd7af8aa68e349df05 -->
# Spec Delta

## REMOVED Requirements

### Requirement: The conduct command is no longer shipped
**Reason**: Two of its scenarios describe the old panel (its buttons filling `/devkit change <id>` and
its search for the conducted change in the transcript); the new panels of `devkit-panel` have no button
that fills the prompt and find no conducted change. OpenSpec cannot drop a scenario under MODIFIED.
**Migration**: The requirement "The conduct command is not shipped" below keeps the skill, session-text
and document scenarios unchanged; the panels' behaviour is the `devkit-panel` capability.

## ADDED Requirements

### Requirement: The conduct command is not shipped
The `devkit-openspec` pack SHALL NOT ship the `conduct` skill in either mode; the session text and
every document SHALL name `/devkit change` in its place.

#### Scenario: The skill is gone
- **WHEN** the pack's skills and the catalog are listed
- **THEN** there is a `devkit` skill and no `conduct` skill

#### Scenario: The session text
- **WHEN** a session starts in a project with an active change
- **THEN** the session text names `/devkit change` and does not name `/conduct`

#### Scenario: Documents point at the new command
- **WHEN** a tracked file outside the records names `/conduct`, the command `/devkit change` replaced
- **THEN** the same line names `/devkit change`
