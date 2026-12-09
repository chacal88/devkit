# Release note

packs:
- devkit-openspec: patch

## the short script's proposal instruction names skip_specs before its sections

- **devkit-openspec**: the `proposal` instruction of the `devkit-lite` schema now says, right after its
  opening line and before its Sections list, that the planner decides whether the requirements settle any
  new spec requirement before writing Capabilities; when none does, the change writes no capability and
  sets `skip_specs: true` in its `.openspec.yaml` at once, because `openspec validate --strict` refuses a
  zero-delta change without it. The later mentions of `skip_specs` stay. The `devkit` schema, the flow
  files and the flow version are unchanged.
- Repository: `plugins/openspec/hooks/validate-type.test.mjs` pins the sentence and its place before the
  Sections list.
