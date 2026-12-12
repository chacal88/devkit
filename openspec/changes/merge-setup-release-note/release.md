# Release note

packs:
- devkit-openspec: patch

## a change with a release note assigns its release when only the base holds the reviews workflow

- **devkit-openspec**: in `merge` mode with no delivery train, when the reviews workflow
  (`.github/workflows/devkit-reviews.yml`) is the only fact the merge setup misses at the branch's head
  and the local `origin/<default branch>` holds it, a change with a release note now gets
  `assign-release` (with `number`, `base`, `branch` and the `release-merge.mjs --assign` command, as for
  a branch behind its base) in place of `stop-merge-setup`, before any work: the release step merges the
  base, which brings the workflow, instead of the owner merging it by hand. The step is given only when
  the pull request is open at the local head, nothing is uncommitted (in the change folder or outside
  `openspec/`), there is no conflict with the base and no release row blocks the release (a release that
  cannot be computed, a release line edited by hand, an ADR cited before it landed); in every other such
  case the stop stays, with its reason `the branch must merge origin/<base>, which holds
  .github/workflows/devkit-reviews.yml`. A change with no release note still gets `update-branch`, and the
  archive phase is unchanged. `deliver-check.mjs` imports no new file.
- Repository: `docs/openspec-flow.md` states the new case (the preflight table, the merge-mode steps, row
  N5 and the `assign-release` step row); tests in `deliver-check-merge-mode.test.mjs`.
