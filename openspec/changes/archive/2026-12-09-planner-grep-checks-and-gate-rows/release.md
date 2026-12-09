# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## The planner accounts for its own new tests in a grep check and splits a gate's parts

- **devkit-core**: the `change-planner` agent tells each plan that a check which greps for a text names,
  or excludes, the change's own new test names among its expected hits, since those names may match the
  same text, and that a gate names each `&&` part of its command as its own literal command line, never
  two parts joined with `&&`, so that `deliver-check` finds an `evidence.md` row for each literal part.
  Before, a plan's grep check could miss the change's own new tests among its hits, and a gate joined
  with `&&` found no row until the verifier split it.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's two new sentences.
- Repository: two tests in `deliver-check-records.test.mjs` pin the sentences in the agent and its copies.
