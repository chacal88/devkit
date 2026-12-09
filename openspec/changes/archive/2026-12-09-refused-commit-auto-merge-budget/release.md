# Release note

packs:
- devkit-openspec: patch

## the auto-merge step of a held refused commit runs at the token budget's cap too

- **devkit-openspec**: with a token budget set and the spend at or above its cap, `/devkit change` no
  longer turns the session step `disable-auto-merge` that a held refused commit asks for (`why`
  `refused-commit`) into the budget's waiting end: the session still turns off the pull request's
  auto-merge, so GitHub merges nothing while the run waits, and the next call ends the run blocked on
  that commit as before. Every other hand-off and session step, a `disable-auto-merge` with no `why` or
  another `why` included, still stops at the cap; below the cap nothing changes. The flow page's token
  budget paragraph names the exception.
- Repository: tests in `change-loop-next.test.mjs` and `refused-commit.test.mjs`.
