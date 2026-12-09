<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of boarded-change-own-pr-path (2026-12-08): a task saved a gate's raw output under `proof/` and the files were cut to their extracted lines afterwards; the change-planner's tasks guidance says a task that saves a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish. Test: a planner run on a sample change writes that wording in `tasks.md`.

## Assumptions

- Only the change-planner agent text changes (`plugins/core/agents/change-planner.md`, and its generated CompozyOS copies); no loop or hook behaviour changes.
- The wording goes in the tasks guidance of the agent (the `tasks.md` bullet of step 4), and the planner writes it into the tasks that save a gate's output under `proof/`.
- Coordinator confirmed on behalf of the owner (batch of 2026-12-08). The previous line of the batch (planner-preamble-ticks-only-edit, PR 496) edits the same bullet: this change merges main before implementing and appends its own sentence after that one.

## Acceptance criteria

- AC-1: the change-planner's tasks guidance says that a task saving a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish.
- AC-2: a planner run on a sample change whose plan has a gate task saving output under `proof/` writes that wording in its `tasks.md`.
- AC-3: no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Out of scope

- Any change to the loop, the hooks or the check that reads `proof/`.
