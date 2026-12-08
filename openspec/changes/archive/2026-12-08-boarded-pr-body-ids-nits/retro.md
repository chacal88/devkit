<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: boarded-pr-body-ids-nits

1. Went wrong: the plan was approved on the condition that one line (the Node floor) be added to `proposal.md`; the edit came after the approval was recorded, so the loop saw a plan changed after approval and asked for the approval again, one extra round trip.
2. Better next time: when an approval carries a condition that edits a plan file, make the edit first and record the approval after it.
3. Remember: an archive pull request never reaches `edit-pr-body` (its folder sits under `archive/`, so `collectState` takes the post-merge branch and item 8 is met without reading the body), so `boardedSet` boards it with no `skipped` entry, which T2 pins; a guard on a field no real producer omits can only be tested through a scoped `module.registerHooks` wrapper (Node 22.15 or later), which T1 asserts up front.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | An approval conditioned on a plan-file edit: edit first, record the approval after | process-friction | a memory rule | session |
| 2 | An archive pull request never reaches `edit-pr-body`; T2 pins it | lesson | none: the plan, the tests and the flow document already record it | project |
| 3 | A guard on a field no producer omits is tested through `registerHooks` with the Node floor asserted | lesson | none: the test comment says it | project |

## Proposed updates

### Memory rule (approval after the condition's edit)
When an approval carries a condition that edits a plan file, the edit is made before the approval is recorded.
- Answer: approved
- Applied: yes
