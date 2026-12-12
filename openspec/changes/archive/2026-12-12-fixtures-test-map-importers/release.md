# Release note

packs: []

## Every fixtures key of the test map lists the tests that use the module

- Repository: the 16 importers that 7 fixtures keys of `scripts/test-map.json` missed are listed, so
  an edit of `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` now selects `roadmap-board.test.mjs`
  and `roadmap-loop-conductor.test.mjs`, among others. A new guard in
  `plugins/openspec/hooks/guard.test.mjs` checks every fixtures module against the runner's own
  closure of importers and fails, naming the key and the test, when a key is missing or misses one;
  a key may list more. No pack changes.
