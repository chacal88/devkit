# Release note

packs: []

## The merged-list answer of the node fake gh has a test for its exit code

- Repository: a new test in `plugins/openspec/hooks/fixture-scripts.test.mjs` sets the merged-list
  fixture of the node fake `gh` of `plugins/openspec/hooks/test-fixtures.mjs` to an array answer with a
  non-zero exit, runs `pr list --state merged` through it, and checks the exit code and the answer
  projected to the requested fields, so dropping the fixture's exit from that answer turns the suite red.
  No hook's behaviour changes. No pack changes.
