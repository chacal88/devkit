# Release note

packs:
- devkit-openspec: patch

## The guard's bash hook reports its own failure in one line

- **devkit-openspec**: when the `bash` hook of `guard.mjs` fails on its own (a synchronous error while
  judging the command, or a rejection while judging a train's pull request), it now writes one line,
  `devkit guard: <error message>`, to stderr and exits 1, instead of Node's default exit with a stack
  trace. A command the guard refuses keeps its message and exit 2, and an allowed command still exits 0.
