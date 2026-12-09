# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## The planner says ticks are the only edit of the plan after its approval

- **devkit-core**: the `change-planner` agent writes, in the preamble of an OpenSpec change's
  `tasks.md`, that the plan files, `tasks.md` included, are not edited after the plan approval but for
  ticks: each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there,
  and a tick does not make the approval stale, while any other edit of a plan file does. Before, a plan
  could say `tasks.md` is not edited at all after the approval, and the loop kept asking for a phase
  whose tasks the implementation left unticked.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's new sentence.
- Repository: a test in `deliver-check-records.test.mjs` pins the sentence in the agent and its copies.
