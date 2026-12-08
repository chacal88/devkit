# Release note

packs: []

## The whole-write loop of the hook test fixtures has a test for its EAGAIN retry

- Repository: `plugins/openspec/hooks/fixture-scripts.test.mjs` gains a case that runs the node fake `gh`
  with a preload making its first stdout `writeSync` throw `EAGAIN`, and checks that the 200 KiB answer,
  its stderr and its exit code still arrive whole and that the throw happened once. The retry of the
  whole-write loop is now covered on Linux too, where a pipe takes the whole answer in one write. No
  fixture, hook or pack changes.
