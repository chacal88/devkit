# Retro: scratch-owned-pin

1. Went wrong: the helper was first named `train-head-scratch.mjs`, so the git-seam scan (`git-seam-tests C-1`, `M-1`) read it as a production script that imports fixtures modules and the first `--own-files` gate failed; the rename to `train-head-scratch-fixtures.mjs` was left uncommitted while the gate ran again, so no map entry covered the old name and the gate selected the whole suite (87 files, 3360 s) instead of five files.
2. Better next time: name a test-only module under `plugins/openspec/hooks/` `*-fixtures.mjs` from the plan, and commit a rename before any `--own-files` run, because that gate reads the committed diff.
3. Remember: `--own-files` judges the committed branch diff, so commit first.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | a test-only helper under `hooks/` must be named `*-fixtures.mjs` (git-seam C-1, M-1 failed on the plain name) | doc-gap | memory-only | project |
| 2 | `--own-files` with an uncommitted rename selected the whole suite | process-friction | memory-only | project |

## Proposed updates

None.
