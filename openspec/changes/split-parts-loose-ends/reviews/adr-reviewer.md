Verdict: approved
Commit: 9f4a94f58613e7308fa4dc2651967b9c362694a7

## ADR review — split-parts-loose-ends

ADRs reviewed: ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`)

### Findings
- [nit] `plugins/openspec/hooks/guard.test.mjs` (new AC-4 test) — ties to ADR 0044 decision 13 (live-document suite files before an `openspec/`-only merge); the test comment already cites it, so nothing to fix. Fixture-key guard (a) is not selected by a map-only edit (flagged in the proposal, left to the retro); this is acknowledged and is not an ADR violation.

### Summary
- Map key `change-loop-remote-fixtures.mjs` now lists only jira and state-budget, the only two files that import it (worker and state-locate mention it in comments only). This matches ADR 0036 decision 2 (a shared helper selects the test files that import it).
- Header edits and the status-line comment wrap change no decision. No ADR is touched or contradicted, and no open decision is involved.
- 1 finding (0 blocking, 0 important, 1 nit)
