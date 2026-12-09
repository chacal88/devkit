<!-- devkit-stage retro result=passed attempt=1 commit=83efbc0df026909355d40f5f96b6abc6026e0cd5 -->
## Retro: train-head-chmod-tests-root-guard

1. Went wrong: the roadmap line named "H11 and the locked-folder step test" as two tests; a search of
   `train-head.test.mjs` found one (H11 is the locked-folder step test), so the requirements had to say so
   for the readiness reviewer. The plan first carried a `--direct` gate row and one joined gate row; the
   coordinator asked for one selective gate per product state and one evidence row per gate part, which cost
   two plan edits and two digests. Another roadmap line of the same session
   (`train-head-orphan-registration`) had been archived the day before with its checkbox left open, so
   `open` refused it as `name-taken`.
2. Better next time: search the test file for the named tests before the grill, and put the finding in the
   requirements at once; write a one-phase plan with a single selective gate and one literal command per
   gate row from the start; check `openspec/changes/archive/` before opening a change for a roadmap line.
3. Remember: a one-phase change has one selective gate (`--own-files`), and each gate part is its own
   evidence row with the literal command.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap line naming two tests may name one; search before the grill | process-friction | memory-only | project |
| 2 | One-phase plan: one selective gate, one row per gate part | project-rule | memory-only | project |
| 3 | A roadmap line archived earlier can stay unticked; `open` then fails with `name-taken` | process-friction | followup | project |

## Proposed updates

None.
