Verdict: rejected
Commit: e7237b7464239f1d75f959e0abbae37fa26cb918

## ADR review — deliver-check-train-head-sha

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs judgedTrainHead (stale-head set-aside); proposal.md 'Reading of the requirements' — Sets aside a passing row while evidence.md is current; ADR 0046 decision 5 says a pass row stays current while the evidence does, and the proposal claims 'No new ADR'.
- [nit] plugins/openspec/hooks/train-loop.mjs:631 boardedSet; proposal.md — Boarding an archive PR from archive-<id> widens ADR 0003's single archive branch chore/archive-<id>; the proposal cites ADR 0003 but should say boarding is widened and creation is not.

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0028 (`docs/adr/0028-an-owners-forced-merge-leads-the-change-to-the-archive.md`). No open-decisions log exists in the project.

### Details
- F1: The set-aside rule serves decision 5's first sentence (a row goes stale when a new product commit lands), but it contradicts its last sentence (a pass row stays current while the evidence does) when evidence is re-recorded and the row is carried forward. Fix: state in the change's record, or in a short amending ADR if the owner wants the literal text changed, that decision 5 is read this way. The proposal's own D-line already flags the owner's decision; the plan approval is a standing owner approval, so confirm the reading was put to the owner. No finding is REQUIRES SUPERSEDER, since the intent is kept.
- F2: Not a violation; ADR 0003 locks creation, and the spec keeps the archive step creating `chore/archive-<id>`.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
