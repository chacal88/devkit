# Release note

packs:
- devkit-openspec: patch

## a change with a release note assigns its release when only the base holds the reviews workflow

- **devkit-openspec**: in `merge` mode with no delivery train, when the reviews workflow
  (`.github/workflows/devkit-reviews.yml`) is the only fact the merge setup misses at the branch's head
  and the local `origin/<default branch>` holds it, a change with a release note no longer stops at
  `stop-merge-setup`: it goes on to its work, its commits and its push, and then gets `assign-release`
  (with `number`, `base`, `branch` and the `release-merge.mjs --assign` command, as for a branch behind its
  base) at the place of the update of a branch behind its base, before any wait for checks and before the
  merge: the release step merges the base, which brings the workflow, instead of the owner merging it by
  hand. The stop stays, with its reason `the branch must merge origin/<base>, which holds
  .github/workflows/devkit-reviews.yml`, when the pull request is not open, there is a conflict with the
  base, or a release row blocks the release (a release that cannot be computed, a release line edited by
  hand, an ADR cited before it landed). A change with no release note still gets `update-branch`, and the
  archive phase is unchanged. `deliver-check.mjs` imports no new file.
- Repository: `docs/openspec-flow.md` states the new case (the preflight table, the merge-mode steps, row
  N5 and the `assign-release` step row); tests in `deliver-check-merge-mode.test.mjs`.
