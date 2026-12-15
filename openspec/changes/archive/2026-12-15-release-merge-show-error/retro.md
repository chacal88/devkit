<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: release-merge-show-error

1. Went wrong: nothing blocked the change. The plan counted 7 files for the phase gate and 69 for the evidence gate, and the runs selected 8 and 70: the change's own `openspec/` files select `specs-strict.test.mjs` too. The evidence names the difference, so no row misled.
2. Better next time: when a plan states a gate's `selected` count, add the scanner that the change's own `openspec/` files select, or say the count is the product files' selection only.
3. Remember: the same status-0-with-error defect class was fixed in the checker's reader and now in `show`; the other `spawnGit` reads of `release-merge.mjs` (`merge-file`, `status`) were left out of scope on purpose.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A gate's selected count in a plan omits the file the change's own `openspec/` files select | process-friction | memory-only | project |

## Proposed updates

None.
