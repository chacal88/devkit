## Retro: delivery-train-test-split

1. Went wrong: the plan cut the two files at section headings, but the parts shared helpers, so the first implementer
   stopped before editing and the plan was revised to move the helpers into `delivery-train-fixtures.mjs` (which then
   asked for the two whole-suite runs). The first "alone" timings were taken at load 7 to 9 and read up to 110.7 s, so
   they were taken again at load under 3. PR 354 was opened with a body that cited no `AC-<n>`, train 73 did not board
   it, and the loop's `edit-pr-body` step had to be run after the fact.
2. Better next time: before a plan cuts a test file, list the helpers each cut uses and say where the shared ones go.
   Record the load next to every "alone" time and take it below 3. The PR body of a change cites each `AC-<n>` and the
   `evidence.md` path when the PR is opened, not after the train passes.
3. Remember: a split's plan names where the shared helpers go before the cut, and the PR body cites every AC at opening.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A split plan that does not place the helpers its parts share stops the implementer | process-friction | doc-update | project |
| 2 | A PR opened without `AC-<n>` lines is not boarded by the train | process-friction | memory-only | project |
| 3 | Non-blocking review nits: the stale header of `delivery-train-fixtures.mjs`, assertions inside `openTrain` | doc-gap | followup | project |

## Proposed updates

### `CONTRIBUTING.md` (process-friction)
A sentence for splitting a slow test file: the plan places the shared helpers before the cut.
- before: no sentence about the helpers the parts of a split share
+ after: A plan that splits a test file at section headings lists the helpers each part uses and names where every shared one goes (a fixtures module the parts import), in the same plan, before the cut.
- Answer: approved
  (delegated to the coordinator session by openspec/standing-answers.md)
- Applied: yes
