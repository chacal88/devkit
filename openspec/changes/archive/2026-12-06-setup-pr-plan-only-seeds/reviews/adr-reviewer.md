Verdict: approved
Commit: a97aeba5699dd2d819dff191ccc9dcd9aadc6bc6

## ADR review — setup-pr-plan-only-seeds

### Findings

ADRs reviewed: ADR 0012 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), the only ADR that names the plan-only failure of `runSeveral`. A search of `docs/adr/` found no other ADR on plan-only changes or roadmap seeds.

### Findings
ADR review — pass. The change only appends one sentence to the failure message in `plugins/openspec/hooks/deliver-check.mjs` (`runSeveral`). The exit code is still 1 and nothing passes that did not pass before, so ADR 0012 decision 2 (a PR that touches devkit-script changes and delivers none fails) still holds. Decisions 1, 3 and 4 are untouched. No open decision is touched. The doc and spec delta (`docs/openspec-flow.md`, `specs/reviews-check/spec.md`) describe the same behaviour as the code.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
