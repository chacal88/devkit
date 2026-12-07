Verdict: approved
Commit: adbf983c9c1e581782bf2175439638967cafa4ac

## Quality review — roadmap-run-preopens-sessions (round 1)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:37 — The import of taskIdOf, promptOf and isTaskIdOf from ./tick-gate.mjs is dead now that installTaskAction and taskReportOf are gone (each name occurs once, in the import); TICK_CRON is also exported with no use left in the file. Drop the unused imports.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:871 — conduct parses --machines but never reads it; either drop it from the accepted values or use it.
- [nit] plugins/openspec/hooks/guard.mjs:2204 — conductedOf/wholeItem/wholeEnd are a deliberate file-only copy of run-file.mjs isConducted and readSessions; a guard.test.mjs test holds them equal on sample files. Acceptable, but the parity test should include a malformed item (bad marker) to pin both sides of the copy.
- [praise] plugins/openspec/hooks/guard.mjs:1211 — inDrive collapses 'a tick or an item' into one predicate used by every lock; the item reuses the tick's refusal-record and ask-refusal paths and is held to a stricter rule on delegated gates (never records them) instead of a parallel rule set.
- [praise] plugins/openspec/hooks/run-file.mjs:247 — isConducted is the one predicate for 'a conducted run', and orderReady and wakeDue are pure functions exported and tested per condition (T-17), with each guard and its negative, as the project rule asks.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:1721 — conduct records an order before it prints it, re-evaluates orderReady inside the run-file lock so two sessions cannot order the same item, and writes the file only when something changes.


### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 3 praise; open: F1, F2, F3; fixed: none; refuted: none
