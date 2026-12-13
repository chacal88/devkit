<!-- devkit-stage retro result=passed attempt=1 commit=9512f933953073e7af1e475e3cd4c975b89e8979 -->
## Retro: session-titles-show-stage

1. Went wrong: the plan gave a title to the ends the loops print and missed the ends a session declares itself (`reply`, `owner-wait`, `request`), found only by review round 1 as a blocking finding; the design said two `reply` tests needed no edit, and the phase gate on the fake git showed they asked git from the folder of the test process; the plan was approved four times, the later ones for statements in the plan files that had gone stale.
2. Better next time: when a change adds a field to what an end prints, list every code path that prints an end before the plan approval; run a command under test from a temporary root; after a fix that edits tests, read the plan files for claims about those tests before asking for the approval.
3. Remember: "every end" in a plan is a list of call sites; write the list.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Review nits left open: a run file that keeps titles, a skill sentence, two tests tied to a short hostname, an untested fallback | bug-class | followup | project |
| 2 | An item session renaming itself and the run renaming sessions are proven only by tests | process-friction | followup | project |
| 3 | A plan that says "every end" lists the call sites | process-friction | memory-only | user |

## Proposed updates

Answered by the coordinator session: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".

### `openspec/roadmaps/coordinator.md` (bug-class)
Non-blocking review nits of the change, left open at round 2.
- before: no line.
+ after: `- [ ] session-titles-nits (after: session-titles-show-stage) — review nits of session-titles-show-stage (2026-12-12), none blocking: the typed run drops `items`, `orders` and `wakes` of ids that left the queue but keeps their `titles`, so add `titles` to that list in `plugins/openspec/hooks/roadmap-loop.mjs`; `plugins/openspec/skills/devkit/SKILL.md` does not say to set the session title before carrying out the action, so a long `agent` action shows the previous stage meanwhile; T14 of `change-loop-remote-state-budget.test.mjs` and T33 of `roadmap-loop-sessions.test.mjs` build exact titles with the real machine name, so they fail on a name over 27 and 22 code points; no test reaches the two fallbacks of a `reply` title (`declaredTitle` returning null, and the empty title around `writeRun`), so assert exit 0 and the end line with no title line.`
Round 88 of `openspec/roadmaps/coordinator.md`, written in the archive PR.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (process-friction)
The live proof still owed.
- before: no line.
+ after: `- [ ] session-titles-live-proof (after: session-titles-show-stage) — live proof owed by session-titles-show-stage (2026-12-12): on a roadmap round with devkit-openspec 0.72.0 or later installed, record that an item's session renames itself from the title `helper-next` prints, and that the run's session renames the other sessions from what `conduct` prints; only tests hold both today.`
Round 88 of `openspec/roadmaps/coordinator.md`, written in the archive PR.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A plan rule that says "every end" or "every output" lists the call sites by name before the approval.
Written to the memory note on plan reading; no repository file.
- Answer: approved
- Applied: yes
