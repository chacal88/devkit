<!-- devkit-stage specs result=passed attempt=1 commit=f9d22c7b42395c8d3420a2d06a4dda3523d5d471 -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan's tasks preamble allows only ticks after the approval
In OpenSpec mode the planner SHALL write in the preamble of `tasks.md` (the lines before its first
section) that the plan files, `tasks.md` included, are not edited after the plan approval but for
ticks: each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there,
and a tick does not make the approval stale, while any other edit of a plan file does. The planner's
text and its generated CompozyOS copies SHALL say so.

#### Scenario: A planner writes the tasks of an OpenSpec change
- **WHEN** the planner writes `tasks.md` for a change under `openspec/changes/<id>/`
- **THEN** the lines before the first section of that `tasks.md` say that after the plan approval the plan files are edited only by ticks, and that a tick does not make the approval stale

#### Scenario: The generated copies carry the rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text
