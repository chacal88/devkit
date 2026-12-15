<!-- devkit-stage proposal result=passed attempt=1 commit=800ff7047058068774d337e019eb69bacefef83d -->
# Proposal

Change: `dispute-end-review-round-delegation` · Date: 2026-12-15 · Owner: the project owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the line `dispute-end-review-round-delegation`
of `openspec/roadmaps/coordinator.md`; [release.md](release.md); ADR 0044 decisions 6 and 7).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-5). Plan base: the
branch at `800ff704`, opened on `main` at `0935ed3a` (train 151). No fetch was made for this plan.

## Why

A conducted run never applies a `review-round` delegation of `openspec/standing-answers.md` to the end
of `stop-review-deadlock`, and no document says so. `helperEnd` of `plugins/openspec/hooks/roadmap-loop.mjs`
looks the delegation up by the end's gate. The end `waiting-review-dispute` has gate `dispute`
(`GATE_OF_WHY` of `change-loop.mjs`), and `readStandingAnswers` reads only the gates of `GATE_IDS`, which
holds `review-round` and no `dispute`. The owner's standing word chooses this side: a dispute is never
delegated. The rule is written down and pinned so that a later edit of either table fails a test.

## What Changes

- `docs/openspec-flow.md`: one new short paragraph, `**A dispute is never delegated.**`, right after the
  "Where you answer" paragraph of the roadmap section. No existing line is edited.
- `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`: four new tests. A `waiting-review-dispute`
  end is held for the owner when a `review-round` delegation stands. A `- dispute:` delegation line is
  not read. `request --gate review-round` still takes the delegation. A pin that neither gate table can
  join the two gates.
- `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: one new test that pins the new paragraph, its
  place and its words.
- No behaviour changes: `helperEnd`, `readStandingAnswers`, `GATE_OF_WHY`, `GATE_IDS`,
  `openspec/standing-answers.md` and ADR 0044 are not edited. `scripts/test-map.json` is not edited
  (tasks.md H-4).

Non-goals: mapping `dispute` to `review-round`, adding `dispute` to `GATE_IDS`, ADR 0044 decision 7 (the
request file of a delegated dispute), and the roadmap line `item-sessions-other-machines`, which is left
open and unticked.

## Acceptance criteria

- AC-1 `doc-states-rule`: `docs/openspec-flow.md` says in one short paragraph that a dispute is never delegated: an end of `stop-review-deadlock` is always a line for the owner, `## Delegations` names no `dispute` gate and a `review-round` delegation is not applied to it.
- AC-2 `dispute-end-not-delegated`: `helperEnd` on a `waiting-review-dispute` end, with the standing answers read from a file whose `## Delegations` names `review-round`, records the `owner` hold and one owner line of gate `dispute`, and the printed end has no `delegated` field.
- AC-3 `dispute-line-not-read`: a `- dispute: delegated to <who>: "<quote>"` line under `## Delegations` is not read as a delegation (`readStandingAnswers` gives none for it), and the same end is still held for the owner.
- AC-4 `review-round-request-still-delegated`: `request --gate review-round` with the `review-round` delegation present still gives the `delegated` hold and `delegated: true`, and an `approval` end with an `approval` delegation still delegates.
- AC-5 `no-behaviour-change`: no behaviour changes in the loops: `helperEnd`, `readStandingAnswers`, `GATE_OF_WHY` and `GATE_IDS` are not edited.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The behaviour is already the base's, and it is already a requirement: `roadmap-conductor`'s
"Every owner wait's gate can be asked as a request" says a gate no delegation may name is a line for the
owner, whatever the standing answers say. This change documents the rule and pins it with tests, so
`.openspec.yaml` sets `skip_specs: true` and no spec delta is written.

## Impact

- `docs/` (no pack): one paragraph of `docs/openspec-flow.md`. A sibling change edits two other lines of
  that file. This change adds lines between two existing paragraphs and edits none, so the two edits do
  not touch the same lines.
- devkit-openspec (`plugins/openspec/`): tests only, in two existing test files. No hook, skill or
  agent changes, so no pack is released (`release.md`: `packs: []`).
- Readers of the rule: none today. The texts that state nearby rules agree with it and are not edited:
  the "Where you answer" paragraph, the `roadmap-conductor` requirement above, ADR 0044 decision 6 ("a
  review round past its ceiling ... unless delegated", which the `review-round` delegation still serves
  through a request of that gate), the comment above `REQUEST_GATE_IDS` in `request-file.mjs`, and the
  drive's end row of `plugins/openspec/skills/devkit/SKILL.md` (a request is written with the end's own
  gate). No test reads the "Where you answer" paragraph (tasks.md H-3).
- Decisions cited: ADR 0044 decisions 6 and 7 (kept, not amended); ADR 0034 (the release note); ADR 0036
  (the `--own-files` gate). No ADR is written or amended: the change records a rule the code already
  holds and the owner chose, and decides nothing new.
- Dependencies: `conductor-owner-line-by-hand-request` (archived 2026-12-13; it added `dispute` to the
  request gates and found this gap). Open decisions inherited: none. The follow-up of ADR 0044 decision 7
  stays with the owner.
