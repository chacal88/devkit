# Release note

packs: []

## The whole-write loop of the fixture scripts has tests for its rethrow and its resume offset

- Repository: two new tests in `plugins/openspec/hooks/fixture-scripts.test.mjs` run the node fake `gh`
  of `plugins/openspec/hooks/test-fixtures.mjs` with a preload on its stdout writes: one makes the write
  throw `EPIPE` and checks that the script leaves at once, naming the error, with no retry; the other
  writes half of the answer, then throws `EAGAIN` once, and checks that the answer still arrives whole
  and in order with its exit code. Dropping the rethrow or the resume offset from the loop turns the
  suite red. No hook's behaviour changes. No pack changes.
