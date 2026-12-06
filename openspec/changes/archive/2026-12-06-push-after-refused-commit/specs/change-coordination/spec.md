<!-- devkit-stage specs result=passed attempt=2 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Spec Delta

## ADDED Requirements

### Requirement: A refused commit ends the run blocked with its own reason
When the delivery checker's next step is `blocked` with `why` `refused-commit`, the loop SHALL end the
run blocked with the reason code `refused-commit` and exit 2. Its reply SHALL be one plain line in the
person's language saying that the commit agent refused the commit and nothing is pushed, naming the
commit's first 7 characters, with no command. Every other `blocked` step keeps its reason.

#### Scenario: The reply in each language
- **WHEN** the delivery row's next step is `blocked` with `why` `refused-commit` and `sha` `a1b2c3d4e5f6...`, and the run's language is `en`, then `pt-BR`
- **THEN** the run ends blocked with the reason code `refused-commit`, exit 2, and its reply names `a1b2c3d`, holds no backtick and no `git ` and differs between the two languages

#### Scenario: Another blocked step
- **WHEN** the delivery row's next step is `blocked` with no `why`
- **THEN** the run ends blocked with the reason code `pr-problem`, as before this change

### Requirement: A refused commit is held before any action of the build part
The loop SHALL end the run on that blocked step ahead of every action of its build part: a test stage,
a place to take, the check of the plan after a merge of the base, any hand-off, and any step that an
override of the delivery row put in place of the checker's own step.

#### Scenario: Ahead of a test stage
- **WHEN** the stage checker's next stage is `unit-tests` and the delivery row is that blocked step
- **THEN** the run ends blocked with `refused-commit`, not a hand-off of the unit tests

#### Scenario: Ahead of taking a place
- **WHEN** the change records its places, has not taken one, and the delivery row is that blocked step
- **THEN** the run ends blocked with `refused-commit`, not `take-place`

#### Scenario: Ahead of the check after a merge of the base
- **WHEN** the branch holds a merge of the base whose check is not recorded, and the delivery row is that blocked step
- **THEN** the run ends blocked with `refused-commit`, not `merge-check`

#### Scenario: An override took the row's place
- **WHEN** the delivery row's next step is `renumber-adr` and the checker's own step it carries is that blocked step
- **THEN** the run ends blocked with `refused-commit`
