# Release note

packs: []

## Adding or moving a test file runs the document-key check

- Repository: `scripts/test-map.json` lists `plugins/openspec/hooks/test-map-documents.test.mjs` under
  `scanners`, so a change that adds, moves or deletes a test file or fixtures module under `plugins/`
  runs the check that every document a test reads is mapped or left out on purpose, at its own gates
  instead of first on the train. The pin in `plugins/openspec/hooks/test-suite.test.mjs` names the six
  scanners. No pack changes.
