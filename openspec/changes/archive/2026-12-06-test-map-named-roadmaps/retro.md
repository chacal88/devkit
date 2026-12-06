<!-- devkit-stage retro result=passed attempt=1 commit=358fd35e -->
## Retro: test-map-named-roadmaps

What went wrong: the plan said the map had not changed on `main`, but another change had touched one line of it; the proposal was corrected after the merge. The first timing of `roadmap-named.test.mjs` (303.9 s) was taken under load and did not count; the idle retake gave 172.8 s.

How to do it better: take a file's tier timing alone on the machine before the plan states a tier, and state the map's base commit in the plan instead of "unchanged on main".

What to remember: `roadmap-named.test.mjs` stays in the `slow` tier because it runs 172.8 s alone, above the 120 s bound of ADR 0037, and a test of the map pins that.

## Proposed updates

### `openspec/roadmaps/suite.md` (process-friction)
- before: the file ends with the Round 51 section
+ after: a `## Round 54: follow-ups of test-map-named-roadmaps` section with the line `- [ ] roadmap-named-split (after: test-map-named-roadmaps) — found by test-map-named-roadmaps' retro (2026-12-06): `plugins/openspec/hooks/roadmap-named.test.mjs` runs 172.8 s alone, above the 120 s per-file bound of ADR 0037, so it stays in the map's `slow` tier; split it by topic into parts under 120 s, move the parts to the `direct` tier and drop the test that pins the file in `slow`.`
Answered by the coordinator session, as delegated in openspec/standing-answers.md:7.
- Answer: approved
- Applied: yes
