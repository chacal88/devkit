# Release note

packs:
- devkit-openspec: patch

## a branch opened before the reviews workflow reached the base is updated instead of stopped

- **devkit-openspec**: in `merge` mode, when the reviews workflow
  (`.github/workflows/devkit-reviews.yml`) is the only fact the merge setup misses at the branch's
  head and the local `origin/<default branch>` holds it, `deliver-check` answers `update-branch` for the
  open pull request, in the change phase and in the archive phase, instead of `stop-merge-setup`: a
  `/devkit setup` committed on the default branch while a change or an archive was open no longer holds
  it until its branch merges the base by hand. The update is given only when the pull request is at the
  local head, with nothing uncommitted and no conflict, in a project with no delivery train, and (for a
  change) with no release note; in every other such case the stop stays and its reason adds `the branch
  must merge origin/<base>, which holds .github/workflows/devkit-reviews.yml`. `mergeSetup` reads the
  base with a local `git cat-file -e`, never a fetch, and reports it as a new field `atBase: true`; `ok`
  and `missing` are unchanged, and so is the JSON `merge.setup` object. The other three facts
  (auto-merge, the merge method, the required check) still stop. `deliver-check.mjs` and
  `merge-setup.mjs` import no new file, so consumer CI still downloads only `guard.mjs`,
  `deliver-check.mjs` and `merge-setup.mjs`.
- Repository: `docs/openspec-flow.md` states the new row (P2a) and the stop's reason; tests in
  `merge-setup.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-archive-phase.test.mjs`
  and `delivery-train-archives.test.mjs`.
