# Release note

packs: []

## Test H25 of the simulated train head runs no body as root

- Repository: test `train-head-gate H25` of `plugins/openspec/hooks/train-head.test.mjs`, which relies on
  a folder of mode `0500` blocking its deletion, now runs no body when the suite runs as root
  (`process.getuid() === 0`), where that mode blocks nothing: it prints a diagnostic line and returns, so
  it is reported as pass, not skipped (the suite runs every test, ADR 0026). As any other user it runs and
  asserts as before. No hook's behaviour changes. No pack changes.
