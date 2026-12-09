# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## The planner keeps a gate's extracted lines under proof

- **devkit-core**: the `change-planner` agent tells each task that saves a gate's output under `proof/`
  to keep the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the
  raw log, since a raw log carries paths and names the repository should not publish. Before, a plan could save a run's raw output there, and the
  files had to be cut to their extracted lines afterwards.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's new sentence.
- Repository: a test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.
