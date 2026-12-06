## Retro: own-files-deleted-path

1. Went wrong: the owner's approval was first relayed by the coordinator's session, which the loop does not accept as the owner's typed words in the conducted session; the change waited until the owner typed it. The isolated worktree refused compound git/shell commands twice, so proof commands were re-run one by one. Merging `origin/main` once produced a conflict in `CONTRIBUTING.md` (main renamed a key in the same sentence the change extends).
2. Better next time: ask the owner to type the approval in the conducted session as soon as the plan is ready, and split proof commands into plain ones from the start. Merge the base once, before the evidence run, as done here.
3. Remember: a deleted own path now selects the tests the base map or the base test files name for it, and the whole suite only when both find nothing.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The change delivered the roadmap line `own-files-deleted-path`; the roadmap still shows it open. | process-friction | doc-update | project |
| 2 | The line `own-files-scan-tests` was delivered earlier by ADR 0037 and its session was archived without a change; the roadmap still shows it open. | doc-gap | doc-update | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (doc-update)
Tick the delivered roadmap line `own-files-deleted-path`.
- before: `- [ ] own-files-deleted-path (after: helper-conductor) — found by`
+ after: `- [x] own-files-deleted-path (after: helper-conductor) — found by`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/suite.md` (doc-update)
Tick the roadmap line `own-files-scan-tests`, already delivered by ADR 0037 (its session was archived without a change).
- before: `- [ ] own-files-scan-tests (after: state-listing-speed) — train 24 took`
+ after: `- [x] own-files-scan-tests (after: state-listing-speed) — train 24 took`
- Answer: approved
- Applied: yes
