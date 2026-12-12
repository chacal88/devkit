Verdict: approved
Commit: f2375e2b477c241b586ca8b320a69845866f76bd

## Quality review — list-roadmaps-at-unused (round 1)

### Findings

- [praise] plugins/openspec/hooks/guard.mjs:2207 — Clean dead-code removal: the function, its comment and only its own three tests go together; the shared helpers it used keep their callers in listRoadmaps and the other git readers, and no import is left unused.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 1 praise; open: none; fixed: none; refuted: none
