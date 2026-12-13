<!-- devkit-stage specs result=passed attempt=1 commit=c49e52b2806cea2e741c6787093f51981ab86f3e -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan creates its TMPDIR folder before the command and counts its real path
The planner's tasks guidance SHALL say that a task creates the `TMPDIR` folder it writes into a command
before that command runs, and that a folder's real path is what counts: on macOS, where `/tmp` and
`/var/tmp` resolve under `/private`, no folder under `/var/tmp` fits a limit of 11 bytes. The planner's
generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text makes the folder first
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that the task creates the `TMPDIR` folder (`mkdir -p <folder>`) before the command, since a command run under a folder that does not exist fails

#### Scenario: The planner's text names the macOS real path
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that on macOS `/tmp` and `/var/tmp` resolve under `/private` and that no folder under `/var/tmp` there fits a limit of 11 bytes

#### Scenario: The generated copies carry the same sentence
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** each holds the folder-first clause and the macOS clause

### Requirement: The plan states a predicate as a rule with its test rows
The planner's guidance SHALL ask that a predicate the change needs (which paths a check takes, what a
reader accepts, when a guard fires) is written in the plan as a rule in words with its test rows, one row
per case, odd inputs included, and never as a code block for the implementer to copy. The planner's
generated CompozyOS copies SHALL say the same.

#### Scenario: The planner's text asks for a rule, not code
- **WHEN** the planner's guidance is read
- **THEN** it holds a bullet that asks for a predicate as a rule in words with its test rows, odd inputs included, never as a code block for the implementer to copy, right after the bullet on the proof of each variant

#### Scenario: The generated copies carry the same bullet
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** each holds the same rule

### Requirement: The evidence writer's brief names a shell route to the same evidence.md
The brief the `ship-change` skill gives the evidence writer at its `verify` step SHALL say that when the
Write tool refuses `evidence.md` the writer writes the same file, with the same content, through the Bash
tool as one heredoc whose delimiter is quoted (`<<'DEVKIT_EVIDENCE_EOF'`) and whose redirection target is
that file's full path in the change's worktree, and never writes it to another folder.

#### Scenario: The verify brief carries the route
- **WHEN** the `verify` row of the `ship-change` skill is read
- **THEN** after its `no PR comment` clause it names the Bash route, the quoted `DEVKIT_EVIDENCE_EOF` delimiter, the target `<worktree>/openspec/changes/<id>/evidence.md` and the ban on another folder

#### Scenario: A writer refused by the Write tool keeps the file at its path
- **GIVEN** a session isolated in a worktree other than the change's
- **WHEN** the Write tool refuses the evidence writer's `evidence.md`
- **THEN** the brief tells the writer to write that same file at that same path through one quoted heredoc, and to write it nowhere else
