<!-- devkit-stage specs result=passed attempt=1 commit=49157ee57075d42c0cc9ea75e7e4a776a5a6ca24 -->
# Spec Delta

## ADDED Requirements

### Requirement: A refusal after the commit writes a marker in the git common directory
When the confirmation after its own commit misses an expected attribution line, the commit agent
SHALL write the file `devkit-refused/<full sha of the commit>` in the git common directory that `git
rev-parse --path-format=absolute --git-common-dir` prints, holding each missing line, one per line,
before it returns `refused`; it SHALL neither push nor amend.

#### Scenario: The agent's text gives the command
- **WHEN** the commit agent's Method step 3 and its Escalate section are read
- **THEN** step 3 gives the one command that writes the marker under the common directory, named by `git rev-parse --path-format=absolute --git-common-dir` and `git rev-parse HEAD`, and, when that write fails, under `.claude/devkit-refused/` of `git rev-parse --show-toplevel`; Escalate says the refused commit leaves one of those markers and that a reply says a marker was not written only when neither was, the loop's next `push` then not held

#### Scenario: A real refusal in a linked worktree
- **WHEN** the commit agent, run on its own model, commits in a linked worktree of a scratch clone whose commit-msg hook removes the blank line before the attribution block
- **THEN** the file `<common dir>/devkit-refused/<full sha>` exists, its lines are the missing lines, one per line in the block's order (two lines when two are missing), no file of that name exists under the worktree's own git directory, the remote does not hold the commit and the reflog shows no amend

#### Scenario: An accepted commit
- **WHEN** the confirmation after the commit reads every expected line
- **THEN** no marker is written and the call goes on as before this change

### Requirement: A marker the common directory cannot hold goes to the working tree
When the marker of a refusal cannot be written in the git common directory, the commit agent SHALL
write the same file under `<git rev-parse --show-toplevel>/.claude/devkit-refused/`. Only when
neither can be written SHALL its reply say so after the refusal's reason.

#### Scenario: The common directory's marker cannot be written
- **WHEN** the confirmation misses a line and the folder `devkit-refused` in the common directory is not writable
- **THEN** the agent writes `<worktree>/.claude/devkit-refused/<full sha>` with the missing lines, neither pushes nor amends, and its `refused` reason does not say `marker not written`

#### Scenario: The marker cannot be written
- **WHEN** the confirmation misses a line, the folder `devkit-refused` in the common directory is not writable and neither is `.claude/devkit-refused` in the working tree
- **THEN** the agent neither pushes nor amends, no marker exists, and its `refused` reason ends with `(marker not written: ` and the error

### Requirement: A call that runs no confirmation writes no marker
A call of the commit agent that runs no confirmation SHALL write no marker.

#### Scenario: None writes no marker
- **WHEN** the caller's block is `Attribution (from the caller): none`, in a scratch clone whose commit-msg hook joins the message's last two paragraphs
- **THEN** no confirmation runs, no marker is written and the call ships as before this change

## REMOVED Requirements

### Requirement: A refusal after the commit leaves a marker the loop reads
**Reason**: Split into requirements that each state one behaviour, because its text before the first scenario was over 500 characters and fails `openspec validate --specs --strict`; no behaviour changes.
**Migration**: Read the added requirements "A refusal after the commit writes a marker in the git common directory", "A marker the common directory cannot hold goes to the working tree", "A call that runs no confirmation writes no marker"; every scenario of this requirement is under exactly one of them, unchanged.
