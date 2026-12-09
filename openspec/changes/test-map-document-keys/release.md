# Release note

packs: []

## Every document a test reads is mapped or left out on purpose

- Repository: the new `plugins/openspec/hooks/test-map-documents.test.mjs` reports, by path, each
  document under `docs/` that a test reads (a literal path or the `'docs', '<sub>', '<name>.md'`
  argument form) and that neither has an exact key with a test in `scripts/test-map.json` nor is on the
  test's exclusion list, and each stale exclusion (keyed, read by no test, or read by a fast test).
  `scripts/test-map.json` gets keys for ADR 0022 and ADR 0046, listing
  `plugins/openspec/hooks/train-head-gate.test.mjs`, so an edit of either runs that test at a change's
  gates; the ten documents read only by slow tests are on the exclusion list with their reasons. No
  pack changes.
