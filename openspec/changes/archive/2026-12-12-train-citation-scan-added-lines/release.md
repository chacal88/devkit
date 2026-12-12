# Release note

packs:
- devkit-openspec: patch

## The delivery reads a change's ADR citations on the lines its branch adds

- **devkit-openspec**: the delivery checker, the `assign-release` step and the train's join read the ADR
  citations of a change on the lines its branch adds to the files that hold citations, and in the note's
  changelog title and body as before. A branch that edits a file already holding an illustrative citation on
  the base, such as the examples in a canonical spec, is no longer refused for a citation it never wrote; a
  citation on a line the branch adds is still refused while its ADR has not landed. The added lines come from a
  `git diff -U0` of the merge base and the head that passes `--no-ext-diff`, `--no-textconv`, `--text` and
  `--literal-pathspecs` with colour off, so an external diff tool (`diff.external`, `GIT_EXTERNAL_DIFF`), a
  textconv driver, a colour setting, a `-diff` attribute or a file name that starts with `:` no longer hides an
  added citation; a file whose head text holds a NUL byte is skipped, as before. A `git diff` of the scan that
  fails is an error of the release state, so the checker blocks and the step and the join refuse, instead of
  reading no citation. The check of a citation still standing, the rewrite and the numbers given back still
  read whole files.
- Repository: 22 tests in `deliver-check-own-files.test.mjs`, `delivery-train-boarding.test.mjs`,
  `release-merge.test.mjs`, `release-note.test.mjs` and `git-fake.test.mjs`; the fake git
  (`scripts/git-fake.mjs`) answers `git diff` with `--no-ext-diff`, `--no-textconv` and `--text` and the
  global `--literal-pathspecs`; `docs/openspec-flow.md` says where citations are read.
