# Release note

packs:
- devkit-openspec: patch

## The delivery reads a change's ADR citations on the lines its branch adds

- **devkit-openspec**: the delivery checker, the `assign-release` step and the train's join read the ADR
  citations of a change on the lines its branch adds to the files that hold citations (a `git diff -U0` of the
  merge base and the head), and in the note's changelog title and body as before. A branch that edits a file
  already holding an illustrative citation on the base, such as the examples in a canonical spec, is no longer
  refused for a citation it never wrote; a citation on a line the branch adds is still refused while its ADR has
  not landed. The check of a citation still standing, the rewrite and the numbers given back still read whole
  files.
- Repository: ten tests in `deliver-check-own-files.test.mjs`, `delivery-train-boarding.test.mjs`,
  `release-merge.test.mjs` and `release-note.test.mjs`; `docs/openspec-flow.md` says where citations are read.
