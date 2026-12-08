Verdict: approved
Commit: c5e9ff78c9f514498c8f9773e32b291752ddfd68

## ADR review — refused-folder-not-staged (round 2)

### Findings

ADRs reviewed: ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`) decision 1; ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`, via ADR 0055); ADR 0041 (`docs/adr/0041-git-seam-tests.md`) decision 1; ADR 0004 (cited in the proposal).

Previous round: 0 findings, nothing to re-list.

ADR review — pass. The amended rule (staged index, same-command `git add`/`git commit` pathspecs, `git commit -a` over a tracked marker) still enforces ADR 0055 decision 1 (the fallback marker is never staged) and leaves ADR 0048's marker contract and hold unchanged. Git reads go through the guard's existing `gitOut` helper (ADR 0041), the rule runs only in opted-in projects (ADR 0004), and the plan states that no new ADR is needed. No open decisions are touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
