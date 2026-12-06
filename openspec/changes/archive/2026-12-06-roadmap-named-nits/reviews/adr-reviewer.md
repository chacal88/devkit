Verdict: approved
Commit: 89708de3d4127b0da6b9b5eb533fdcbaf90e551e

## ADR review — roadmap-named-nits

### Findings
- [nit] docs/openspec-flow.md (Named roadmaps paragraph) — ADR 0039 decision 7 lists only an unknown roadmap or change as blocking an after: line; the change adds a malformed token. It extends the rule without contradicting it, and the flow doc already states it; no ADR edit needed.

ADRs reviewed: ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0036/0038 (test map by own files, checked through `scripts/test-map.json`).

The change keeps stateEntries as the single place that derives state (ADR 0017): it reads the run files once and passes the index on. The run-file fields stay as they are (ADR 0039 decision 4), and the default shape of a parsed line is unchanged. The test-map edit sits in the same commit as the new import, as the project rules ask. No open decision is touched. No docs/adr edits, no REQUIRES SUPERSEDER.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
