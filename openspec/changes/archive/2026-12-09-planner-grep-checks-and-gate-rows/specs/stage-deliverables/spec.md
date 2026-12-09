<!-- devkit-stage specs result=passed attempt=1 commit=c9c74e30f5aebf691ef73e5895ad21e2f36e3229 -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan's grep checks account for the change's own new tests
The planner's tasks guidance SHALL say that a check which greps for a text names, or excludes, the
change's own new test names among its expected hits, since those names may match the same text. The
planner's generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the grep rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a check grepping for a text names, or excludes, the change's own new test names among its expected hits

#### Scenario: The generated copies carry the grep rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text

### Requirement: The plan's gate names each part as its own command line
The planner's tasks guidance SHALL say that a gate names each `&&` part of its command as its own
literal command line, never two parts joined with `&&`, so that `deliver-check` finds an `evidence.md`
row for each literal part. The planner's generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the gate rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a gate names each `&&` part as its own literal command line, never two parts joined with `&&`

#### Scenario: The generated copies carry the gate rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text
