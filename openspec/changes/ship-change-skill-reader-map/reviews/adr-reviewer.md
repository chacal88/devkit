Verdict: approved
Commit: 19e8e498a5106c422ec9c7df36be7c97d5933e36

## ADR review — ship-change-skill-reader-map

### Findings
- [important] openspec/changes/ship-change-skill-reader-map/proposal.md (Non-goals); openspec/config.yaml devkit.delivery.live — ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13 and Review trigger: suite tests that read a live document sit outside the conductor's `delivery.live` list (the gap predates the diff), and the plan did not acknowledge that the trigger had fired; fix: record it and send a `delivery.live` follow-up to the retro (no code change needed). · fixed in 7c704461b762d0aee7f4fd7b129e4b388479688b

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0050 (`docs/adr/0050-own-files-deleted-path.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, which supersedes ADR 0044 in part). This is a re-review: the decision sections that bear on the previous finding and on the lines changed since were checked, not a new full pass.

### Conformance of the lines changed since round 1

- F1: `proposal.md` (Non-goals) now states that the Review trigger of ADR 0044 has fired, and the Workflow follow-up of `tasks.md` sends the `delivery.live` follow-up to the retro. The figure holds: 18 tests are listed under `files["openspec/config.yaml"]` and 11 of them are not in `delivery.live`. ADR 0054 decision 9 keeps the `openspec/`-only rule of ADR 0044 decision 13, and only moves who runs those tests to the item's session.
- Commit `013ee277` edits only the two guard test files, proof files and plan text. It adds no suite file and no import between test files (ADR 0026 decision 3), no map entry (ADR 0036 decision 1) and no change to selection.
- ADR 0034: `release.md` still says `packs: []`; its hash (`9a345db10ce2`) is the one in `approval.md`.
- ADR 0052 decision 3: the plan files changed for the round-1 fixes were re-approved; since `013ee277` `tasks.md` differs only in a tick.
- ADR 0036 decision 4: the evidence gate was run again at `013ee277`, with both parts passing as their own rows.
- No new ADR is needed, and no open decision is resolved or contradicted.

No test was run, as the round instructed.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: none; fixed: F1; refuted: none
