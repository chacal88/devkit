<!-- devkit-stage requirements result=passed attempt=1 commit=9ecaa6420ece2913c38c55a6c2cb1281a9cf00ed -->
# Requirements

## Request

> declared by the retro of train-head-signal-window-and-own-folder-tests (2026-12-08): the planner of a change with no spec delta learned of `skip_specs: true` only when `openspec validate --strict` refused the plan; the `devkit-lite` schema instructions for the proposal say that a change whose requirements settle no new spec requirement sets `skip_specs: true` in `.openspec.yaml`. Test: the instruction text names `skip_specs`, pinned by the schema's own test.

## Assumptions

- The `proposal` instruction of `plugins/openspec/schemas/devkit-lite/schema.yaml` already names `skip_specs` (in the Capabilities bullet and after the Sections list), after the planner has begun drafting; the gap is placement. Confirmed by the coordinator.
- The new sentence goes right after the paragraph that starts "Create the proposal document", before the Sections list.
- Only `devkit-lite` changes; the `devkit` schema stays as it is.
- Both copies of the schema (`plugins/openspec/schemas/devkit-lite/schema.yaml` and `openspec/schemas/devkit-lite/schema.yaml`) stay byte-identical; no `flow.json` change.
- The pin lives in `plugins/openspec/hooks/validate-type.test.mjs`, which already reads the `devkit-lite` schema; no new `scripts/test-map.json` key.
- devkit-openspec gets a release bump.

## Acceptance criteria

- AC-1: The `proposal` instruction of the `devkit-lite` schema names `skip_specs: true` before its Sections list, saying that a change whose requirements settle no new spec requirement sets it in the change's `.openspec.yaml` and writes no capability.
- AC-2: A test in `plugins/openspec/hooks/validate-type.test.mjs` fails when that sentence is missing or placed after the Sections list.

## Out of scope

- The `devkit` schema (a retro roadmap line if it needs the same sentence).
- Any `flow.json` or flow version change.
