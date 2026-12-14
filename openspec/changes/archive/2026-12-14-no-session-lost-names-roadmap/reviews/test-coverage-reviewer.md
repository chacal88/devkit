Verdict: approved
Commit: 5a17841281648ec1500523519a982eccdceeabf0

## Coverage analysis — origin/main...HEAD (no-session-lost-names-roadmap)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:978 — [2] joined condition `current.stopping && !isItem`: no test gives an item's session a stopping `current` (itemRun() carries no stop marker; AC-6 at roadmap-loop-sessions.test.mjs:1840 sets only the run file's `stopping`), so dropping `&& !isItem` would let such a session stop with allow('stopping') instead of refuse with no test red; the condition is verbatim origin/main's (the diff adds only the argument) and no producer was found that puts `stop` in an item session's run line (`runLineOf` writes places only), so this is backlog, not a gap of this change - write in: roadmap-loop-sessions.test.mjs, roadmapStopDecision with run { command: 'roadmap item', stopping: true }
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:654 — [2] joined row rule: N9 reads a leftover `task` beside the items only with `stopping: true`; no test reads a non-stopping items run with a task and a live session as `running.item-session`, so a task-dependent row reintroduced for that side alone would stay green (the condition reads no task today) - write in: roadmap-loop-sessions.test.mjs, one more patchFile variant in `lost-names AC-5 board` with { stopping: false, task: TASK }
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:2607 — the seams are pinned through the real commands with literal texts: N9 catches reading `stopping` from the wrong roadmap's run file in both directions, N1 and N3 catch a lost line that drops the roadmap or the round, and N11 goes red both without the recheck under the lock and without the seam being passed on

In-scope surfaces: plugins/openspec hooks (roadmap-loop.mjs, run-file.mjs, change-loop.mjs, guard.mjs comment), the devkit skill, docs/openspec-flow.md, scripts/test-map.json.

Blocking gaps (8-10 without a plan): 0. Important gaps: 0.

No test suite or test file was run, as the caller asked; results come from evidence.md and proof/. Mutation runs by this reviewer: 0 (the four in proof/mutations.txt are the change's own).

### Seams checked
- `runCmd` records and removes `items[id].round` -> N4, N7
- `readSessions` keeps a valid round, drops any other -> N5, and N3 through the real commands
- the item record's other writers (`started`, `item-turn`, `stop`, `lost`) keep the round -> N3, N7
- `lostCmd` hands the roadmap's name and the round to the message -> N1, N2, N3 (literal texts, en and pt-BR)
- `stateRow` no-session command with round, own row and named roadmap's row -> N6, N8
- `stateRow` stopping row read from the row's own run file -> N9, both directions; task beside a stopping run -> N9
- `releaseTrainClaimOnStop` recheck and `roadmapStopDecision` passing `afterClaimRead` -> N11
- joined condition `!isItem`, item side -> no assertion (F1, inherited)
- `stateFactsOf` with an index lacking a named run file -> N16
- the typed run prunes `titles`, a stop prunes none -> N17
- SKILL.md sentence -> N18 and `session-titles T25` (prose pins; nothing executable reads it)
- `declaredTitle` null on no project and on an unreadable change -> N19. evidence.md notes that mutation 2.7a stopped at the first variant; by reading, `schema: nope` makes flow-check.mjs:307 throw, so the second variant reaches the `catch`
- run file locked at the title record -> N20
- claim mark and hold time -> N21, N22, N23
- AC-9 long machine name: no title built from the real machine name in the merged test files is left outside `fitTitle` (searched by pattern), so the merge of b3470f61 added no unclipped title after the long-name proof

### Well covered
- The reported bug (bare `/devkit roadmap` for a named roadmap's item) is reproduced with literal expected lines and was red at the plan base (proof/red-phase-1.txt).
- Wake-up repeats at the 30-minute bound, a future-dated record, and a stopping call followed by the next call -> N12, N13, N14.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
