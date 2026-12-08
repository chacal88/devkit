<!-- devkit-stage specs result=passed attempt=1 commit=a2cd5c35db254b567075d9c2105a2b913728dd95 -->
# Spec Delta

## ADDED Requirements

### Requirement: A merge in progress ends the run blocked with its own reason
When the delivery row's step, or the checker's own step that an override of the row replaced, is
`blocked` with `why` `merge-in-progress`, the loop SHALL end the run blocked with the reason code
`merge-in-progress` and exit 2, where it reads the row's step. Its reply SHALL be one plain line in the
person's language saying that a merge is in progress and not committed, naming the merged commit's first
7 characters, with no command. Every other reading of the row SHALL stay as it was.

#### Scenario: The reply in each language
- **WHEN** the delivery row's next step is `blocked` with `why` `merge-in-progress`, `sha` `a1b2c3d4e5f6…` and `paths` `["src/a.ts"]`, and the run's language is `en`, then `pt-BR`
- **THEN** the run ends blocked with the reason code `merge-in-progress`, exit 2, its reply names `a1b2c3d`, holds no backtick and no `git `, and differs between the two languages, and the end's detail holds the full `sha` and the `paths`

#### Scenario: An override took the row's place
- **WHEN** the delivery row's step is `renumber-adr`, put by an override in place of the checker's own step, which is `blocked` with `why` `merge-in-progress`
- **THEN** the run ends blocked with `merge-in-progress`, not a hand-off of `renumber-adr`

#### Scenario: A test stage keeps its place
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is `blocked` with `why` `merge-in-progress`
- **THEN** the run hands the unit tests to their role, as it does when the row is `commit`

#### Scenario: The other blocked readings
- **WHEN** the delivery row's next step is `blocked` with `why` `refused-commit`, or `blocked` with no `why`
- **THEN** the run ends blocked with `refused-commit`, or with `pr-problem`, as before this change
