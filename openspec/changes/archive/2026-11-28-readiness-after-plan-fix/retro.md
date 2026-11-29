<!-- devkit-stage retro result=passed attempt=1 commit=a968d26d300caf15deb1c08bce9a7bdeca3fc44c -->
## Retro: readiness-after-plan-fix

1. Went wrong: the plan's real run (task 2.1) set the scratch project to ship mode `plan`, where `next` ends at the implementation with the delivery by hand before it reads the approval, so the first run could not show the approval asked again; the run was repeated with ship mode `pr` and task 2.1 was edited to say so. `open` made its own worktree while the session could write only in its own, so the session removed the new worktree and checked the branch out in its own.
2. Better next time: a real run of `next` that must reach a step after the implementation (an approval asked again, a delivery step) sets the scratch project's ship mode to `pr`.
3. Remember: `planDigest` leaves `release.md` out, so after the start a failed readiness fixed only in the release note still hands the planner (recorded in the proposal's non-goals).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A real run of `next` past the implementation needs ship mode `pr` in the scratch project | memory-only | user memory line | this repository |
| 2 | A failed readiness fixed only in `release.md` stays with the planner after the start | process-friction | roadmap follow-up line | devkit-openspec |

## Proposed updates

### user memory (memory-only)
A scratch project for a real run of change-loop `next` that must reach the approval or a delivery step uses `ship: devkit: pr`; under `plan` the loop ends at the implementation by hand.
- Answer: approved
- Applied: yes

### `openspec/roadmap.md` (process-friction)
Add a follow-up line to Round 30 for the release-note-only fix of a failed readiness after the start.
- before: - [x] readiness-after-plan-fix ...
+ after: - [ ] readiness-after-note-fix (after: readiness-after-plan-fix) — after the start, a failed readiness whose only fix is `release.md` hands the readiness again
- Answer: rejected: not a cost seen in this change; the gap is recorded in the proposal's non-goals and the coordinator adds a roadmap line when a change hits it
