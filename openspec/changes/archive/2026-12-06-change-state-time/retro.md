<!-- devkit-stage retro result=passed attempt=1 commit=2a9cc8f1fe9ca45a428755d89a8abd7c28f35bb6 -->
## Retro: change-state-time

1. Went wrong: a design gap showed in phase 1 (the test-suite test that pins the map's readers was missing from the pinned-test table), which staled readiness and approval once; review round 1 found that ADR 0042 decision 1 ("what the state command prints is not changed") needed a one-line reading for a new field, fixed in `decisions.md` without touching an accepted record. A hold that the roadmap loop regrabs on every tick makes `since` count from the last tick instead of the first (R-1, accepted and disclosed).
2. Better next time: search the suites that pin a hub reader by name before readiness, as the project rule already says; read the ADR decisions that fix an output's shape before adding a field to it.
3. Remember: `since` is exact for in-flight, owner-wait and declared states, and approximate for a hold that is rewritten each tick.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A regrabbed hold restarts `since` on every tick | bug-class | followup | project |

## Proposed updates

### `openspec/roadmaps/panels.md` (followup)
Add the follow-up line for R-1 as Round 52 (the next free number on origin/main): keep the first `at` of a hold when a tick records the same hold again, so `since` counts from when the hold began.
- before: no line for the hold's start time
+ after: `## Round 52: follow-ups of change-state-time` with the line `hold-since-keeps-first-at`
Answer recorded by the coordinator session under the delegation `delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"`; not words typed by the owner in this session.
- Answer: approved
- Applied: yes
