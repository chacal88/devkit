<!-- devkit-stage specs result=passed attempt=1 commit=4f7555534a61fc4869e950218b15b6274bad26ed -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A change taken off returns to its own cycle
A change listed as left by a train SHALL, while its head is the one the record lists, wait on GitHub
until that train's pull request is merged or closed, and then be handed to the implementer to merge the
base branch and fix the attached failure, resolve the attached paths, or address the reason the owner
gave when the change was held. A held change that lacks the simulated-head row it needs SHALL first be
handed `verify`, whether or not that train is open.

#### Scenario: While its train is open
- **WHEN** `beta` left train 4 at its current head and the pull request of train 4 is still open
- **THEN** `beta`'s run ends waiting on GitHub, naming that pull request, and no stage is handed

#### Scenario: Left on a red train
- **WHEN** `beta` left train 4 as the culprit and the pull request of train 4 merged
- **THEN** `beta`'s next action hands the implementer the merge of `origin/main` and the failure the record attached

#### Scenario: The fix is pushed
- **WHEN** `beta`'s head changed after it left the train
- **THEN** the left entry no longer applies and `beta` follows the ordinary steps until it boards again

#### Scenario: Held by the owner
- **WHEN** train 4 lists `beta` as left `held` at its current head with the reason `red on its own head`, the pull request of train 4 is open, and `beta` needs no simulated-head row or its current evidence holds a passing one
- **THEN** `beta`'s run ends waiting on GitHub naming that pull request, and is not boarded
- **AND** once that pull request is merged or closed, `beta`'s next action hands the implementer the merge of `origin/main` and the reason `red on its own head`, with no failure and no paths

#### Scenario: Held by the owner without its simulated-head row
- **WHEN** train 4 lists `beta` as left `held` at its current head, `beta` needs a simulated-head row, and its evidence holds no `train head` row
- **THEN** `beta`'s next action is `verify`, carrying the simulated-head step, whether the pull request of train 4 is open, merged or closed, and never `wait-train` or `rejoin-train`
- **AND** once the new evidence is committed, `beta`'s head is no longer the one the record lists, so the held entry no longer applies and `beta` follows the ordinary steps until it boards again
