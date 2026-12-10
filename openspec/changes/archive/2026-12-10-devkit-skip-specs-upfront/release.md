# Release note

packs:
- devkit-openspec: patch

## the full script's proposal instruction names skip_specs before its sections

- **devkit-openspec**: the `proposal` instruction of the `devkit` schema now says, right after its opening
  line and before its Sections list, that the planner decides whether the requirements settle any new spec
  requirement before writing Capabilities; when none does, the change writes no capability and sets
  `skip_specs: true` in its `.openspec.yaml` at once, because `openspec validate --strict` refuses a
  zero-delta change without it. It is the sentence the `devkit-lite` schema already carries; the later
  mention of `skip_specs` stays. The `devkit-lite` schema, the flow files and the flow version are unchanged.
- Repository: `plugins/openspec/hooks/validate-type.test.mjs` pins the sentence and its place before the
  Sections list in both copies of the `devkit` schema, the pack's and `openspec/schemas/`.
