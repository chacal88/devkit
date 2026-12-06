Verdict: approved
Commit: 95adc45bb690f21eb4ec2e005579c8865c891866

## ADR review — board-survives-unreadable-line

### Findings
- [nit] openspec/changes/board-survives-unreadable-line/proposal.md:98-102 — The proposal still does not cite ADR 0017 decision 1 (state derived in one place); the unreadable row is placed in roadmap-loop.mjs boardPlaces with no state entry. Worth one line saying so.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0021 (`docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md`).

Stale-only re-review over 3b125efd..95adc45b. The AC-2 and AC-5 rewording (c5fb6488) says the roadmap decision of a run (`next`) and the stop lock now exit 0 and hand the unreadable line no stage or start, with the typed run and tick unchanged. That matches ADR 0039 decision 7 (a line the loop cannot start is blocked with its reason and never started) and adds no stored state. The base merge (93a318f0, against its first parent) brings only train 64 changes in `plugins/openspec/hooks/change-loop.mjs`: the `line.after-malformed` message key beside `line.unreadable`, and a run-index lookup in `stateFactsOf` and `stateEntries`. The state is still derived in one place (ADR 0017). No ADR is contradicted, no open decision is touched, and no new ADR is claimed. The verdict stays approved.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
