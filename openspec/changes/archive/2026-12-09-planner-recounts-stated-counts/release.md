# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## The planner recounts every figure it states about a file from the planned diff

- **devkit-core**: the `change-planner` agent recomputes from the planned diff, before the plan goes to
  readiness, every count the plan states about a file's lines or entries (lines added, links, keys,
  entries) and writes the recomputed figure. Before, a plan could state a figure the diff did not match
  (two links where the diff added three lines across two keys), and the review found it.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's new sentence.
- Repository: one test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.
