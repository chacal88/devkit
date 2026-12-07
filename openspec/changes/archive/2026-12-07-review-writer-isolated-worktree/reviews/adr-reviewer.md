Verdict: approved
Commit: 251c31b2a9ecc911cec5e277409a0ad124ae37bd

## ADR review — review-writer-isolated-worktree

### Findings

ADRs reviewed: ADR 0008 (`docs/adr/0008-reviews-as-a-workflow.md`), ADR 0016 (`docs/adr/0016-stage-roles-write-their-own-files.md`).

ADR review — pass. The change adds one prompt line to the stage-3 writer prompt. Verdict files stay written by each reviewer's own agent type (ADR 0008 decision 4). The Bash route is gated by the same writer rule as the Write tool (`plugins/openspec/hooks/guard.mjs`, guardBash), so ADR 0016's one-writer-per-file rule holds. No open decision is touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
