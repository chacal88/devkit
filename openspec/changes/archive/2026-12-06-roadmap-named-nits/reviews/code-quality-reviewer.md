Verdict: approved
Commit: 89708de3d4127b0da6b9b5eb533fdcbaf90e551e

## Quality review — roadmap-named-nits (round 1)

### Findings
- [praise] plugins/openspec/hooks/guard.mjs:2017-2024 — parseRoadmap keeps refused after: tokens in an additive afterMalformed field, present only when needed, so well-formed lines keep today's shape; crossProblems orders the check after duplicate and before qualified tokens.
- [praise] plugins/openspec/hooks/run-file.mjs:91-97 — runIndexOf plus an optional index on runFileOfChange removes the per-id re-read of run files while the default path is unchanged; roadmap-loop consumers pick up line.after-malformed through the generic line.<why> key.
- [praise] plugins/openspec/hooks/guard.test.mjs — The seven sentence pins became key/order assertions (archiveGuidance parser, row key positions), and DEFAULT_RUN_FILE now derives from emptyRun(), closing the drift; each new guard has its own N1-N9 test.
- [nit] plugins/openspec/hooks/guard.mjs:1893 — The readRoadmap header comment line is now very long; splitting it would read better. Optional.
- [nit] plugins/openspec/hooks/change-loop.mjs:2209 — stateFactsOf falls back to readRun(file) when the resolved file is not in the index (roadmap or default file not yet created); correct, but a one-line comment saying so would help.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 3 praise; open: F4, F5; fixed: none; refuted: none
