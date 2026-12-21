# Release note

packs: []

## The conductor's live-documents check runs every reader of the live documents

- Repository: `devkit.delivery.live` of `openspec/config.yaml` now names 21 test files instead of 9.
  It is the command the conductor runs on an `openspec/`-only pull request before it merges it off
  the train. The 21 files are every suite test that `scripts/test-map.json` lists under
  `openspec/config.yaml` or `openspec/roadmap.md`. A new test in
  `plugins/openspec/hooks/test-map-documents.test.mjs` fails, naming the test, when a reader of
  those two keys is left out of the command, or when one of the 9 earlier files is dropped. That test
  file is now listed under `openspec/config.yaml` of the map and in the command. The conductor test of
  `plugins/openspec/hooks/guard.test.mjs` accepts any test file the map lists, not only a slow one.
  No pack changes.
