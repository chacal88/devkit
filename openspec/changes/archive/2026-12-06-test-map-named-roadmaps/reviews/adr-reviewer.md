Verdict: approved
Commit: 072a2968fca3c532a9d90be6a8fe049f14338119

## ADR review — test-map-named-roadmaps

### Findings

ADRs reviewed: ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`); ADR 0034 (release note) and ADR 0041 (fake git) checked through the index and the proposal's citations.

ADR review - pass. The change edits only map data (`scripts/test-map.json`, a `files` and a `direct` entry for the devkit template) and its pin tests in `plugins/openspec/hooks/test-suite.test.mjs`. It leaves `selectTests`, `mapProblems` and the rules S1 to S8 alone, as ADR 0036 requires. The `roadmap-named.test.mjs` placement follows ADR 0037's 120 s per-file bound: the idle measure is 172.8 s (the loaded measure was 303.9 s), so the file stays in `slow`, which is under the 180 s split threshold, and a test pins that placement. The release note has `packs: []`. No open decisions are touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
