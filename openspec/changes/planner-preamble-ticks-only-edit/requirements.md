<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> declared by the retro of refused-marker-bare-repo-test (2026-12-08): the planner's `tasks.md` preamble says the file is not edited after the plan approval, but the loop reads its ticks there and keeps asking for the phase until they are made (a tick does not stale the approval); the preamble says that ticks are the only edit allowed after the approval

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Only the change-planner agent text changes (`plugins/core/agents/change-planner.md`, and its generated CompozyOS copy); no loop or hook behaviour changes.
- The loop keeps reading ticks in `tasks.md` and a tick does not stale the approval (existing behaviour, `devkit-lite/schema.yaml`).
- Coordinator confirmed on behalf of the owner (batch of 2026-12-08).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: the change-planner's tasks guidance says that the plan files, `tasks.md` included, are not edited after the plan approval but for ticks, and tells the planner to write that in the `tasks.md` preamble.
- AC-2: a planner run on a sample change writes a `tasks.md` preamble that says ticks are the only edit allowed after the approval.
- AC-3: no behaviour changes: the loop, the hooks and `deliver-check` behave as before.

## Out of scope

- Any change to the loop's reading of ticks or to the approval digest.
