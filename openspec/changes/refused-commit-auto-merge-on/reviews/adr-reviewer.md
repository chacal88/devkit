Verdict: approved
Commit: c952ec1e99926242b2153e01999924084602b3b7

## ADR review — refused-commit-auto-merge-on

### Findings

ADR review — pass. 7 ADRs reviewed: ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0032 (`docs/adr/0032-the-loop-declares-the-decisions-outside-the-stage-gates.md`, consulted for the precedent of an ADR narrowed by an approved plan).

### Conformance notes

- ADR 0048 decision 2 (the hold comes ahead of every other step): the change puts `disable-auto-merge` ahead of the `blocked` hold for one case. That departs from the decision's wording, but the change records it as an amendment, not a hidden deviation: there is a dated Note at the top of Context, an `Amended by change` header line, and the second known limit becomes mitigated. Each carries the owner's word as recorded in `openspec/changes/refused-commit-auto-merge-on/approval.md` (2026-12-08, relayed by the coordinator under delegation). The repository already uses dated Notes to narrow decisions under an approved plan (`docs/adr/0002-merge-without-the-owner-opt-in.md`, `docs/adr/0003-auto-merge-the-archive-pr.md`, and the coordinator-loop-fixes Note in `docs/adr/0032-the-loop-declares-the-decisions-outside-the-stage-gates.md`), so no superseder is needed.
- ADR 0048, rejected alternative "A new step name instead of `blocked`": still respected. The change reuses the existing `disable-auto-merge` step (`plugins/openspec/hooks/deliver-check.mjs:3474-3476`).
- ADR 0048 decision 4 (the loop never amends, resets or deletes the commit or the marker): still respected. The new step only turns auto-merge off through the `ship-change` row, and R-6 pins the marker's bytes as unchanged.
- ADR 0048 decision 2 and ADR 0055 decision 3 (one marker reader, no new import for consumer CI): `refusedCommits` and `state.refused` are still the only reader, and `deliver-check.mjs` gains no import.
- ADR 0002 and ADR 0003 (auto-merge is turned off once a condition stops holding, for the change's PR and the archive PR): the change extends that rule to a held refused commit for both PRs (`state.archive ? state.archive.pr : state.pr`).
- ADR 0022 decision 10 (no auto-merge on a boarded change's own PR): still respected. With a refused commit, T1's turn-off still happens, under the refused reason (R-4).
- ADR 0017 decision 1 (the state is derived on every read): the step is derived from facts that are already collected, and nothing new is stored.
- ADR 0034 (release at merge): `release.md` carries an unnumbered patch, and no version, CHANGELOG or ADR number is edited.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
