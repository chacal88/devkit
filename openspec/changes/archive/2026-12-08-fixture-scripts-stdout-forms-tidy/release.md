# Release note

packs: []

## The fixture-script guard's comments say what it checks, and its form tests are one table

- Repository: in `plugins/openspec/hooks/fixture-scripts.test.mjs`, the comments above the guard tests
  say that `stdoutWrites` flags a line holding `process.stdout.write`, `console.log(` or
  `process.stdout.end(`, and no longer claim it looks for a nearby exit. The two form tests are now one
  table-driven test with a row per form and one negative check. No hook's behaviour changes. No pack
  changes.
