Verdict: rejected
Commit: 2265d4ddd12f404a9bb48c9b4ae2c5d9d13a3a82

## ADR review — train-citation-scan-added-lines

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:citationsOf (the `diff(['-U0', ...])` call) — Drifts from ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 3: with `diff.external` or `GIT_EXTERNAL_DIFF` set, the `-U0` call returns the external tool's output (empty with `diff.external=true`, reproduced in a scratch repository), so an added unlanded citation is not read and the step does not refuse, where the whole-file read did; tasks.md H-1 declares this as a limit; fix: pass `--no-ext-diff --no-textconv` on that call and let `scripts/git-fake.mjs` accept them (a plan revision, since the plan leaves the fake unedited), with a test on real git.

ADRs reviewed: ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`).

### Conformance checked

- ADR 0034 decision 3: apart from the finding above, a citation on a line the branch adds is still refused while its ADR has not landed. Reading only added lines for the change's own citations does not contradict the decision. No version, ADR number or release line is written by hand; the change carries `release.md`.
- ADR 0035 and ADR 0040: `release-merge.mjs` is unchanged; the rewrite and the give-back still read whole files. A landed foreign slug cited only on a line the branch did not write is no longer in the list to rewrite, which the proposal states under Impact.
- ADR 0041: git is still spawned through the seam; the join tests run on real git and the decision tests on the fake.
- ADR 0036 and ADR 0025: the own-files gate has its own row in `evidence.md`, and the earlier red run is kept with its cause.
- ADR 0022: the join reads the same `state.citations` and refuses as before.
- No new decision record is needed, no open decision is touched, and nothing requires a superseder.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
