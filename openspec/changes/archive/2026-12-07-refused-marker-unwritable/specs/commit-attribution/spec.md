<!-- devkit-stage specs result=passed attempt=1 commit=6d689fbdd709cbf21afec9e10c1d0a5d012f8c26 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A refusal after the commit leaves a marker the loop reads
When the confirmation after its own commit misses an expected attribution line, the commit agent SHALL
write the file `devkit-refused/<full sha of the commit>` in the git common directory that
`git rev-parse --path-format=absolute --git-common-dir` prints, holding each missing line, one per line,
before it returns `refused`; it SHALL neither push nor amend. When that file cannot be written, it SHALL
write the same file under `<git rev-parse --show-toplevel>/.claude/devkit-refused/`. Only when neither
can be written SHALL its reply say so after the refusal's reason. A call that runs no confirmation
writes no marker.

#### Scenario: The agent's text gives the command
- **WHEN** the commit agent's Method step 3 and its Escalate section are read
- **THEN** step 3 gives the one command that writes the marker under the common directory, named by `git rev-parse --path-format=absolute --git-common-dir` and `git rev-parse HEAD`, and, when that write fails, under `.claude/devkit-refused/` of `git rev-parse --show-toplevel`; Escalate says the refused commit leaves one of those markers and that a reply says a marker was not written only when neither was, the loop's next `push` then not held

#### Scenario: A real refusal in a linked worktree
- **WHEN** the commit agent, run on its own model, commits in a linked worktree of a scratch clone whose commit-msg hook removes the blank line before the attribution block
- **THEN** the file `<common dir>/devkit-refused/<full sha>` exists, its lines are the missing lines, one per line in the block's order (two lines when two are missing), no file of that name exists under the worktree's own git directory, the remote does not hold the commit and the reflog shows no amend

#### Scenario: An accepted commit
- **WHEN** the confirmation after the commit reads every expected line
- **THEN** no marker is written and the call goes on as before this change

#### Scenario: None writes no marker
- **WHEN** the caller's block is `Attribution (from the caller): none`, in a scratch clone whose commit-msg hook joins the message's last two paragraphs
- **THEN** no confirmation runs, no marker is written and the call ships as before this change

#### Scenario: The common directory's marker cannot be written
- **WHEN** the confirmation misses a line and the folder `devkit-refused` in the common directory is not writable
- **THEN** the agent writes `<worktree>/.claude/devkit-refused/<full sha>` with the missing lines, neither pushes nor amends, and its `refused` reason does not say `marker not written`

#### Scenario: The marker cannot be written
- **WHEN** the confirmation misses a line, the folder `devkit-refused` in the common directory is not writable and neither is `.claude/devkit-refused` in the working tree
- **THEN** the agent neither pushes nor amends, no marker exists, and its `refused` reason ends with `(marker not written: ` and the error

## ADDED Requirements

### Requirement: The commit agent never stages a refusal marker
The commit agent SHALL never stage a path under `.claude/devkit-refused/`, whether it was given the
files by name or derives them from `git status`, and SHALL refuse to commit when such a path is staged,
naming it.

#### Scenario: The agent's text
- **WHEN** the commit agent's Method steps 1 and 2 are read
- **THEN** step 1 says a path under `.claude/devkit-refused/` is never staged, files derived from `git status` included, and step 2 refuses a staged one, naming it

#### Scenario: A real call beside a fallback marker
- **WHEN** the commit agent is asked to commit the files `git status` shows, in a working tree holding an untracked `.claude/devkit-refused/<full sha>` and one new file
- **THEN** its commit holds the new file only, and the marker stays untracked with the same bytes
