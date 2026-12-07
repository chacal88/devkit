# Release note

packs: []

## The fixture scripts of the hook tests answer on stdout through one whole-write helper

- Repository: the node fake `gh` (its merged-PR body, merged-list and fixture answers), the simulated
  GitHub `gh` and the fake `compozy` of `plugins/openspec/hooks/test-fixtures.mjs` write their stdout
  answers through one shared helper that loops on `writeSync` to fd 1, retried on `EAGAIN`, before it
  exits, so an answer past a pipe's 64 KiB arrives whole on a Mac as on Linux. Their answers, stderr
  lines and exit codes are unchanged. A new test file, `plugins/openspec/hooks/fixture-scripts.test.mjs`,
  fails when a fixture script of that module writes on stdout outside the helper, and reads 200 KiB
  answers of the fakes through a slowly drained pipe. No hook's behaviour changes. No pack changes.
