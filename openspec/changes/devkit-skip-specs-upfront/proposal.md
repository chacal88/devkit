<!-- devkit-stage proposal result=passed attempt=1 commit=9411fa70bce7fbbd51bb6795377c20f64d81d47e -->
# Proposal

Change: `devkit-skip-specs-upfront` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line `devkit-skip-specs-upfront` in
`openspec/roadmaps/train.md`, declared by the retro of `lite-skip-specs-upfront`; the archived change
`openspec/changes/archive/2026-12-09-lite-skip-specs-upfront/`; [release.md](release.md)). Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `9411fa70`, cut from
`origin/main` at `fa134c42` (after train 115).

## Why

A planner of a full-script (`devkit`) change with no spec delta learns of `skip_specs: true` only when
`openspec validate --strict` refuses the plan: the `proposal` instruction of
`plugins/openspec/schemas/devkit/schema.yaml` names `skip_specs` only after its Sections list (the paragraph
"Every change must either declare at least one capability ..."), the placement `lite-skip-specs-upfront` fixed
in the `devkit-lite` schema. Its retro asked for the same sentence, in the same place, in the `devkit` schema.

## What Changes

- The `proposal` instruction of the `devkit` schema gains one sentence, as its own single-line paragraph, right
  after the paragraph "Create the proposal document that establishes WHY this change is needed." and before
  the paragraph "When code merged since the grill ..." and the first `Sections:` line of the instruction. The
  sentence is the one `devkit-lite` carries, byte for byte: "Before writing Capabilities, decide whether the
  requirements settle any new spec requirement; if none does, write no capability and set `skip_specs: true`
  in the change's .openspec.yaml now, because `openspec validate --strict` refuses a zero-delta change without
  it." Nothing else of the instruction changes; the later mention of `skip_specs` (the "Every change must
  either declare ..." paragraph) stays.
- The repository's copy `openspec/schemas/devkit/schema.yaml` takes the same bytes, through
  `plugins/openspec/skills/devkit/scripts/install-schemas.sh` (or `cp`); `cmp` of the two copies is identical
  and their `diff`, empty, is saved under `proof/`.
- A new test T-2 in `plugins/openspec/hooks/validate-type.test.mjs`, right after the T-1 test of
  `lite-skip-specs-upfront`, reads both `devkit` copies and pins the sentence once in the `proposal`
  instruction, before its `Sections:` line. It is red on today's schema, and red again on four scratch
  mutations (the sentence removed from each copy alone, the sentence moved after the Sections list in each copy
  alone), all recorded under `proof/`.

Non-goals: the `devkit-lite` and `devkit-project` schemas; any other line of the `devkit` instructions;
`flow.json`, `flows/<n>.json`, `scripts/released-flows.json`, `FLOW_VERSIONS` and the flow version (the
schema's artifacts, stages and gates are unchanged); the templates; the old fixture
`plugins/openspec/skills/devkit/scripts/fixtures/schemas-0.13.0/devkit/schema.yaml`; `scripts/test-map.json`;
any spec. No ADR: no decision changes.

## Acceptance criteria

- AC-1 `devkit-sentence-present`: the `proposal` instruction of both `devkit` schema copies holds the sentence once, before its `Sections:` line.
- AC-2 `devkit-pin-test`: a test in `plugins/openspec/hooks/validate-type.test.mjs` fails when either copy lacks the sentence or has it after the Sections list.
- AC-3 `devkit-copies-identical`: `cmp` of the two `devkit` schema copies is identical.
- AC-4 `devkit-patch-release`: devkit-openspec gets a patch release.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change words a schema instruction a planner reads; no spec requirement states that instruction's
text, so no spec changes and the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` only, two files: `plugins/openspec/schemas/devkit/schema.yaml` (one sentence
  and one blank line) and `plugins/openspec/hooks/validate-type.test.mjs` (one test). The repository copy
  `openspec/schemas/devkit/schema.yaml` takes the same two lines. No hook, script, agent, skill, template or
  generated file changes, so the catalog and the CompozyOS agents do not regenerate.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited: its `files` entry of
  `plugins/openspec/schemas/devkit/schema.yaml` already lists `validate-type.test.mjs` (with
  `change-loop-declared-ends.test.mjs`, `change-loop-declared-rounds.test.mjs` and `test-suite.test.mjs`), and
  `direct` has no entry for either changed file. The tests that read the `devkit` schema's text read other
  parts of it and stay green; the grep is in [tasks.md](tasks.md), H-4.
- Release: devkit-openspec, patch, through [release.md](release.md) (ADR 0034); no task bumps a version or
  edits `CHANGELOG.md`.
- Dependencies: `lite-skip-specs-upfront` (archived 2026-12-09; its T-1 test and sentence are on the base).
  Decisions cited: ADR 0034 (the release note), ADR 0036 and ADR 0037 decision 5 (the selective gates),
  ADR 0052 (the short script's plan approval, flow version 3).
- Open decisions inherited: none.

Exit criteria: the phase gates (`node scripts/test-suite.mjs --own-files --direct`, then `python3 scripts/check.py`)
and the evidence gates (`node scripts/test-suite.mjs --own-files`, then `python3 scripts/check.py`) of
[tasks.md](tasks.md) green, each saved under `proof/`; the red run and the four mutation runs recorded under
`proof/`; `openspec validate devkit-skip-specs-upfront --type change --strict` passes.
