<!-- devkit-stage specs result=passed attempt=1 commit=fea36ea5efdf16350bcdb1b377d0d6453711f90b -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The auto-merge step of a held refused commit runs before the build part
When the delivery row's next step is `disable-auto-merge` with `why` `refused-commit`, the loop SHALL
hand it to the session as it hands every `disable-auto-merge` step (a session step of the delivery
stage carrying the row's `number`), ahead of a test stage the stage checker names, and SHALL take no
place and run no check of the plan after a merge of the base for it. A `disable-auto-merge` row with
no `why` SHALL keep its place behind a test stage, as before this change. When a token budget's cap
applies and the run's spend is at or above it, the loop SHALL still hand that step to the session,
not end the run waiting for the owner at the budget; every other stage hand-off and session step,
a `disable-auto-merge` row with no `why` or another `why` and a row of another step carrying `why`
`refused-commit` included, SHALL end the run at the budget as before this change. Below the cap,
with no cap, or when the spend cannot be read, the action SHALL be the one given before this change.

#### Scenario: Ahead of a test stage
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is `disable-auto-merge` with `number` 12, `why` `refused-commit` and a `sha`
- **THEN** the loop's action is the session step `disable-auto-merge` of the delivery stage, its detail holding `number` 12, with exit code 0, not a hand-off of the unit tests

#### Scenario: No place and no check after a merge
- **WHEN** the change records its places and has not taken one, or the branch holds a merge of the base whose check is not recorded, and the delivery row is that step
- **THEN** the loop's action is the session step `disable-auto-merge`, not `take-place` nor `merge-check`

#### Scenario: Another disable-auto-merge row
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is `disable-auto-merge` with no `why`
- **THEN** the loop hands the unit tests, as before this change

#### Scenario: The next pass once auto-merge is off
- **WHEN** the session turned the auto-merge off and the delivery row's next step is `blocked` with `why` `refused-commit`
- **THEN** the run ends blocked with the reason code `refused-commit` and exit 2, as before this change

#### Scenario: At the budget cap the step is still handed
- **WHEN** the cap is 2000000, the spend is 2000000 or 2100000, and the delivery row is `disable-auto-merge` with `number` 12, `why` `refused-commit` and a `sha`, with or without a pending `unit-tests` stage
- **THEN** the loop's action is the session step `disable-auto-merge` of the delivery stage, its detail holding `number` 12, with exit code 0, not the end waiting for the owner at the budget

#### Scenario: At the budget cap every other row stays held
- **WHEN** the spend is at or above the cap and the delivery row is `disable-auto-merge` with no `why`, `disable-auto-merge` with another `why`, or `enable-auto-merge` with `why` `refused-commit`
- **THEN** the run ends waiting for the owner with the reason budget reached and exit code 1

#### Scenario: At the budget cap once auto-merge is off
- **WHEN** the spend is at or above the cap and the delivery row's next step is `blocked` with `why` `refused-commit`
- **THEN** the run ends blocked with the reason code `refused-commit` and exit 2, as before this change

#### Scenario: Below the budget cap or with no cap
- **WHEN** the spend is below the cap, no cap applies, or the spend cannot be read, and the delivery row is any of the rows above
- **THEN** the loop's action is the one it gave before this change

### Requirement: The loop stops at the budget between hand-offs
When a cap applies and the run's spend is at or above it, the loop's next action SHALL be an end
waiting for the owner, with the reason budget reached, in place of a stage hand-off or a session
step, except the session step `disable-auto-merge` of a held refused commit (`why`
`refused-commit`), which SHALL be given as with no cap (see "The auto-merge step of a held refused
commit runs before the build part"). Below the cap, or when the spend cannot be read, the action
SHALL be the one given with no cap. The grill and every end SHALL be unchanged.

#### Scenario: At the cap
- **WHEN** the cap is 2000000, the spend is 2000000, and the next action would hand a stage to its agent
- **THEN** the run ends waiting for the owner with the reason budget reached, the exit code is 1, and the output's first line is `devkit-run: <id>` and its second `devkit-end: <id> waiting-for-owner`

#### Scenario: Above the cap with a session step ready
- **WHEN** the spend is above the cap and the next action would be a session step
- **THEN** the run ends waiting for the owner with the reason budget reached

#### Scenario: The auto-merge step of a held refused commit
- **WHEN** the spend is at or above the cap and the next action would be the session step `disable-auto-merge` with `why` `refused-commit`
- **THEN** that session step is given, as with no cap

#### Scenario: The turn can end
- **WHEN** the loop ended the run at the budget and the session then tries to end its turn
- **THEN** the stop is allowed at the first attempt

#### Scenario: Under the cap
- **WHEN** the spend is below the cap
- **THEN** the next action is the one the loop gives with no cap

#### Scenario: No transcript to read
- **WHEN** a cap is set and the session's transcript cannot be found or read
- **THEN** the next action is the one the loop gives with no cap

#### Scenario: The grill and the ends
- **WHEN** the spend is above the cap and the next action is the grill or an end
- **THEN** that action is given unchanged

#### Scenario: A stage that made no progress
- **WHEN** the loop is called with the previous action's progress key, the same action comes back, and the spend is above the cap
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A hand-off that crosses the cap
- **WHEN** a stage agent's own work takes the spend past the cap
- **THEN** nothing stops that agent, and the loop's next call ends the run at the budget

#### Scenario: The roadmap coordinator's own reading
- **WHEN** the roadmap coordinator reads a change's next action for its run or its board
- **THEN** no budget applies to that reading
