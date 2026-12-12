# Release note

packs:
- devkit-openspec: patch

## The guard's bash hook blocks the command it crashed on, in a devkit project

- **devkit-openspec**: when the `bash` hook of `guard.mjs` fails on an error of its own while judging a
  command (a synchronous error, or a rejection while judging a train's pull request), it still writes
  one line, `devkit guard: <error message>`, to stderr, and now blocks the command (exit 2) when the
  session's project chose devkit, or when the guard cannot tell whether it did. In a folder with no
  project, or a project whose `openspec/config.yaml` selects neither devkit schema, it still exits 1
  and the command runs. `DEVKIT_BYPASS=1` at Claude Code's start still lets every command through. A
  command the guard refuses keeps its message and exit 2, and an allowed command still exits 0. Known
  limit: a session outside devkit whose command reaches into a devkit project is not blocked on a
  crash.
- Repository: ADR [guard-bash-crash-fails-closed] (proposed) records the decision;
  `docs/openspec-flow.md` states it under "Where the hooks act" and in a Troubleshooting row.
