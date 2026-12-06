<!-- devkit-stage retro result=passed attempt=1 commit=5cd90fd80310e7dffa28f77b5cfc852bac15586e -->
## Retro: board-survives-unreadable-line

1. Went wrong: the plan's first wording of AC-5 promised that the run decision was unchanged, while the shared collection also feeds `next` and the stop lock, which now exit 0 instead of 3; the code-quality reviewer caught it in round 1 and the plan was reworded. A base merge (train 64) then staled every verdict and the evidence, so the post-merge runs and a stale-only re-review were paid for. The implementer ran one test while the whole-suite lock existed, and the evidence step again waited on the lock.
2. Better next time: before approval, list every consumer of a function the change alters (here `collectRoadmap`: `status`, `next`, the stop lock, the tick) and word each AC by what each consumer now does; merge the base before the evidence run, not after the first review.
3. Remember: the real run proves one error path only (`FlowUsageError`); `LoopUsageError` and the rethrow guard stay proven by tests alone, and the tick still skips nothing for an unreadable line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A tick cannot skip an open own line it cannot read: the tick does not go through the collection this change hardened | follow-up | roadmap-line | project |
| 2 | `roadmap-loop-fixtures.mjs` is imported by `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs`, which its test-map entry does not list | test-map | roadmap-line | project |
| 3 | `line.unreadable` nearly duplicates `blocked-why.unreadable` | nit | roadmap-line | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (follow-up)
Add a roadmap line so a tick does not claim or run an open own line whose next action this checkout cannot read.
- before: the file ends with the Round 49 section
+ after: a `## Round 52: follow-ups of board-survives-unreadable-line` section with the line `- [ ] tick-skips-unreadable-line (after: board-survives-unreadable-line) — found by board-survives-unreadable-line's plan and retro (2026-12-06): a tick does not go through collectRoadmap, so it may still claim an open own line whose next action this checkout cannot read, while the board and the decision now show that line blocked; make the tick leave such a line unclaimed and print why.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (test-map)
Add a roadmap line for the fixtures' test-map entry.
- before: the Round 52 section holds one line
+ after: the Round 52 section also holds `- [ ] fixtures-test-map-importers (after: board-survives-unreadable-line) — review nit of board-survives-unreadable-line (2026-12-06): the test-map entry of plugins/openspec/hooks/roadmap-loop-fixtures.mjs lists neither roadmap-board.test.mjs nor roadmap-loop-conductor.test.mjs, so a change to the fixtures does not select them; add both importers to the entry.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (nit)
Add a roadmap line for the near-duplicate message keys.
- before: the Round 52 section holds two lines
+ after: the Round 52 section also holds `- [ ] merge-unreadable-messages (after: board-survives-unreadable-line) — review nit of board-survives-unreadable-line (2026-12-06): the message key line.unreadable nearly duplicates blocked-why.unreadable in plugins/openspec/hooks/change-loop.mjs; decide whether one text can serve both and keep a test for each place it is shown.`
- Answer: approved
- Applied: yes
