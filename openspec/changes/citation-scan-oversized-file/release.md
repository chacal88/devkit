# Release note

packs:
- devkit-openspec: patch

## The delivery blocks on a changed file it cannot read and reads both lines of a wrapped citation

- **devkit-openspec**: the ADR citation scan of the delivery checker, the `assign-release` step and the train's
  join no longer skips a changed file that `git show` cannot read. A head file over the 64 MiB read buffer, text
  or binary, is an error of the release state (`cannot read the ADR citations: git show cannot read <path> at the
  head`), so the checker blocks and the step and the join refuse. A deleted path, the old name of a rename, a
  gitlink and a binary file under the buffer are still skipped. The scan now reads each added line with its
  neighbouring lines, so a citation of another change's ADR that wraps after the word `ADR` counts when the
  branch adds either of its two lines. A citation the base holds whole still does not count, and two added
  lines of different hunks are never read as one citation, whatever `diff.interHunkContext` says. The content
  rule of a merge of the base (`contentTouched`) reads its diffs with `--no-ext-diff --no-textconv`, colour off
  and no inter-hunk context, so a user's diff setting can no longer make a merge that changed the branch's lines
  read as not touched.
- Repository: `docs/conventions.md` states two rules: a hook that reads `git diff` output as data passes those
  flags and treats a failing `git` as an error, and a plan of a blocking check lists no way to pass it unread as
  an accepted limit. `docs/openspec-flow.md` says where a change's own citations are read. There are 16 new
  tests, and the test of the old wrapped-citation limit is replaced, in `release-note.test.mjs`, `release-merge.test.mjs`,
  `deliver-check-own-files.test.mjs`, `deliver-check-merge-mode.test.mjs` and `git-fake.test.mjs`, and a T10
  assertion that could not fail is dropped.
