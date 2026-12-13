<!-- devkit-stage retro result=passed attempt=1 commit=df1401d2da8b4db5b3e85132a8905f93b8f5d413 -->
## Retro: board-run-index-nits

1. Went wrong: nothing blocked and the review passed in round 1. The plan's read-count probe, a scratch script, ran without first checking the whole-suite lock.
2. Better next time: a planner's brief names the lock check for any probe it runs, not only for suite files.
3. Remember: a test of a lazy read needs the case where nothing asks for it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Three review nits stay open: the lazy index has no test, a missing run file is re-read per id, and a header comment keeps an untrue clause | process-friction | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (followup)
Add one roadmap line for the three review nits, in this change's follow-up round.
- before: the file ends with the last round on main
+ after: a new round `follow-ups of board-run-index-nits` with the line `- [ ] board-run-index-review-nits (after: board-run-index-nits) — review nits of board-run-index-nits (2026-12-12), none blocking: no test pins that `collectRoadmap` builds its run index only when a state fact is asked, so assert the run-file read counts of a call with neither `stages` nor `outside` in plugins/openspec/hooks/roadmap-named-readers.test.mjs; a named roadmap's run file not written yet is still read, and fails, once per id in `stateFactsOf`, so treat a file the index lacks as an empty run, with a test; the header comment of `readRoadmap` in guard.mjs says it is read for the session report only, already untrue before the change (`hasRoadmapFile` and `compozyLines` call it), so drop that clause.`
- Answer: approved
- Applied: yes
