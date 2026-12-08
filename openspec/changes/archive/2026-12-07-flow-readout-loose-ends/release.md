# Release note

packs: []

## The readout's file-list request is pinned behind the not-pushed row

- Repository: a new case of `plugins/openspec/hooks/flow-check.test.mjs` pins that a conducted change of a
  train project whose head is not pushed reads `not-pushed` and asks GitHub for no pull request file list,
  and that the same change, once pushed, reaches the train rows and asks for it. The invariant comment of
  the `flow-check openspec-only predicate` tests no longer cites the ids of an archived plan. No hook's
  behaviour changes. No pack changes.
