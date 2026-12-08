# Release note

packs: []

## An edit of ADR 0017 selects the test that reads its Amended by lines

- Repository: `scripts/test-map.json` gets an exact key for
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md` listing
  `plugins/openspec/hooks/roadmap-board.test.mjs`, so a change that amends ADR 0017 runs that file (case
  T-21, the order of the ADR's `Amended by` lines) in both tiers of
  `node scripts/test-suite.mjs --own-files` instead of no test, and no longer leaves it to the train.
  `plugins/openspec/hooks/test-suite.test.mjs` pins the selection in the full and the direct tier, and
  that the path selects no test on the map without the key. No pack changes.
