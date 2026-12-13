# Release note

packs:
- devkit-openspec: patch

## The shell hook refuses a change's merge until its release is assigned

- **devkit-openspec**: in a project that names `devkit.release_tag`, the `bash` hook of `guard.mjs` now
  refuses `gh pr merge`, with or without `--auto`, on the pull request of a change that holds
  `release.md` at the pull request's head, while that release is unassigned, stale against
  `origin/<base>`, edited by hand or cannot be computed. The reason names the change, the state and
  `release-merge.mjs --assign --base <base>`. The release is read at the head GitHub reports
  (`gh pr view`), from any checkout of the project, and nothing is fetched. A pull request view that
  fails, a head that is not fetched, a `release.md` that cannot be parsed and a missing `origin/<base>`
  each refuse the merge with their own reason. `gh pr merge --disable-auto`, a train's pull request
  (`train/<n>`), an archive pull request, a pull request to the two-PR model's test branch, a change with
  no `release.md`, a change whose `release.md` is already on the base, a pull request of a repository that
  no remote names, a project that did not opt in and a project with no `devkit.release_tag` pass as before.
  In a project with a delivery train the reason names boarding first. Once the release is assigned
  and current, the guard's other rules decide as before. Known limit: a merge through `gh api` or the
  GitHub web UI is not judged.
- Repository: `docs/openspec-flow.md` names the rule in "The gates"; the new
  `plugins/openspec/hooks/guard-pr-merge.test.mjs` pins it, with its entries in `scripts/test-map.json` and in
  two lists of `test-suite.test.mjs`.
