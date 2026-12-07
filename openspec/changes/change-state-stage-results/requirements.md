<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> change-state-stage-results (after: coordination-panels) — found by coordination-panels' plan and retro (2026-11-30): the change state names the current stage and not each stage's result, so the change panel runs `flow-check --json` as a second read to draw its stage dots. Carry each stage's result in the state entry; the change panel then stops running `flow-check`.

Classification: domain=process type=feature flags=[contract] (confirmed by the coordinator: a new field of the `state` output that the panel pack reads is a contract)

## Assumptions

- The state entry of `change-loop.mjs state --change <id>` gains one field, `stageResults`: an array in flow order, one object per applied stage (the same stages as `stages`), each with `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode` and `reason`: the fields of one `flow-check --json` stage the panel's `PanelsFlowStage` type reads, with `title` and `reason` already in the `--lang` of the call. `null` when `stages` is `null`.
- `stages` keeps its shape; the change panel's other reads (`tasks.md`, `proposal.md`) stay.
- Only the `state` command computes `stageResults` (from the `report` that `nextAction` already builds): the JSON board's rows and `next` keep their shapes and cost.
- An older devkit-openspec that prints no `stageResults` leaves the panel with no stage results (the stage rows drawn by position as with no flow today); the panel never runs `flow-check`.
- Scope: `plugins/openspec/hooks/change-loop.mjs` (and `flow-check.mjs` for one exported helper), `plugins/panel/hooks/` (model, reads, register, change-panel, types, fixtures), their tests, the `change-state` and panel spec deltas and READMEs.

## Acceptance criteria

- AC-1 `state-carries-results`: `state --change <id>` of a change in the middle of its flow prints `stageResults` with one entry per id of `stages`, in the same order, and each entry's `state`, `result` and `attempt` equal those of the same stage in `flow-check <id> --json`.
- AC-2 `results-in-language`: with `--lang pt-BR` and with `--lang en` each entry's `title` and `reason` are in that language.
- AC-3 `null-when-no-stages`: an archived change, a change with no flow and a previous-script change print `stageResults: null`, as they print `stages: null`.
- AC-4 `board-unchanged`: the JSON board's in-progress rows and `next` print no `stageResults`; their output is byte-identical to before.
- AC-5 `panel-no-flow-check`: a refresh of the change panel runs no `flow-check` process, and draws the same stage dots, Now box, agents and documents from the state entry as from `flow-check` before.
- AC-6 `panel-old-state`: a state entry with no `stageResults` draws without error and with no stage results; no `flow-check` is run.
- AC-7 `real-run`: a real run of `change-loop.mjs state --change <id>` on a real change of this repository and the pane's model drawing that output give the dots of the same change.

## Out of scope

- Publishing the state to another machine (`change-state-other-machine`).
- Any change to `flow-check`'s own output or to the text `status`.
