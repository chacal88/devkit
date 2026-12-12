# Release note

packs: []

## The split guards derive their families, imports and live readers from the files

- Repository: `scripts/test-map.json` links `plugins/openspec/hooks/guard.test.mjs` to the map's own
  key, so a change that edits only the map runs the fixtures-key guard. The two split guards of
  `guard.test.mjs` no longer keep hand lists. They find the families from the
  `change-loop-<family>-fixtures.mjs` files on disk and see an import in any quote and in the `from`,
  bare `import` and `import()` forms. They also find a live read of `openspec/roadmap.md`,
  `openspec/config.yaml` or `docs/adr` through any root constant or reader function declared in a part
  or in a fixtures module it imports. No pack changes.
