<!-- devkit-stage retro result=passed attempt=1 commit=719ab3d57644271c4e94d5693dc704c1e56fe664 -->
## Retro: roadmap-named-split

1. Went wrong: the roadmap line's 172.8 s was stale (the file ran 116.2 s alone on the base the change started from), and the plan took its section times from that old run; the move of test-only helpers into a new fixtures module owed two whole-suite runs, about 20 minutes of the whole machine; the map key of the ship-change skill does not select `guard.test.mjs`, which reads it.
2. Better next time: measure a time premise on the base before planning around it; price the two whole-suite runs of `CONTRIBUTING.md` into a plan that adds a fixtures module; compare the test names and the moved lines mechanically for any split.
3. Remember: a split is proven by the identical list of test names and a moved-lines check, and a new fixtures module costs two whole-suite runs.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A roadmap line's measured time may be stale by the time the change starts | process-friction | memory-only | user |
| 2 | A test-file split is proven by comparing sorted test names and a moved-lines check against the base | tooling | memory-only | user |
| 3 | The map key of `plugins/openspec/skills/ship-change/SKILL.md` does not list `guard.test.mjs`, which reads the skill | tooling | followup | project |

## Proposed updates

### user memory (memory-only)
A roadmap line that states a measured time is re-measured on the base before the change is planned around it.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### user memory (memory-only)
Prove a test-file split by the identical sorted list of test names and a moved-lines check against the base.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/suite.md` (process-friction)
A new round with one line for the map gap, which this change found and did not fix.
+ after: ## Round 73: follow-ups of roadmap-named-split
+ after: - [ ] ship-change-skill-reader-map (after: roadmap-named-split) — found by roadmap-named-split (2026-12-12): `scripts/test-map.json`'s key `plugins/openspec/skills/ship-change/SKILL.md` does not list `plugins/openspec/hooks/guard.test.mjs`, which reads the skill, so an edit of the skill does not select it; list it, and make a test fail when a suite test reads the skill and the key leaves it out.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes
