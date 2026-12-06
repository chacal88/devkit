Verdict: approved
Commit: 3b125efde415d5623515bc9df9ba27d77b58bd67

## ADR review — board-survives-unreadable-line

### Findings
- [nit] openspec/changes/board-survives-unreadable-line/proposal.md:98-102 — The proposal cites ADR 0042, 0039 and 0044 but not ADR 0017 decision 1 (state derived in one place); the unreadable row is placed in roadmap-loop.mjs boardPlaces, like the existing unplacedAction and line.duplicate rows, with no state entry. Worth one line saying so.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0039 (`docs/adr/0039-multi-roadmaps.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0021 (`docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md`).

The change catches only LoopUsageError and FlowUsageError per open line in collectRoadmap and shows the line blocked in the stuck group with its reason. This matches ADR 0039 decision 7 (a line the loop cannot start is blocked with its reason and never started) and ADR 0042 decision 2 (one placing, a stuck row carries its reason). No stored state is added (ADR 0010 decision 3 and ADR 0017 are kept): the `unreadable` fact is recomputed on every read. No ADR is contradicted, no open decision is touched, and no new ADR is claimed.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
