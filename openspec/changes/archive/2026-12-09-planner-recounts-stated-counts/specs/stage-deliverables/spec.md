<!-- devkit-stage specs result=passed attempt=1 commit=9a05e001514081b442fcfd9aa45e341ed917e56a -->
# Spec Delta

## ADDED Requirements

### Requirement: The plan's stated counts are recomputed from the planned diff
The planner's tasks guidance SHALL say that, before the plan goes to readiness, the planner recomputes
from the planned diff every count the plan states about a file's lines or entries (lines added, links,
keys, entries) and writes the recomputed figure. The planner's generated CompozyOS copies SHALL say the
same.

#### Scenario: The planner's text states the recount rule
- **WHEN** the planner's tasks guidance is read
- **THEN** it says that every count the plan states about a file's lines or entries (lines added, links, keys, entries) is recomputed from the planned diff before readiness, and that the recomputed figure is the one written

#### Scenario: The generated copies carry the recount rule
- **WHEN** the CompozyOS agents are generated from the planner's text
- **THEN** the generated `change-planner` seat and its installed copy hold the same sentence as the planner's text
