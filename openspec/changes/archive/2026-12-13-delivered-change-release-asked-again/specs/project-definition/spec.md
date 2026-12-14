<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## ADDED Requirements

### Requirement: The slice's pull-request hand-offs name the project loop's end as the only ready
The project loop's brief for its steps `open-pr` and `push` SHALL say that the slice is not ready when the
agent returns and that only an action of kind `end` from `project-loop.mjs next` says where the slice
stands, naming its ends (`waiting-for-owner` in `pr` mode, `waiting-on-github`, `delivered`), before the
attribution request that ends the brief. No other hand-off of the project loop SHALL hold it.

#### Scenario: Opening or updating the slice's pull request
- **WHEN** `project-loop.mjs next` hands `open-pr` or `push` to the commit agent
- **THEN** the brief holds the sentence once, before the attribution request

#### Scenario: Other hand-offs
- **WHEN** it hands a `commit` step or the ADR review
- **THEN** the brief does not hold the sentence
