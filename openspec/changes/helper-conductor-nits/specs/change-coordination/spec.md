<!-- devkit-stage specs result=passed attempt=1 commit=d091094036273ddc570d301932e0eed026bda3c0 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The loop does not repeat a stage that made no progress
Given the progress key of the previous action, the loop SHALL end the run blocked when the same
action comes back with nothing changed, and when a stage handed to its agent comes back with its file
still missing or pending. When the action that comes back unchanged hands a phase's tasks to the
implementer and none of the tasks it hands is plain work, the loop SHALL read those tasks first: a
task whose text starts with the word `gate`, in any case, but not with `Gate:` SHALL end the run
blocked naming that task as a mis-written gate; when every handed task's text reads a commit (a range
or an ancestor of `HEAD`) and the change has uncommitted paths outside `openspec/`, the loop SHALL
hand the commit of those paths instead of ending the run; otherwise it SHALL end the run blocked for
no progress.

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

#### Scenario: A gate written in lower case or with a space before its colon
- **WHEN** the same re-hand comes back and its one open task reads `1.9 gate: run the checks`, or `1.9 Gate : run the checks`
- **THEN** the run ends blocked, naming task 1.9 as a gate whose text does not start with `Gate:`

#### Scenario: A word that only begins with Gate
- **WHEN** the same re-hand comes back and its one open task reads `1.9 Gatehouse rules are written`
- **THEN** the run ends blocked, saying that stage came back with nothing changed

#### Scenario: A near-miss is not the phase's gate
- **WHEN** phase 1's tasks are `1.7 gate: run the checks`, `1.8 Gate : run the checks` and `` 1.9 Gate: `node -e 0` green ``
- **THEN** the phase's gate is task 1.9, and tasks 1.7 and 1.8 are open tasks of the phase

#### Scenario: An implementer task left
- **WHEN** the same re-hand comes back and one of its handed tasks is plain work
- **THEN** the run ends blocked, saying that stage came back with nothing changed
