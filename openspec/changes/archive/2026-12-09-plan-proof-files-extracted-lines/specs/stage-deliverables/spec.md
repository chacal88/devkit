<!-- devkit-stage specs result=passed attempt=1 commit=ee01de1493d1869cd9d9d97ef229a644f62990d8 -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan keeps a gate's extracted lines under proof
The planner SHALL write, in each task of `tasks.md` that saves a gate's output under `proof/`, that the
saved file keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never
the raw log, since a raw log carries paths and names the repository should not publish. The planner's text and its generated CompozyOS copies SHALL
say so.

#### Scenario: A plan whose gate saves its output
- **WHEN** the planner writes `tasks.md` for a change whose plan has a task that saves a gate's or a test run's output under `proof/`
- **THEN** that `tasks.md` says, at that `proof/` mention, that the saved file keeps the extracted lines only and never the raw log

#### Scenario: The generated copies carry the rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text
