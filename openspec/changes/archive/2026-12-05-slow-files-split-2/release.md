# Release note

packs: []

## The slowest change-loop test files are split into parts

- Repository: `change-loop-compozy.test.mjs`, `change-loop-declared.test.mjs`,
  `change-loop-remote-state.test.mjs` and `change-loop-remote.test.mjs` of `plugins/openspec/hooks/` are
  split at their section headings into nine parts of about 47 to 78 s each when run alone (the part
  that holds the CI pin test keeps the name `change-loop-compozy.test.mjs`), with their shared helpers
  in `change-loop-compozy-fixtures.mjs`, `change-loop-declared-fixtures.mjs` and
  `change-loop-remote-state-fixtures.mjs`. The same tests run, with the same names and count; only the
  files that hold them change. `scripts/test-map.json`, the stem lists of `test-suite.test.mjs` and the
  `devkit.delivery.live` command of `openspec/config.yaml` name the parts, so the direct tier of a change
  on `change-loop.mjs` runs them side by side. No pack changes.
