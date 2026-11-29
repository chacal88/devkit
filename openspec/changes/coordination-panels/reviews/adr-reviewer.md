Verdict: rejected
Commit: d103352e6ff7ae8207d4d9e10e0264921a6efd3e

## ADR review — coordination-panels

### Findings
- [important] docs/adr/0042-coordination-panels.md:7 (Number); openspec/changes/coordination-panels/decisions.md:6; release.md; plugins/openspec/hooks/roadmap-board.test.mjs:840-848 (T-21) — The record is numbered 0042 by hand, against ADR 0034 decision 3 (a change names its ADR unnumbered and the delivery numbers it) and decision 1 (no change author writes a number); ADR 0034's review trigger 'a change merges with an ADR number written by hand' fires, and ADR 0034 is not superseded or amended. The reason (test files are outside the citation rewrite, CITATION_PATHSPEC excludes them) is true, and the exception is written in decisions.md, requirements.md and the approval, but only the coordinator's delegation records it; the owner confirms it before merge. It is avoidable: T-21 could match the config line and ADR 0017 header by number pattern or by the slug file name instead of the literal 0042.
- [nit] docs/adr/0042-coordination-panels.md:80-82 (decision 4) — Decision 4 says the pane keeps nothing between reads but the time of its last read, but register.tsx and the spec keep each read's last good answer in session memory to draw under an error line; ADR 0042 should say so (in memory only, never decides a state, so ADR 0017 and ADR 0010 decision 3 are not contradicted).
- [praise] plugins/panel/hooks/reads.ts; plugins/openspec/hooks/roadmap-loop.mjs statusBoard — The code matches ADR 0042 decisions 1 to 4: one classifier for the text and JSON boards, state entries from stateEntryOf/stateFactsOf, the pane runs only status --board, state --change and flow-check --json with --lang, never conduct-check or deliver-check, reads no transcript and writes nothing; ADR 0010 decision 7 holds (old pane files stay, register.tsx imports none); ADR 0017 is marked amended and the config ADRs line is updated; the new test file is in scripts/test-map.json; the simulated train join numbers no ADR and leaves the release files consistent.

ADRs reviewed: ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0039 and ADR 0041 by citation.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
