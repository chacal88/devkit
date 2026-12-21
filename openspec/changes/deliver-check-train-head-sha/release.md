# Release note

packs:
- devkit-openspec: patch

## A stale simulated train head row no longer passes, and the train sees archive pull requests from archive-<id>

- **devkit-openspec**: the delivery checker sets aside a passing `train head` row of `evidence.md`
  when the branch sha that its `(base <sha>, branch <sha>)` tail records is stale by the rule that
  judges the evidence's own `Commit:` line: a later commit outside `openspec/`, a merge of the base
  that changed the change's own lines, or a sha that does not resolve or is not an ancestor of the
  head. This applies only when every passing row records its commits and none is current. Item 1
  then says `(the passing row is stale: <reason>)`, and `verify` runs the simulated train head
  again. A passing row that records no commits is read as before, and failing rows keep their
  rules.
- **devkit-openspec**: the train's boarded set takes an archive pull request from `archive-<id>`
  as it does from `chore/archive-<id>`, through one reader of the archive head's id in
  `deliver-check.mjs` (`archiveIdOfHead`). On an `archive-<id>` checkout the archive rows read that
  head's pull request. A change whose id starts with `archive-` still boards from its own branch as
  a change. The archive step still creates `chore/archive-<id>`.
- Repository: `docs/openspec-flow.md` states both rules.
