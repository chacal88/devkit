Verdict: rejected
Commit: fd358cef43208f259078d53f5c1143aa355c18d0

## ADR review — merge-setup-release-note

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3597-3601; openspec/changes/merge-setup-release-note/proposal.md (Decisions cited) — ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 1 places `assign-release` as the last step before `enable-auto-merge`, repeated after a base merge that moved the release; the setup row now gives it before the phases, verify and reviews (when the PR is already open), so the numbers can be first written on an unfinished branch, and the proposal cites decision 1 without that timing clause; the final pre-merge assignment (row N6) still holds. Fix: the owner acknowledges this earlier point as an amendment of decision 1 (a short unnumbered ADR or a note on ADR 0034) and the plan says so.

ADRs reviewed: ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`). The project keeps no open-decisions log.

### Conforms

- ADR 0022 decision 2: a train project never gets `assign-release` or `update-branch` at the setup row (`!train` guard, test T3).
- ADR 0034: only the existing release step writes release lines; the change carries `release.md`, edits no version or changelog line and numbers no record.
- ADR 0002: the auto-merge conditions are unchanged; the step appears only in `merge` mode.
- ADR 0048 and the consumer-CI boundary: `deliver-check.mjs` gains no import.
- ADR 0036, 0037, 0041: no test or script file added or moved; the evidence has the selective gate rows and a real-git run.
- ADR 0052: a plan approval with the release note hash is recorded.

Not judged: `approval.md` records an approval relayed by the coordinator under the owner's delegation, in the same form as earlier archived changes; `openspec/standing-answers.md` delegates only the retro, and the delegation of the approval itself cannot be checked from the repository.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
