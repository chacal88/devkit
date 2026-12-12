Verdict: approved
Commit: 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7

## ADR review — merge-setup-release-note

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3597-3601; openspec/changes/merge-setup-release-note/proposal.md (Decisions cited) — Round 1: the merge setup row gave `assign-release` before the phases, verification and reviews, earlier than ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 1 places it; the setup row now lets the change go on and the step sits at row N5's place, after that work, as it already does for a branch behind its base, with row N6 still assigning before the merge and the plan saying so (tasks.md D-10). · fixed in 030f81e9

ADRs reviewed: ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`). The other ADRs of round 1 (0025, 0036, 0037, 0041, 0048) were not reopened: `git diff fd358cef..HEAD -- docs/adr` is empty and the revision does not change how the change stands against them (no new import in `deliver-check.mjs`, no test or script file added or moved, the evidence-gate and real-git rows are in `evidence.md`). The project keeps no open-decisions log.

### Conforms (what changed since round 1)

- ADR 0034 decision 1: the added case takes the place row N5 already had; no new step writes a release line.
- ADR 0002: with the setup row passed, no row that enables or waits for a merge is reached while the workflow is missing; the step is `assign-release`, or `push` or `commit` first.
- ADR 0022 decision 2: a train project still stops at the setup row (`!train` in `byRelease`), never `assign-release` or `update-branch`.
- ADR 0034 decision 2 and ADR 0052: the revised plan has its own approval with the new plan and release note hashes, and `tasks.md` changed after it by ticks only.

Not judged, as in round 1: `approval.md` records an approval relayed by the coordinator under the owner's delegation; `openspec/standing-answers.md` delegates only the retro, and the delegation of the approval itself cannot be checked from the repository.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: none; fixed: F1; refuted: none
