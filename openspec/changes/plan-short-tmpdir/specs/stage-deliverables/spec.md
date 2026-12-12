<!-- devkit-stage specs result=passed attempt=1 commit=14f042aa59ecc9949a028a82fbbfeadd1a3f68dc -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan's TMPDIR in a task's command is a short folder
The planner's tasks guidance SHALL say that a `TMPDIR` the plan writes into a task's command is a short
folder such as `/var/tmp/d`, never one built from the change id, and that a command the project runs with
no `TMPDIR` gets none. The guidance SHALL NOT hold the prefix `/var/tmp/devkit-`. The planner's generated
CompozyOS copies SHALL say the same.

#### Scenario: The planner's text states the short TMPDIR rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that a `TMPDIR` written into a task's command is a short folder such as `/var/tmp/d`, never one built from the change id, and that a command run with no `TMPDIR` gets none

#### Scenario: No copy of the planner's text holds the long prefix
- **WHEN** the planner's text, its generated `change-planner` seat and its installed copy are read
- **THEN** none of them holds `/var/tmp/devkit-`, and each names `/var/tmp/d`

#### Scenario: A planner run on a project that asks for a TMPDIR of its own
- **WHEN** the planner plans a change in a project whose instructions ask for a `TMPDIR` of its own for test runs
- **THEN** every `TMPDIR` its `tasks.md` writes into a command is a short folder, none built from the change id, and its `tasks.md` holds no `/var/tmp/devkit-`
