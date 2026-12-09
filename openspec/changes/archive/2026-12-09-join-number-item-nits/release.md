# Release note

packs:
- devkit-openspec: patch

## the train's own-commit rule refuses a train-numbered item over a record with no number

- **devkit-openspec**: the train's own-commit rule (`deliver-check.mjs`) no longer reads a train record whose
  file name holds no digits as train 0: over such a record, a join's `- Number:` item that names a train is
  refused, where `Number(null)` accepted an item ending ` (train 0)`. An item with no train suffix is accepted
  as before, and a train's pull request check, whose record is always `openspec/trains/<n>.md`, judges as
  before.
- Repository: a named test pins the join's give-back guard (a numbered record whose join item names another
  change is left as it is) in `release-merge.test.mjs`, and one pins the null case in
  `delivery-train-after-citations.test.mjs`.
