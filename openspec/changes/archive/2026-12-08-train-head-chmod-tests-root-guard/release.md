# Release note

packs: []

## Test H11 of the simulated train head runs no body as root

- Repository: test `train-head-gate H11 an error after the command ran leaves the command's output in
  --output` of `plugins/openspec/hooks/train-head.test.mjs`, whose command leaves a folder of mode `0500`
  to make the removal of the head fail, now runs no body when the suite runs as root
  (`process.getuid() === 0`), where that mode blocks nothing: it prints a diagnostic line and returns, so it
  is reported as pass, not skipped (the suite runs every test, ADR 0026), as H25 already does. As any other
  user it runs and asserts as before. No hook's behaviour changes. No pack changes.
