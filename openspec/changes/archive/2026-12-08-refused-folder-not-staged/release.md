# Release note

packs:
- devkit-openspec: patch

## the guard refuses a commit that would take a refusal marker

- **devkit-openspec**: in a project opted in to the flow, the `bash` hook of `guard.mjs` refuses a
  Bash command holding a `git commit` that would take a path under `.claude/devkit-refused/`, the
  fallback marker the commit agent leaves when the git common directory cannot be written (ADR 0055):
  when the commit's index already holds one, when a `git add` or `git commit` of the same command names
  one, the folder or `.claude` (a leading `./` or a trailing `/` makes no difference), or when
  `git commit -a` would take a tracked one. Each segment is read in its own directory (after a `cd`, or
  with `-C`); the reason names the path and says how to proceed. A marker only in the tree, a command
  that stages without committing, a project not opted in, `DEVKIT_BYPASS=1` and a directory where git
  cannot run let the command through. A pathspec in plain quotes (`".claude"`) is read as its content;
  one given through a variable, a glob, or quotes around `$`, a glob or a space is let through, and the
  next commit's index read catches the marker it stages. The hook table of the pack's README names the
  refusal.
- Repository: `docs/openspec-flow.md` names it in its gate table; tests in `guard.test.mjs`.
