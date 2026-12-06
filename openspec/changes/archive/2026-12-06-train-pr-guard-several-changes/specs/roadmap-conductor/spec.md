<!-- devkit-stage specs result=passed attempt=1 commit=369eb1fe6cdd8253d5b38d4e57e496305c524d2a -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The tick's session that holds the train's claim opens the train's pull request
The pull request hook SHALL let the tick's session that holds the train's live claim open the pull
request of a `train/<n>` branch whatever changes are active on the default branch. It SHALL refuse
that pull request to any other session and to a stage agent while a train claim is live, and to a
tick's session that holds no live train claim. A `train/<n>` pull request opened by a session that is
not a tick's while no train claim is live SHALL be judged by the train's record, as the requirement
"A train's pull request outside a conducted train passes on its record" states.

#### Scenario: The train's pull request with several active changes
- **WHEN** the tick's session that holds the train's live claim runs the train loop's `gh pr create --base main --head train/3 ...` and two change folders are active on `main`
- **THEN** the hook does not refuse it, and the train goes on to its merge step

#### Scenario: A train's pull request typed by a session that does not hold the train
- **WHEN** another session or a stage agent runs `gh pr create --head train/3` while the train's claim is live, or a tick's session runs it with no live train claim, with or without an active change
- **THEN** the hook refuses it, saying that the pull request of `train/3` is opened only by the tick's session that holds the train's live claim

## ADDED Requirements

### Requirement: A train's pull request outside a conducted train passes on its record
With no live train claim and outside a tick, the pull request hook SHALL judge a `train/<n>` pull
request by the train's record alone, whatever changes are active. It SHALL let it through only when
the branch `train/<n>` holds `openspec/trains/<n>.md`, that file reads as a train record, and the
record names train `<n>`. Otherwise it SHALL refuse it with a message naming the missing or invalid
record. The verdict SHALL NOT depend on the folder the command runs in.

#### Scenario: A valid record with two active changes
- **WHEN** a session that is no tick's, with no live train claim, runs `gh pr create --base main --head train/3 ...` at the root checkout while two change folders are active on `main`, and the branch `train/3` holds `openspec/trains/3.md` recording train 3
- **THEN** the hook does not refuse it

#### Scenario: No record on the train's branch
- **WHEN** the same command runs while the branch `train/3` does not exist, or exists and holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, and the message does not name several active OpenSpec changes

#### Scenario: No record and no active change
- **WHEN** a session that is no tick's, with no live train claim, runs `gh pr create --base main --head train/3 ...` while no change folder is active on `main` and the branch `train/3` holds no `openspec/trains/3.md`
- **THEN** the hook refuses it with a message saying that the branch `train/3` holds no `openspec/trains/3.md`, where it let it through before

#### Scenario: A record of another train
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` records train 4
- **THEN** the hook refuses it with a message saying that the file is the record of train 4

#### Scenario: A record that cannot be read
- **WHEN** the same command runs while `openspec/trains/3.md` on `train/3` does not read as a train record (its first line is not the train's header)
- **THEN** the hook refuses it with a message saying that the file cannot be read and giving the reader's reason

#### Scenario: A head that is no train
- **WHEN** a session that is no tick's, with no live train claim, runs `gh pr create --head feat` or `gh pr create --head train/x` while two change folders are active on `main`
- **THEN** the hook refuses it naming the several active OpenSpec changes, as before

#### Scenario: The claim and tick rules stay
- **WHEN** a session runs `gh pr create --head train/3` while another session holds the train's live claim, or a tick's session runs it with no live train claim, and the branch `train/3` holds a valid record of train 3
- **THEN** the hook refuses it, saying that the pull request of `train/3` is opened only by the tick's session that holds the train's live claim

#### Scenario: The same verdict in every folder of the clone
- **WHEN** the same `gh pr create --head train/3` input reaches the hook once at the root checkout and once in the worktree of `train/3`, with no live train claim and outside a tick
- **THEN** both runs give the same verdict: both let it through when `train/3` holds a valid record of train 3, and both refuse it with the same message when it does not
