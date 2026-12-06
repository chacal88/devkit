# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch
- devkit-compozy: patch

## the implementer commits the base merge of a train hand-off and ends with a stated line

- **devkit-openspec**: the loop's `fix-train-head` and `rejoin-train` briefs and their `ship-change`
  rows ask `devkit-core:tdd-implementer` to commit the merge of the base it makes, once its conflicts
  are resolved, and only it: no other commit, no push, every other fix left uncommitted for the
  loop's `commit` step. A merge it cannot commit ends in
  `Outcome: failure — the merge is not committed: <why>`, never routed around, and the last line is
  `Outcome: success` or `Outcome: success — <one sentence>`, or `Outcome: failure — <reason>`. A
  test shows the loop reads a `failure` line followed by a sentence as a failure and a `success`
  line followed by one as none.
- **devkit-core**: `tdd-implementer` states the form of its `Outcome:` line and that a hand-off
  merging the base (`resolve-base-conflict`, `rejoin-train`, `fix-train-head`) is the one call in
  which it commits: that merge only, never a push.
- **devkit-compozy**: the kit's `tdd-implementer` agent is regenerated from the core one.
