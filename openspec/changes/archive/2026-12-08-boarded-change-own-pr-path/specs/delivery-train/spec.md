<!-- devkit-stage specs result=passed attempt=1 commit=6a8341b33794849a7d34037d2a4fe8efebbbf28d -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A reviewed change boards the train
In a train project, a change SHALL be boarded when every task and gate is done, its reviews are
approved and current at its head, its findings are disposed, its acceptance criteria are proven, its
pull request is open at its local head with a complete body and is not a draft, its conversation is
answered and no check of it fails. Being behind or in conflict with the base, and pending checks, SHALL
not keep it off.

#### Scenario: Boarded with pending checks
- **WHEN** every item above holds and the change's `check` is still running
- **THEN** the change is reported as boarded and its run ends waiting for the owner's train, saying the train is departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick

#### Scenario: Behind the base
- **WHEN** every item above holds and its pull request is behind `main`
- **THEN** the change is reported as boarded, not sent to update its branch

#### Scenario: A failing check keeps it off
- **WHEN** every item above holds but a check of its pull request fails
- **THEN** the change is not boarded and the next step fixes the check, as before this change

#### Scenario: A push after boarding
- **WHEN** a boarded change gets a new commit outside `openspec/`
- **THEN** it is no longer boarded and the next step records the evidence and the review again

#### Scenario: A ready pull request still boards
- **WHEN** every item above holds and GitHub reports the change's pull request as not a draft
- **THEN** the change is reported as boarded, as before this change
