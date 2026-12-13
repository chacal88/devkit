<!-- devkit-stage proposal result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
# Proposal

Change: `unsent-order-redo` · Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to
H-6) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`requirements.md`,
`release.md`, ADR 0044, ADR 0054). Plan base: `b2483400` on `main` `9e941496`.

## Why

Three small defects of a roadmap run of item sessions, grouped by area on the owner's decision of
2026-12-13. An order `conduct` recorded and the run's session never sent is never given again, and
`wakeDue` gives it no wake-up either, so the item waits for ever (line `unsent-order-redo`). `conduct`
orders, wakes, and `item-turn` claims, an open line whose next step this checkout cannot read, while
the board shows it blocked (line `item-claim-skips-unreadable-line`). And a `review-round` delegation
of `openspec/standing-answers.md` never applies to `stop-review-deadlock`, whose gate id is `dispute`
(line `dispute-end-review-round-delegation`).

## What Changes

- `plugins/openspec/hooks/run-file.mjs`: one module helper holds the 30-minute bound `wakeDue` already
  applies (`WAKE_REDO_MS`, an unparseable time counting as past it), and `orderReady` uses it too: an
  id whose order is not taken up (`claimedAt` null), went to the item's current session and is past
  the bound on `order.at` is ready again under every condition of a first order, its own entry taking
  no place from it. `orderReady` and `wakeDue` also skip an id for which the optional `readError`
  fact, consulted after every cheaper check (the place count included), returns an error.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `conductCmd` gives its facts a memoized `readError`
  that calls `readAction` only for an id whose change is open in the clone, and prints one
  `roadmap-blocked` line (`why: unreadable`, the key and words the tick and the board already use)
  for each id it found unreadable. `itemTurnCmd` answers `{ wait: 'unreadable', reply }` and writes
  nothing for such a line, unless the session holds the item's live claim. `conductCmd` already
  rewrites `orders[id]` and prints the `order` action for every id `orderReady` returns: no output
  field and no message key is added.
- `plugins/openspec/hooks/standing-answers.mjs`: one exported helper `delegationOf(standing, gate)`
  reads the `review-round` delegation for the gate `dispute`, and any other gate by its own name.
  `helperEnd` and `requestCmd` in `roadmap-loop.mjs` call it in place of their own lookup. The gate id
  of the hold, of the request and of `record-delegated` stays `dispute`; `GATE_IDS` is unchanged.
- The `stop-review-deadlock` row of `plugins/openspec/skills/ship-change/SKILL.md` and `## Owner
  gates` of `plugins/openspec/skills/devkit/SKILL.md` gain the delegated case: in a conducted run's
  sweep, after `record-delegated` of the gate `dispute`, the run's session runs `change-loop.mjs
  declare <id> review-round --stdin words` with the printed words, never in the drive that reached
  the deadlock. `docs/openspec-flow.md` says the same where it says only the owner authorizes a round.
- No ADR, no new verb, message key, output field, run-file field or test file.

Non-goals: a `pr-decision` delegation against an end of gate `decision`; the blocked `ceiling` end of
the review stage (a `decision` line, as today); the `tick` verb and its tests
(`tick-leftover-code-removal`); any edit of `openspec/standing-answers.md`; the refusal text of
`declareViolation` in `guard.mjs`, whose rule (a subagent never runs `declare`) is unchanged.

## Acceptance criteria

- AC-1 `unsent-order-given-again` — a `conduct` 30 minutes or more after an order no session claimed gives the same order again and records its time; a `conduct` under 30 minutes gives none.
- AC-2 `unreadable-line-not-ordered` — `conduct` gives an open line whose next step this checkout cannot read no order and no wake-up, prints why, and orders the next ready line.
- AC-3 `unreadable-line-not-claimed` — `item-turn` of such a line answers that it waits and why, and writes no claim.
- AC-4 `delegated-review-dispute` — with a `review-round` delegation, a drive that ends `stop-review-deadlock` holds the item `delegated`, its `request` keeps that hold and writes no request file, and `record-delegated` prints the delegated words; with no delegation the owner's line is as before.

Exit criteria (tasks.md gates, each command its own `evidence.md` row):
`env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --direct --concurrency=3` (phase 1),
`env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence gate),
`python3 scripts/check.py` and `openspec validate unsent-order-redo --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "The run's session orders each item once, when it is ready"
  points to the order given again (its scenario "Ordered once" gains "less than 30 minutes ago"); three
  requirements are added: an order no session took up is given again after 30 minutes; a line this
  checkout cannot read is neither ordered, woken nor claimed; a `review-round` delegation answers a
  review's dispute. "An ordered session claims its item only when nothing holds it back" and "A
  delegated gate is recorded with the quoted standing answer" stay true as written (the first lists
  conditions a claim needs, the added requirement names one more; the second's 500-character
  description is full) and are not edited.
- `change-coordination`: the requirement "The owner authorizes one more review round after the limit"
  gains the delegated round of a conducted run's sweep; its scenario "The authorized round failed
  too" names it, and one scenario is added.

## Impact

- devkit-openspec (`plugins/openspec/`): `run-file.mjs`, `roadmap-loop.mjs`, `standing-answers.mjs`,
  the two skills; tests added to `roadmap-loop-sessions.test.mjs`, `roadmap-loop-conductor.test.mjs`,
  `standing-answers.test.mjs` and `change-loop-declared-rounds.test.mjs`. Released as a patch
  (`release.md`). `docs/openspec-flow.md`: two sentences. No test file is added or moved, so
  `scripts/test-map.json` is not edited. Other packs: none.
- Decisions cited: ADR 0032 decision 3 (a third round needs the owner's own typed message), read with
  the later ADR 0044 decision 6 (a review round past its ceiling is the owner's line "unless
  delegated"; a gate file is written by a conductor session, "never in a helper's drive"), kept. ADR
  0054 decision 4 says "an item is ordered at most once"; this change sends the same recorded order
  again, as requirements.md decides. The coordinator confirmed at the plan approval that this is the same order
  (one record per item) and does not reverse decision 4; the ADR's words are not amended.
- Dependencies: unsent-wake-redo, tick-skips-unreadable-line and conductor-owner-line-by-hand-request,
  all archived. Overlap: `tick-leftover-code-removal` (open) deletes the tick code in
  `roadmap-loop.mjs` and its tests; this change edits neither (H-6 names the order to agree).
  Open decisions inherited: none.
