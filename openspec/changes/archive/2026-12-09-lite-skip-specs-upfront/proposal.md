<!-- devkit-stage proposal result=passed attempt=1 commit=9ecaa6420ece2913c38c55a6c2cb1281a9cf00ed -->
# Proposal

Change: `lite-skip-specs-upfront` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `lite-skip-specs-upfront` in
`openspec/roadmaps/train.md`, declared by the retro of `train-head-signal-window-and-own-folder-tests`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to
H-4). Plan base: the branch at `9ecaa642`, cut from `origin/main` at `3784d582` (train 105).

## Why

A planner of a `devkit-lite` change with no spec delta learns of `skip_specs: true` only when
`openspec validate --strict` refuses the plan: the `proposal` instruction of
`plugins/openspec/schemas/devkit-lite/schema.yaml` names `skip_specs` only after its Sections list (the
paragraph "Every change must either declare at least one capability ..." and the closing "Copy the
acceptance criteria ..." paragraph), so a planner who drafts the sections in order meets it after the
Capabilities section is written. The retro of `train-head-signal-window-and-own-folder-tests` asked for the
rule up front.

## What Changes

- The `proposal` instruction of the `devkit-lite` schema gains one sentence, as its own paragraph, right
  after the paragraph "Create the proposal document that establishes WHY this change is needed." and before
  "Sections:": "Before writing Capabilities, decide whether the requirements settle any new spec
  requirement; if none does, write no capability and set `skip_specs: true` in the change's .openspec.yaml
  now, because `openspec validate --strict` refuses a zero-delta change without it." Nothing else of the
  instruction changes; the two later mentions of `skip_specs` stay.
- The repository's copy `openspec/schemas/devkit-lite/schema.yaml` takes the same bytes, through
  `plugins/openspec/skills/devkit/scripts/install-schemas.sh`.
- A test in `plugins/openspec/hooks/validate-type.test.mjs` pins the sentence and its line before the
  `Sections:` line of the `proposal` instruction; it is red on today's schema and red again on a scratch
  mutation that moves the sentence after the Sections list, both recorded under `proof/`.

Non-goals: the `devkit` schema (its proposal instruction is left as it is; a retro roadmap line if it needs
the same sentence); `flow.json`, `flows/<n>.json`, `scripts/released-flows.json`, `FLOW_VERSIONS` and the
flow version (the schema's artifacts, stages and gates are unchanged); the templates; the old fixture
`plugins/openspec/skills/devkit/scripts/fixtures/schemas-0.13.0/devkit-lite/schema.yaml`; any spec. No ADR:
no decision changes.

## Acceptance criteria

- AC-1: The `proposal` instruction of the `devkit-lite` schema names `skip_specs: true` before its Sections list, saying that a change whose requirements settle no new spec requirement sets it in the change's `.openspec.yaml` and writes no capability.
- AC-2: A test in `plugins/openspec/hooks/validate-type.test.mjs` fails when that sentence is missing or placed after the Sections list.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change words a schema instruction a planner reads; no spec requirement states that instruction's
text, so no spec changes and the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` only, two files: `plugins/openspec/schemas/devkit-lite/schema.yaml` (one
  sentence and one blank line) and `plugins/openspec/hooks/validate-type.test.mjs` (one test). The
  repository copy `openspec/schemas/devkit-lite/schema.yaml` takes the same two lines. No hook, script,
  agent, skill, template or generated file changes, so the catalog and the CompozyOS agents do not
  regenerate.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited: its `files` entry of
  `plugins/openspec/schemas/devkit-lite/schema.yaml` already lists `validate-type.test.mjs` (with
  `change-loop-declared-ends.test.mjs`, `change-loop-declared-rounds.test.mjs` and `test-suite.test.mjs`),
  and `direct` has no entry for either changed file. The tests that read the schema's text
  (`change-loop-declared-ends.test.mjs` `SCHEMA_SENTENCE`, `test-suite.test.mjs` on the `unit-tests` stage,
  `flow-check.test.mjs` on the copies, the first instruction lines and the stage parity) read other parts of
  it and stay green; the grep is in [tasks.md](tasks.md), H-3.
- Release: devkit-openspec, patch, through [release.md](release.md) (ADR 0034); no task bumps a version or
  edits `CHANGELOG.md`.
- Dependencies: none open. Decisions cited: ADR 0016 (stage roles write their own files; the schema
  instruction is the planner's), ADR 0034 (the release note), ADR 0036 and ADR 0037 decision 5 (the
  selective gates), ADR 0052 (the short script's plan approval, flow version 3).
- Open decisions inherited: none.

Exit criteria: the phase gate (`node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`)
and the evidence gate (`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`) of
[tasks.md](tasks.md) green, each saved under `proof/`; the red run and the mutation run recorded under
`proof/`; `openspec validate lite-skip-specs-upfront --type change --strict` passes.
