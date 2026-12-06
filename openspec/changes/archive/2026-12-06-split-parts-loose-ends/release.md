# Release note

packs: []

## The split's fixtures keys and live readers are pinned

- Repository: the `scripts/test-map.json` key of `plugins/openspec/hooks/change-loop-remote-fixtures.mjs`
  selects only the two test files that import it (`change-loop-remote-jira.test.mjs` and
  `change-loop-remote-state-budget.test.mjs`). Two new tests of `plugins/openspec/hooks/guard.test.mjs`
  fail when the map key of a fixtures module of the `change-loop-compozy`, `change-loop-declared` and
  `change-loop-remote` parts lists a test file that does not import it or misses one that does, and when a
  part of those families that reads `openspec/roadmap.md`, `openspec/config.yaml` or `docs/adr/` is
  missing from `devkit.delivery.live`. The headers of the jira and state-budget parts name the files they
  really share, and one comment of `status-line.test.mjs` is wrapped. No pack changes.
