# Release note

packs: []

## The fixture-script guard also flags console.log and process.stdout.end

- Repository: the helper `stdoutWrites` of `plugins/openspec/hooks/fixture-scripts.test.mjs` flags a
  fixture-script line holding `console.log(` or `process.stdout.end(`, as it flags
  `process.stdout.write`, so an answer written in one of those forms next to an exit fails the test. Two
  tests pin the new forms. No hook's behaviour changes. No pack changes.
