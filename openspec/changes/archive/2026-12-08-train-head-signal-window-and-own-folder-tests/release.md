# Release note

packs:
- devkit-openspec: patch

## a signal during the head's rev-parse never starts the train head command

- **devkit-openspec**: the simulated train head step (`train-head.mjs`) checks for a signal once more after the
  synchronous `rev-parse HEAD` and record numbering of the joined head, so a signal that arrives there ends the run
  `interrupted` (exit 128 plus the signal) before the declared command starts, as one during the join already did.
- Repository: an H case of `train-head.test.mjs` pins that window through a `git` wrapper that signals the step, and
  four cases of `train-head-gate.test.mjs` pin that another change's `evidence.md` counts as an `openspec/` path for the
  `openspec-only` set-aside of a failing train head row, and that a row whose recorded base or branch commit does not
  resolve is read as written.
