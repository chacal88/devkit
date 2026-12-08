# Release note

packs: []

## The nested run root line has main()-level tests for each branch

- Repository: `plugins/openspec/hooks/test-suite.test.mjs` pins the nested run root numbers by
  literals (36, 71, 12) instead of restating the formula, asserts the whole `nested run root:` line end
  to end, and adds two `main()`-level tests: an `--own-files` run over 101 suite files that prints the
  line once with the 101-file maximum, and silent when the own file selects no nesting file; and a run
  whose `TMPDIR` is too long, with the run root under the short folder and no line. Each test is red
  under a named edit of `scripts/test-suite.mjs`, which does not change. No pack changes.
