# Release note

packs:
- devkit-openspec: patch

## a train record too long for a pull request body opens its pull request with a cut body

- **devkit-openspec**: `/devkit train`'s `open-train-pr` step no longer hands GitHub a body over its
  65,536-character limit. A train record of at most 65,000 characters is still the pull request's body
  whole, with the same command as before. A longer one (a red train with several leavers, each listing
  many TAP files not kept and reports not read) gets, as its body only, the record's start cut before a
  `## ` section outside every fenced block and a note saying how many characters were left out and that
  the whole record is `openspec/trains/<n>.md` on the branch `train/<n>`. That body is written to
  `devkit-train-body.md` in the train worktree's git directory, so the worktree stays clean and the file
  goes when the worktree is removed; the record itself is not cut.
