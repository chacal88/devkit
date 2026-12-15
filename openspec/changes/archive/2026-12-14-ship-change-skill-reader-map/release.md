# Release note

packs: []

## The map guards derive the skill's helpers and check every live reader

- Repository: the `ship-change` skill guard of `plugins/openspec/hooks/test-map-documents.test.mjs`
  derives the exported helpers that read the skill from the modules under `plugins/` and `scripts/`,
  directly or through another helper, instead of knowing `shipSkill()` by name. A new helper's callers
  must then be in the skill's key of `scripts/test-map.json`. A new test of
  `plugins/openspec/hooks/guard.test.mjs` finds every suite test that reads `openspec/roadmap.md`,
  `openspec/config.yaml` or an ADR file. It covers reads through a root constant, a reader function or
  an inline join three folders up (directly or in a one-line reader function), and it fails when the document's key leaves a reader out. Slow
  readers of an ADR are not counted. The key `openspec/config.yaml` gains the four readers it missed:
  `compozy-driver`, `git-fake`, `roadmap-board` and `specs-strict` (each `.test.mjs`). No pack changes.
