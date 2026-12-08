packs:
- devkit-panel: patch

## The panel reads fenced blocks of tasks.md as the delivery checker does

- **devkit-panel**: the stage detail and the band count the tasks of a change's `tasks.md` with the
  fence rule of `deliver-check.mjs`: an opening line has 0 to 3 spaces before its three or more
  backticks or tildes, and a backtick opening holds no backtick in its info string; a closing line has
  0 to 3 spaces, a run of the same character at least as long, and nothing after it but spaces or tabs;
  a fence that never closes runs to the end of the file. A `tasks.md` with an unclosed fence now shows
  no task after it, as the delivery checker counts it, so the panel's counts and the checker's no
  longer differ on any top-level fence. Fences inside list items or block quotes are not read.
