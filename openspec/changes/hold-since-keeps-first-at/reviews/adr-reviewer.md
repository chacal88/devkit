Verdict: approved
Commit: 5a3b2f796cdb4f0bd0d2d6124b1472c62048bf0d

## ADR review — hold-since-keeps-first-at

### Findings


ADR review — pass, no findings.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0053 (`docs/adr/0053-change-state-stage-results.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0056 (`docs/adr/0056-change-state-other-machine.md`, proposed).

### Conformance

- State derivation (ADR 0017 decision 1): `since` is still derived on read in `changeState`; the run file gains recorded times as input, not a stored state or next action.
- Run file and claims (ADR 0044 decision 3, ADR 0054 decision 9): the two optional keys are additive and nested; claim, staleness and place rules are not changed.
- Orders and wake-ups (ADR 0054 decision 4): the hold's `at` stays the last record's time and `wakeDue` is not edited.
- State entry shape (ADR 0042, ADR 0053): no field added.
- Release (ADR 0034): `release.md` is present and no version or changelog line is written by the change.
- No accepted ADR is changed or contradicted, so no new record is needed. No open-decisions log applies.
- Not judged: `approval.md` records a plan approval delegated by the coordinator; the owner's delegation behind it is not something the diff can show.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
