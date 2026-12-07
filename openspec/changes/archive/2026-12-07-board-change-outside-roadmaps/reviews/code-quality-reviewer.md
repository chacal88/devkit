Verdict: approved
Commit: e98227b1235fa760576b66a9d1f7db719120d9d8

## Quality review — board-change-outside-roadmaps (round 1)

### Findings
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:540 — outsideJsonOf is a pure function over boardPlaces' new unlisted flag; boardPlaces, collectRoadmap and inProgressRows stay additive (AC-8), and outsideFacts exists only under the outside option.
- [praise] plugins/openspec/hooks/roadmap-board.test.mjs — Tests O-1 to O-17 cover each guard: missing facts, usage and flow errors, other errors thrown, the previous script, ticked and archived lines, remote claims with placed null, and unchanged output without the option.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:2858 — The status --board JSON gets its outside facts only from the first roadmap's collectRoadmap (outside: i === 0). That is correct but implicit; the comment says so, but a guard for an empty roadmaps list rests on the `first ? ... : []` ternary alone.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
