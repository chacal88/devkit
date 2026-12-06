# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the commit agent places trailer-form footers before the block and names a refused call's PR

- **devkit-core**: the `commit-and-pr` agent puts a body footer of trailer form, such as `Refs: #<n>`
  or `Closes: #<n>`, in the paragraph before the attribution block, never in it, so git reads only the
  attribution lines as trailers. Its message example shows such a footer. The reply's `PR:` line gains
  the value `none (refused)` for an ordinary or archive call refused before a pull request is opened.
  A commit-only call keeps `none (commit only)`. The agent writes no URL that `gh` did not print and
  no other `none` value. The `commit-message-guidelines` skill names `Refs:` and `Closes:` among the
  footers that go before the block.
- **devkit-compozy**: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: tests in `change-loop-remote-state-locate.test.mjs` pin the new text and three clauses of
  the trailer checks that had no test.
