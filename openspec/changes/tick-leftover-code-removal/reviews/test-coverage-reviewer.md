Verdict: rejected
Commit: f4cde704c93ac58c6acb04c601dae08896532331

## Coverage analysis — tick-leftover-code-removal (f87627a4..f4cde704)

### Findings
- [important] plugins/openspec/hooks/guard.mjs:2440 — [6] `wholeEnd` dropped `isNullOrText(e.task)` but every end fixture given to `conductedOf` still carries `task: null`, so restoring that condition leaves the suite green while the new `endRun` shape `{why, at}` would read as still conducted (deliver-check.mjs:3852 would keep openspec-only pull requests off the train after a finished run); write in plugins/openspec/hooks/guard.test.mjs, two `agreeOnRunFiles` cases expecting false: `ended: {why:'done', at}` and an old end with a string `task`.
- [nit] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:2246 — [3] T5's task-alone `run stop` asserts nothing on the written `stopping` or `ended`, so a change in how a stop leaves a run file that was never conducted goes unnoticed.
- [nit] plugins/openspec/hooks/run-file.mjs:159 — [3] No test reads a run file holding an old `elsewhere` hold and expects it dropped: put `elsewhere` back in `HOLD_KINDS` and nothing goes red, while that item would have no kind that makes it ready; write it in the 'conductor AC-4 run file' readRun case of roadmap-loop-conductor.test.mjs.
- [nit] openspec/changes/tick-leftover-code-removal/proof/modified-requirements.md — [2] The row for the run known from the typed command cites T1 (`run tick`), which drives roadmap-loop and not the guard's `roadmapRunOf`; the old typed `roadmap tick` assertion on the guard left with no replacement.
- [nit] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:2266 — [2] T8 scans skills, agents, the pack README, openspec-flow.md and roles.md but not docs/coordination-design.md or docs/catalog.md, which this change also edited, so a tick instruction returning there goes unnoticed.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:2200 — The removals are pinned by behaviour: no `tick` verb and `tick` answered as an unknown roadmap (T1), `helper-next --machines` refused with the run file unchanged (T3, T4), and `tick` accepted as a roadmap name (roadmap-named.test.mjs).
- [praise] plugins/openspec/hooks/guard.test.mjs:3092 — A run file that records only a task is held to 'not conducted' in both copies of the predicate (guard T6 with `agreeOnRunFiles`), and on the board it prints the same text as a run file without it.
- [praise] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs — The surviving wires have assertions of their own: typed `run`/`run stop` clear the leftover task and name it once, including with a live claim and per roadmap, and an `item-turn` claim drops the refusal lines.

In-scope surfaces: plugins/openspec (hooks, skills, agents, README), plugins/core (skills, agents), plugins/compozy kit template and .compozy, docs, scripts/test-map.json

Blocking gaps (8-10 without a plan): 0

Method: diffs and tests read; no test, suite or mutation was run (mutation runs: 0).

Seams checked:
- hooks.json without the prompt hook -> caught by tick-leftover-code-removal T2
- `tick` verb and `tick` as a roadmap name -> T1, sessions T-7, roadmap-named listRoadmaps
- `helper-next --machines` and the skill's calls -> T3, T4
- guard no longer reads the scheduler envelope -> guard T7 (ask, stop, agent and edit hooks, and the log)
- `isConducted` / `conductedOf` without the task branch -> guard T6, sessions T-2, flow-check task-only case, board wording test
- `wholeEnd` without `task` -> gap (F1)
- `run` / `run stop` clearing a leftover task -> sessions T-7 and T5, conductor AC-9 stop tests
- `item-turn` calling `dropOldRefusals` -> conductor 'AC-7 item-turn: a claim drops the refusal lines'
- `elsewhere` removed from `HOLD_KINDS` -> gap (F3, nit)
- gate phrases, `task-left` included -> T9

Modified-requirements table: the tests it names exist. The rows that say no test drives the hook with a task-only run are accurate; the shared predicate is pinned (sessions T-2, guard T6, the flow-check task-only case), so this is not scored as a gap. One row's citation is weak (F4).

Not counted as gaps: the deleted two-ticks claim race test (the `item-turn` claim lock is unchanged from the base) and the tick-gate tests, which covered a hook that no longer exists.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 3 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
