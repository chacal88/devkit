<!-- devkit-stage requirements result=passed attempt=1 commit=9411fa70bce7fbbd51bb6795377c20f64d81d47e -->
# Requirements

## Request

> declared by the retro of lite-skip-specs-upfront (2026-12-09): the `proposal` instruction of the `devkit` schema names `skip_specs: true` only inside the Capabilities bullet and after its Sections list, the placement `devkit-lite` had; add the same sentence before its Sections list in `plugins/openspec/schemas/devkit/schema.yaml` and its `openspec/schemas` copy, pinned by a test beside T-1 in `plugins/openspec/hooks/validate-type.test.mjs`, with a devkit-openspec patch release.

## Assumptions

Classification: domain=process type=feature flags=[] (confirmed: the roadmap line fixes the files and the test).

- The sentence added is the one `devkit-lite` already carries, byte for byte: "Before writing Capabilities, decide whether the requirements settle any new spec requirement; if none does, write no capability and set `skip_specs: true` in the change's .openspec.yaml now, because `openspec validate --strict` refuses a zero-delta change without it." (answered by the roadmap line and `openspec/changes/archive/2026-12-09-lite-skip-specs-upfront/tasks.md:22`).
- It goes in `plugins/openspec/schemas/devkit/schema.yaml`, in the `proposal` instruction, as its own single-line paragraph right after "Create the proposal document that establishes WHY this change is needed." and before the first `Sections:` line of that instruction; the two later mentions of `skip_specs` stay.
- `openspec/schemas/devkit/schema.yaml` takes the same bytes (`cmp` identical before and after).
- The pin is one new test in `plugins/openspec/hooks/validate-type.test.mjs`, right after the T-1 test of `lite-skip-specs-upfront`, that reads both `devkit` schema copies and fails when either lacks the sentence exactly once, or has it after `Sections:`.
- `plugins/openspec/.claude-plugin/plugin.json` gets a patch bump of devkit-openspec by the release step; `scripts/test-map.json` is untouched (no new test file).

## Acceptance criteria

- AC-1 `devkit-sentence-present`: the `proposal` instruction of both `devkit` schema copies holds the sentence once, before its `Sections:` line.
- AC-2 `devkit-pin-test`: a test in `plugins/openspec/hooks/validate-type.test.mjs` fails when either copy lacks the sentence or has it after the Sections list.
- AC-3 `devkit-copies-identical`: `cmp` of the two `devkit` schema copies is identical.
- AC-4 `devkit-patch-release`: devkit-openspec gets a patch release.

## Out of scope

- Any other change to the `devkit` or `devkit-lite` instructions, the specs, the flow or the map.

## Answered by triage

1. [scope] Which sentence and where? -> the `devkit-lite` sentence, before the Sections list (source: `openspec/roadmaps/train.md:205`)
2. [end effect] How is it pinned? -> one test beside T-1 reading both copies (source: `openspec/roadmaps/train.md:205`)
3. [project rules] Release? -> devkit-openspec patch release (source: `openspec/roadmaps/train.md:205`)
