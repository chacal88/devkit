Verdict: approved
Commit: 7d82f816b296948e41b6f706953a4fbd3078cf1c

## ADR review — scratch-owned-pin

ADRs reviewed: ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`)

### Findings
- [nit] openspec/changes/scratch-owned-pin/proposal.md — the proposal does not cite ADR 0046 or ADR 0041 by number, though the change extends the scratch kind of ADR 0046 and relies on the git seam of ADR 0041 (the new case calls `fakeGitFile()` through the existing test file). Cite them in "Why".

### Summary
- 1 finding (0 blocking, 0 important, 1 nit)

Conformance notes:
- ADR 0041: the new case lives in `plugins/openspec/hooks/train-head.test.mjs`, which already opts into the fake git. The helper is named `*-fixtures.mjs` and takes its git through `delivery-train-fixtures.mjs`, so the seam tests treat it as test code, not production.
- ADR 0046: the helper adds no hook, key or gate row. The train-head contract is unchanged and the change is test-only.
- ADR 0037 and ADR 0036: `scripts/test-map.json` gains a `files` entry for the new helper in the same commit. A fixtures file needs no `direct` entry.
- ADR 0034: the record stays unnumbered (`docs/adr/foo.md`) in the scratch fixture only. The change adds no real ADR.
- No open decision touched and no superseder needed.
