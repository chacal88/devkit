Verdict: rejected
Commit: 747adca9971c0ca58ba246282357b9174a4bf138

## ADR review — ship-change-skill-reader-map

### Findings
- [important] openspec/changes/ship-change-skill-reader-map/proposal.md:61 (Non-goals: `delivery.live` does not change); openspec/config.yaml devkit.delivery.live — ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13 and Review trigger: suite tests that read a live document must be in the conductor's list before an openspec-only merge, yet 11 of the 18 tests under files["openspec/config.yaml"] (the four this change adds included) are not in `delivery.live`; the gap predates the diff and the plan does not acknowledge that the trigger has fired. Fix: record it in the retro as a follow-up on `delivery.live` (no code change needed in this change).

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0050 (`docs/adr/0050-own-files-deleted-path.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`).

### Conformance checked

- ADR 0026: no test file imports another; the new tests reuse the existing synthetic-root helper and add no suite file.
- ADR 0036 and 0037: the four map entries are map data under decision 1; a guard over the map is within what that decision leaves to the plan. The guard derives readers from source text for a check only, not for selection, so the rejected import-graph alternative is not adopted. The phase gate ran the direct tier and the evidence gate the full selection, each part with its own row.
- ADR 0041: the new tests spawn no git and ran on the fake.
- ADR 0044: its rejected alternative (map keys in place of the conductor's live-test step) is not adopted, since `delivery.live` and the conductor step stay; see F1 for the list itself.
- ADR 0034: `release.md` carries `packs: []`; no version, changelog line or ADR number is written, and its hash matches the one in `approval.md`.
- ADR 0052: `proposal.md`, `release.md` and `.openspec.yaml` have no edit since the approval commit `fbf17316`, and `tasks.md` differs only in ticks.
- No new ADR is needed, and no open decision is resolved or contradicted.

No test was run, as the round instructed.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
