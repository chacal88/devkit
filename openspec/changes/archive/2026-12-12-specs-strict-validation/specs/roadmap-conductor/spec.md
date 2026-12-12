<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: The session holding the train's claim opens the train's pull request
The pull request hook SHALL let the session that holds the train's live claim (a tick's session, or
in a run of item sessions the session the run was typed in) open the pull request of a `train/<n>`
branch whatever changes are active on the default branch.

#### Scenario: The train's pull request with several active changes
- **WHEN** the tick's session that holds the train's live claim runs the train loop's `gh pr create --base main --head train/3 ...` and two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

#### Scenario: The typed run's session holds the train's claim
- **WHEN** in a run of item sessions the session the run was typed in holds the train's live claim and runs the train loop's `gh pr create --base main --head train/3 ...` while two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

### Requirement: A session without the train's claim is refused the train's pull request
The pull request hook SHALL refuse the pull request of a `train/<n>` branch to any other session, an
item's session included, and to a stage agent while a train claim is live, and to a tick's session
or an item's session that holds no live train claim. A `train/<n>` pull request opened by a session
that is neither a tick's nor an item's while no train claim is live SHALL be judged as before.

#### Scenario: A train's pull request typed by a session that does not hold the train
- **WHEN** another session, an item's session or a stage agent runs `gh pr create --head train/3` while the train's claim is live, or a tick's session or an item's session runs it with no live train claim, with or without an active change
- **THEN** the hook refuses it, naming the pull request of `train/3` and saying that this session does not hold the train's live claim

## REMOVED Requirements

### Requirement: The tick's session that holds the train's claim opens the train's pull request
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "The session holding the train's claim opens the train's pull request", "A session without the train's claim is refused the train's pull request"; every scenario of this requirement is under exactly one of them, unchanged.
