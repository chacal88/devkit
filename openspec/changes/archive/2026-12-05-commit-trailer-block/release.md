# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the commit agent separates the attribution trailers and checks them

- **devkit-core**: the `commit-and-pr` agent ends a commit message with the attribution lines of
  trailer form (`Token: value`) as its last paragraph, after a blank line, one per line, so git reads
  each as a trailer; a line not of that form goes byte for byte in a paragraph of its own before them,
  and a footer such as `BREAKING CHANGE:` goes before them too. It writes the message to a temporary
  file outside the repository, checks it with `git interpret-trailers --parse --no-divider` before
  `git commit -F`, and fixes the message when a line is missing; after the commit it reads
  `git log -1 --format='%(trailers)'`, and when a line is missing it neither pushes nor amends and
  returns `refused` with the commit's sha and the lines. With `Attribution (from the caller): none` it
  writes no trailer and runs no check. The `commit-message-guidelines` skill states the same shape.
- **devkit-compozy**: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: `docs/openspec-flow.md` states the shape in its Attribution paragraph; tests in
  `change-loop-remote-state-locate.test.mjs`.
