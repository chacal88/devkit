<!-- devkit-stage specs result=passed attempt=2 commit=ed398aab8aa2d3eeb215b3f39bf63d8568b9653e -->
# Spec Delta

## ADDED Requirements

### Requirement: A refusal after the commit leaves a marker the loop reads
When the confirmation after its own commit misses an expected attribution line, the commit agent SHALL
write the file `devkit-refused/<full sha of the commit>` in the git common directory that
`git rev-parse --path-format=absolute --git-common-dir` prints, holding each missing line, one per line,
before it returns `refused`; it SHALL neither push nor amend. When the file cannot be written, its reply
SHALL say so after the refusal's reason. A call that runs no confirmation writes no marker.

#### Scenario: The agent's text gives the command
- **WHEN** the commit agent's Method step 3 and its Escalate section are read
- **THEN** step 3 gives the one command that writes the marker under the common directory, named by `git rev-parse --path-format=absolute --git-common-dir` and `git rev-parse HEAD`, and Escalate says the refused commit leaves that marker and that a marker not written is said in the reply

#### Scenario: A real refusal in a linked worktree
- **WHEN** the commit agent, run on its own model, commits in a linked worktree of a scratch clone whose commit-msg hook removes the blank line before the attribution block
- **THEN** the file `<common dir>/devkit-refused/<full sha>` exists, its lines are the missing lines, one per line in the block's order (two lines when two are missing), no file of that name exists under the worktree's own git directory, the remote does not hold the commit and the reflog shows no amend

#### Scenario: An accepted commit
- **WHEN** the confirmation after the commit reads every expected line
- **THEN** no marker is written and the call goes on as before this change

#### Scenario: None writes no marker
- **WHEN** the caller's block is `Attribution (from the caller): none`, in a scratch clone whose commit-msg hook joins the message's last two paragraphs
- **THEN** no confirmation runs, no marker is written and the call ships as before this change

#### Scenario: The marker cannot be written
- **WHEN** the confirmation misses a line and the folder `devkit-refused` in the common directory is not writable
- **THEN** the agent neither pushes nor amends, and its `refused` reason ends with `(marker not written: ` and the error
