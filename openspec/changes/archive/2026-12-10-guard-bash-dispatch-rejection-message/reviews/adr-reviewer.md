Verdict: approved
Commit: 92feff2e507c2ffa9128924cd0a8adacc28e0f72

## ADR review — guard-bash-dispatch-rejection-message

### Findings

ADR review — pass. ADRs reviewed: ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`).

The change touches only the bash dispatch line of guard.mjs plus tests. It adds a release.md (ADR 0034), adds no new test file so no test-map edit is needed (ADR 0036), and the plan's ADR citations match the decisions. The new tests reuse existing fixtures and add no real-git dependence (ADR 0041). No open decision is touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
