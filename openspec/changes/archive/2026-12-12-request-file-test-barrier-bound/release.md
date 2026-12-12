# Release note

packs: []

## The request-file race tests bound their barrier and assert both exit codes

- Repository: the `race()` helper of `plugins/openspec/hooks/request-file.test.mjs` bounds its barrier wait
  (10 seconds by default; a child still waiting prints `barrier-timeout` and exits 2, and the parent kills a
  child still running 20 seconds later), the two `request write race` tests assert that both children exit
  with code 0, and a new test proves that a sibling exiting before its ready file ends the run with a failure,
  not a hang. No hook's behaviour changes. No pack changes.
