<!-- devkit-stage specs result=passed attempt=1 commit=2b166980e5f74133dcfe85c673e39508f0c0db08 -->
# Spec Delta

## ADDED Requirements

### Requirement: The auto-merge step of a held refused commit runs before the build part
When the delivery row's next step is `disable-auto-merge` with `why` `refused-commit`, the loop SHALL
hand it to the session as it hands every `disable-auto-merge` step (a session step of the delivery
stage carrying the row's `number`), ahead of a test stage the stage checker names, and SHALL take no
place and run no check of the plan after a merge of the base for it. A `disable-auto-merge` row with
no `why` SHALL keep its place behind a test stage, as before this change.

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
