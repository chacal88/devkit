packs:
- devkit-openspec: patch

## The checkers read fenced blocks as CommonMark does

- **devkit-openspec**: `deliver-check.mjs` reads a fenced block of `tasks.md`, of the evidence's Gates
  section and of a train record as CommonMark reads one at the top level of the text: an opening line
  has 0 to 3 spaces before its three or more backticks or tildes, and a backtick opening holds no
  backtick in its info string; a closing line has 0 to 3 spaces, a run of the same character at least as
  long, and nothing after it but spaces or tabs; a fence that never closes runs to the end of the text.
  **Breaking** for a file with an unclosed fence: every line after it is now inside it, so a task or a
  gate there is no longer counted. The rule is exported (`fenceOpening`, `closesFence`, `fenceBlocks`,
  `fencedLines`) and `train-loop.mjs` reads the train record with it instead of its own pattern; the
  records it writes do not change. Fences inside list items or block quotes are not read.
