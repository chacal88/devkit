# Release note

packs:
- devkit-openspec: patch

## the loop holds the commit while a merge is in progress

- **devkit-openspec**: while the checkout it judges holds a merge begun and not committed (`MERGE_HEAD`
  resolves there, as after a host refused the commit of a base merge), `deliver-check` answers `blocked`
  with `why` `merge-in-progress` in place of each of its three `commit` steps, naming the merged commit,
  up to three unmerged paths (or `no unmerged path`) and the reason the commit step would have given; it
  never commits, aborts or resolves the merge. `/devkit change` ends the run blocked with that reason in
  English and Portuguese, and `ship-change` stops on it. With no merge in progress every step is as
  before, and `deliver-check.mjs` imports no new file.
- Repository: tests in `deliver-check-items.test.mjs` and `change-loop-next.test.mjs`.
