# Release note

packs: []

## Two ADRs-line pins find their entries by name

- Repository: the test "multi-roadmaps D-14 config" of `plugins/openspec/hooks/guard.test.mjs` and the
  AC-14 pin of `plugins/openspec/hooks/release-note.test.mjs` find their entries of the `ADRs:` line of
  `openspec/config.yaml` by name, wherever they stand, so a change that adds an ADR entry between or
  after them no longer turns either test red on a merge. The release-note pin still requires its two
  records to name each other. No pack changes.
