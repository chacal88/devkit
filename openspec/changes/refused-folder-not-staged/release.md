# Release note

packs:
- devkit-openspec: patch

## the guard refuses a commit that would take a refusal marker

- **devkit-openspec**: in a project opted in to the flow, the `bash` hook of `guard.mjs` refuses a
  `git commit` whose index holds a path under `.claude/devkit-refused/`, the fallback marker the commit
  agent leaves when the git common directory cannot be written (ADR 0055). The index is read in the
  commit's own directory (after a `cd`, or with `-C`); the reason names each staged marker and says how
  to unstage it. An unstaged marker, a project not opted in, `DEVKIT_BYPASS=1` and a directory where
  `git diff --cached` cannot run let the commit through. The hook table of the pack's README names the
  new refusal.
- Repository: `docs/openspec-flow.md` names it in its gate table; tests in `guard.test.mjs`.
