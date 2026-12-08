Verdict: approved
Commit: d04a7a5a0495f3e92d8d7913b4dc921e24807b3b

## ADR review — refused-commit-auto-merge-on (round 2)

### Findings

ADR review — pass. 7 ADRs reviewed: ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`).

Round 1 had no findings, so none is re-listed.

### Re-review scope

This round checked the lines changed since c952ec1e that belong to the change: fix commit 169a753b, plan re-approval 71b982eb, evidence refresh 6db5ac13, merge check d04a7a5a, and the change's files in base merge 574d56ec.

- `plugins/openspec/hooks/deliver-check.mjs` and `docs/adr/0048-push-after-refused-commit.md` are unchanged since round 1, so the round-1 conformance notes still hold: ADR 0048's dated Note and its `Amended by change` header line, the reused `disable-auto-merge` step, no amend, reset or delete of the commit or marker, and one marker reader.
- The fix adds the delivery-train exception ("a delivery train's change pull request, whose auto-merge stays off") to the Troubleshooting row in `docs/openspec-flow.md`, to design D-5, to the proposal and to the R-8 pin in `plugins/openspec/hooks/refused-commit.test.mjs`. That matches ADR 0022 decision 10, which never enables auto-merge on a boarded change's own pull request. The documents now agree with that ADR.
- `approval.md` records the owner's re-approval of the plan digest under delegation (2026-12-08) and keeps the ADR 0048 amendment line. The amendment's record is unchanged.
- From the base merge 574d56ec, ADR 0055 now carries its number from the train (0055), and `docs/openspec-flow.md` bumps its pin to `v0.69.0`. Neither touches a decision this change relies on. The change still edits no version, CHANGELOG or ADR number (ADR 0034).
- The new test, L-3 in `plugins/openspec/hooks/change-loop-next.test.mjs`, derives the step on each read through collectState, buildReport, deliveryRow and decide, as ADR 0017 decision 1 requires.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
