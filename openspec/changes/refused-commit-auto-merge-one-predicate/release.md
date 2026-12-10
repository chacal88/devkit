# Release note

packs:
- devkit-openspec: patch

## the refused-commit auto-merge rule has one home in the change loop

- **devkit-openspec**: no behaviour changes. The rule "the row is the session step `disable-auto-merge`
  with `why` `refused-commit`" is now one exported function of `change-loop.mjs`, `isRefusedCommitOff`,
  which both of its readers call: the build part, where the step goes ahead of a test stage, and the token
  budget's hold, which lets the step pass the cap. Before, each held its own copy of the rule.
- Repository: tests in `change-loop-next.test.mjs` pin the function's answers and both of its callers to it.
