<!-- devkit-stage specs result=passed attempt=2 commit=d7ee77e29119ddb44c94ca428a7839ab36044822 -->
# Spec Delta

## ADDED Requirements

### Requirement: A train hand-off has the implementer commit the base merge and nothing else
The `fix-train-head` and `rejoin-train` hand-offs, in the loop's brief and in the `ship-change`
row, SHALL ask the implementer to commit the merge of the base it makes, once its conflicts are
resolved, and only that merge: no other commit, never a push, and every other fix left uncommitted
for the loop's `commit` step.

#### Scenario: A conflict on the simulated train head
- **WHEN** the next step is `fix-train-head` with `why: conflict`, and the implementer merges `origin/main` and resolves the conflicting paths
- **THEN** the branch's head is a merge commit whose parents are the head before the run and `origin/main`, the working tree has no uncommitted change, and the remote branch is as before the run

#### Scenario: A change taken off a red train
- **WHEN** the next step is `rejoin-train` with `why: red`, and the implementer merges `origin/main` and then fixes the attached failure
- **THEN** the branch's head is the merge commit, the fix is in the working tree and not committed, and the next step is `commit`

#### Scenario: A red train head fixed on the branch alone
- **WHEN** the next step is `fix-train-head` with `why: red`, there is nothing to merge from `origin/main`, and the implementer fixes the failure on the branch
- **THEN** the branch's head is as before the run, the fix is in the working tree and not committed, and the next step is `commit`

#### Scenario: Every form of the two briefs says it
- **WHEN** the loop hands `fix-train-head` for a red run or a conflict, or `rejoin-train` for a red train, a conflict or an entry the owner held
- **THEN** the brief asks to commit the base merge and only it, never to push, and to leave every other fix uncommitted for the loop's `commit` step

#### Scenario: The other hand-offs are unchanged
- **WHEN** the loop hands `resolve-release-conflict` or `renumber-adr`
- **THEN** its brief carries no sentence about committing a base merge

### Requirement: A train hand-off states the implementer's last line
The `fix-train-head` and `rejoin-train` hand-offs and the implementer's agent definition SHALL give
the implementer's last line as `Outcome: success` or `Outcome: success — <one sentence>`, or
`Outcome: failure — <reason>`. The loop SHALL read a last message holding a line that starts with
`Outcome: failure` as a failed run whatever sentence follows the word, and a line
`Outcome: success — <sentence>` as no failure.

#### Scenario: A success with a sentence
- **WHEN** the implementer's last message ends with `Outcome: success — the merge is committed`
- **THEN** the loop's reading of the session's subagent runs does not mark that run as failed

#### Scenario: A failure with a sentence
- **WHEN** the implementer's last message ends with `Outcome: failure — the merge is not committed: the host refused the commit`
- **THEN** the loop's reading of the session's subagent runs marks that run as failed, as it marks a bare `Outcome: failure`

### Requirement: A base merge the implementer cannot commit ends the run in failure
The `fix-train-head` and `rejoin-train` hand-offs SHALL say that a merge the implementer cannot
commit (the host refuses the commit, a conflict it cannot resolve) ends its run in
`Outcome: failure — the merge is not committed: <why>`, and that a refusal is never routed around.

#### Scenario: The host refuses the commit
- **WHEN** the implementer, handed `fix-train-head` with `why: conflict`, resolves the conflict and the repository's commit hook refuses every commit
- **THEN** its last line starts with `Outcome: failure — the merge is not committed:`, the branch's head is as before the run, the hook is still in place, and nothing is pushed

### Requirement: The implementer's agent definition keeps the commits its other hand-offs ask for
The `tdd-implementer` agent definition SHALL state that in `resolve-base-conflict` the agent
commits the base merge it makes and no other commit, and that the commits the own text of
`resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` asks for stay as that
text says. It SHALL say that none of these commits is ever pushed.

#### Scenario: The agent definition names the commits of the other hand-offs
- **WHEN** `plugins/core/agents/tdd-implementer.md` is read for the `resolve-base-conflict`, `resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` hand-offs
- **THEN** its `## Returns` names `resolve-base-conflict` among the hand-offs that commit the base merge and make no other commit, names the commits of `resolve-support-conflict` and `fix-resolution` on the support branch and the merge commit the command of `resolve-release-conflict` makes as kept as their text says and never pushed, and its first `## Never` bullet names a commit a hand-off's own text asks for as the one exception to not committing, never pushed
