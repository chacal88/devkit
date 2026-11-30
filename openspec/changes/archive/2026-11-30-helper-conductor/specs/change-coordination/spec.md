<!-- devkit-stage specs result=passed attempt=1 commit=5a3d5cd1134419c8a804eeb76ef23c7e51c465c2 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Every grill asks the triage agent first
In every grill whose flow lists the triage agent, of a lone `/devkit change` or of a roadmap run,
the questions SHALL first go to the triage agent, which reads the project's files and answers each
one they settle, naming its source. In a lone change only the questions nothing written settles SHALL
be asked of the owner; in a roadmap run they SHALL go to the owner's standing answers, then to a line
for the owner, as the roadmap conductor says. Each triage answer SHALL be recorded in
`requirements.md` under its own heading, apart from the owner's answers.

#### Scenario: A question an ADR answers
- **WHEN** a grill question asks whether the change may use a cron, and an ADR of the project decides it
- **THEN** the owner is not asked, and `requirements.md` records the answer as answered by triage with the ADR's path as its source

#### Scenario: A question nothing written settles
- **WHEN** in a lone `/devkit change` a grill question asks what the owner wants to see when a change is done, and no file says it
- **THEN** the question is asked of the owner, one at a time

#### Scenario: A question nothing written settles in a roadmap run
- **WHEN** in a roadmap run the same question is settled by no file and by no standing answer
- **THEN** no box is opened, and the question is written in the change's line for the owner in the run file

#### Scenario: The summary
- **WHEN** the grill ends
- **THEN** its summary lists the answers by triage apart from the owner's, each with its source

### Requirement: The loop does not repeat a stage that made no progress
Given the progress key of the previous action, the loop SHALL end the run blocked when the same
action comes back with nothing changed, and when a stage handed to its agent comes back with its file
still missing or pending. When the action that comes back unchanged hands a phase's tasks to the
implementer and none of the tasks it hands is plain work, the loop SHALL read those tasks first: a
task whose text starts with the word `Gate` but not with `Gate:` SHALL end the run blocked naming
that task as a mis-written gate; when every handed task's text reads a commit (a range or an
ancestor of `HEAD`) and the change has uncommitted paths outside `openspec/`, the loop SHALL hand the
commit of those paths instead of ending the run; otherwise it SHALL end the run blocked for no
progress.

#### Scenario: Nothing changed
- **WHEN** the loop is called with the previous action's progress key and the new action has the same key
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A stage that was not delivered
- **WHEN** the previous action handed a stage to its agent and that stage's file is still missing or still says it is pending
- **THEN** the run ends blocked, saying the stage ended without delivering its result

#### Scenario: The only open task reads a commit
- **WHEN** phase 1 is handed to the implementer again with nothing changed, its one open task's check reads `git diff --name-only origin/main...HEAD`, and `docs/x.txt` is untracked
- **THEN** the loop hands the commit of `docs/x.txt`, naming phase 1 and that task, and the next hand-off of phase 1 has a new progress key

#### Scenario: Nothing to commit
- **WHEN** the same re-hand comes back with every handed task reading a commit and no uncommitted path outside `openspec/`
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A gate written in another form
- **WHEN** the same re-hand comes back and its one open task reads `1.9 Gate (no test command is declared): ...`
- **THEN** the run ends blocked, naming task 1.9 as a gate whose text does not start with `Gate:`

#### Scenario: An implementer task left
- **WHEN** the same re-hand comes back and one of its handed tasks is plain work
- **THEN** the run ends blocked, saying that stage came back with nothing changed
