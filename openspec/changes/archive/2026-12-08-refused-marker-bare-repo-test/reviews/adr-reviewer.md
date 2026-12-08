Verdict: approved
Commit: 0366265c0d194b4def6903e54035ad2df2facd5d

## ADR review — refused-marker-bare-repo-test

ADRs reviewed: ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`)

Reviewed against the merge base (`origin/main...HEAD`): only `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/refused-commit.test.mjs` and the change folder differ; no ADR is touched. (A two-dot diff shows more because origin/main has moved.)

### Findings
- [nit] `plugins/openspec/hooks/deliver-check.mjs:376-385` — consistent with ADR 0048 § Decision 1-3 and ADR 0055 § Decision 3
  - The common directory's marker is still read first and judged by the same rules; a bare repository (no working tree) now reads that folder alone, so the hold is not lost. The change adds no import and reads through the hooks' `git` seam, as ADR 0055 § 3 and ADR 0048 § 2 require. Nothing writes or deletes a marker (ADR 0048 § 4). No action needed.
- [nit] `plugins/openspec/hooks/refused-commit.test.mjs:393-408` — ADR 0041 (`docs/adr/0041-git-seam-tests.md`)
  - T1 and T2 use real `git` through the test helpers, which fits the seam; the change's own proposal does not cite ADR 0048/0055 for the bare-repository case. Optionally cite them in `proposal.md`.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit)
