# Release note

packs:
- devkit-openspec: patch

## the delivery checker reads the refused commits once per run

- **devkit-openspec**: no behaviour changes. After its merge, a `two-prs` change used to read git for the
  commits the `commit-and-pr` agent refused twice in one run of `deliver-check`: once on its HEAD and its
  support branch, then again on HEAD alone. The second read is now a filter of the first: the checker keeps
  the refused commits HEAD reaches, with the same answer, and reads the markers, the remote-tracking refs
  and the unpushed range once.
- Repository: tests in `refused-commit.test.mjs` count that read per run and pin the narrowed result to
  the old one.
