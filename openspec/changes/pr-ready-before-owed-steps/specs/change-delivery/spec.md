<!-- devkit-stage specs result=passed attempt=1 commit=e5acb28e12825261247948cd5f7f5a3cfd075de0 -->
# Spec Delta

## ADDED Requirements

### Requirement: A delivery hand-off names the loop's end as the only ready
The change loop's brief for the steps `open-pr` and `push` SHALL say the change is not ready when the
agent returns and that only an action of kind `end` from `next` says where it stands. No other hand-off
to the commit agent gains the sentence.

#### Scenario: Opening or updating the pull request
- **WHEN** `next` hands the step `open-pr` or `push` to the commit agent
- **THEN** the brief says so before the attribution request that ends it

#### Scenario: Other commits
- **WHEN** `next` hands the step `commit` or `open-archive-pr`
- **THEN** the brief does not hold the sentence

### Requirement: The pull request body is asked to carry the criterion ids
The dispatch sentence of the `ship-change` row for `open-pr` and `push` SHALL ask for each `AC-<n>` id
of the change's acceptance criteria in the body of a pull request it opens, and SHALL NOT ask for an edit of an open one's body.

#### Scenario: A body opened from the row
- **WHEN** the commit agent opens the pull request on that sentence
- **THEN** its body carries each `AC-<n>` id

#### Scenario: Pushing to an open pull request
- **WHEN** the commit agent pushes on that sentence and the pull request is open
- **THEN** it does not edit the body
