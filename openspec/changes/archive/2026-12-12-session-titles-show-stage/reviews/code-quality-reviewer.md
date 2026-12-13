Verdict: approved
Commit: 9cdd86a4164306e81bd10baea196f53ce5119154

## Quality review — session-titles-show-stage (round 3, after the merge of train 129)

### Findings
- [blocking] plugins/openspec/hooks/change-loop.mjs:3700 — Ends a session declares itself (`reply`, `owner-wait`, `request`) printed no title, so the session stayed titled at work. · fixed in fe25ac19d94f653ea80d1830573b25ebbba73a5a
- [important] plugins/openspec/skills/devkit/SKILL.md:353 — An item's session compared a printed title with the last one it set itself, so it did not undo a rename made by the run. · fixed in fe25ac19d94f653ea80d1830573b25ebbba73a5a
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1888 — `conduct` titled an archived or skipped item without its task key. · fixed in fe25ac19d94f653ea80d1830573b25ebbba73a5a
- [important] plugins/openspec/skills/devkit/SKILL.md:127 — The set-own-title sentence was not limited to a change session or an item's session, so the run's session could rename itself. · fixed in fe25ac19d94f653ea80d1830573b25ebbba73a5a
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1552 — The typed run drops `items`, `orders` and `wakes` of ids that left the queue but keeps their `titles`, which accumulate in the run file; add `titles` to that list.
- [nit] plugins/openspec/skills/devkit/SKILL.md:127 — The rule does not say when to set the title; a session that sets it after a long `agent` action shows the previous stage meanwhile, so say to set it before carrying out the action.
- [praise] plugins/openspec/hooks/change-loop.mjs:1023 — Every title goes through the one pure `sessionTitleOf`, the fixes reuse it through `markedTitle` and `declaredOf`, and an item's title is recorded under the run file's lock (the single `writeRun`) before it is printed.

### Summary
- 6 findings (1 blocking, 3 important, 2 nit) + 1 praise; open: F5, F6; fixed: F1, F2, F3, F4; refuted: none
