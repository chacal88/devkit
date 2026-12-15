<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Say in docs/openspec-flow.md that a dispute is never delegated: helperEnd of plugins/openspec/hooks/roadmap-loop.mjs looks a delegation up by the loop's gate, an end of stop-review-deadlock has gate dispute, and ## Delegations of openspec/standing-answers.md can only name review-round (GATE_IDS), so a delegated review round is never applied to a dispute. The side is chosen by the owner's standing word: a dispute is never delegated. Pin it with a test (a review-round delegation present, a stop-review-deadlock end: the delegation is not applied; and the review-round gate end still applies it). No gate mapping, no ADR 0044 edit, no edit of openspec/standing-answers.md. Left open and unticked, not ours: item-sessions-other-machines.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=bug flags=[] (confirmed by the coordinator session of this round, on the owner's standing word that a dispute is never delegated).
- The side is chosen: no gate mapping, no edit of `plugins/openspec/hooks/roadmap-loop.mjs` or `plugins/openspec/hooks/standing-answers.mjs`, no edit of ADR 0044, no edit of `openspec/standing-answers.md`. The change is one paragraph in `docs/openspec-flow.md` and tests.
- The fact stated: `helperEnd` looks a delegation up by `gateOf(action)`; the end of `stop-review-deadlock` is `waiting-review-dispute`, whose gate is `dispute` (`GATE_OF_WHY`); `readStandingAnswers` reads only the gates of `GATE_IDS`, which has `review-round` and no `dispute`; so a `review-round` delegation is never applied to that end, and a dispute is held for the owner.
- The `review-round` delegation still applies where a drive writes `request --gate review-round`.
- The follow-up that the roadmap line records (the request file of a delegated dispute, ADR 0044 decision 7) is not taken here: the line is left to the owner's decision.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `doc-states-rule`: `docs/openspec-flow.md` says in one short paragraph that a dispute is never delegated: an end of `stop-review-deadlock` is always a line for the owner, `## Delegations` names no `dispute` gate and a `review-round` delegation is not applied to it.
- AC-2 `dispute-end-not-delegated`: `helperEnd` on a `waiting-review-dispute` end, with the standing answers read from a file whose `## Delegations` names `review-round`, records the `owner` hold and one owner line of gate `dispute`, and the printed end has no `delegated` field.
- AC-3 `dispute-line-not-read`: a `- dispute: delegated to <who>: "<quote>"` line under `## Delegations` is not read as a delegation (`readStandingAnswers` gives none for it), and the same end is still held for the owner.
- AC-4 `review-round-request-still-delegated`: `request --gate review-round` with the `review-round` delegation present still gives the `delegated` hold and `delegated: true`, and an `approval` end with an `approval` delegation still delegates.
- AC-5 `no-behaviour-change`: no behaviour changes in the loops: `helperEnd`, `readStandingAnswers`, `GATE_OF_WHY` and `GATE_IDS` are not edited.

## Out of scope

- Mapping `dispute` to `review-round`, or adding `dispute` to `GATE_IDS`.
- ADR 0044 decision 7 and the request file of a delegated dispute.
- `openspec/standing-answers.md`.
- The roadmap line `item-sessions-other-machines`, left open and unticked.
