<!-- devkit-stage proposal result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
# Proposal

Change: `unsent-order-redo` · Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to
H-6) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`requirements.md`,
`release.md`, ADR 0044, ADR 0054). Plan base: `b2483400` on `main` `9e941496`.

## Why

Two small defects of a roadmap run of item sessions, grouped by area on the owner's decision of
2026-12-13. An order `conduct` recorded and the run's session never sent is never given again, and
`wakeDue` gives it no wake-up either, so the item waits for ever (line `unsent-order-redo`). And
`conduct` orders, wakes, and `item-turn` claims, an open line whose next step this checkout cannot
read, while the board shows it blocked (line `item-claim-skips-unreadable-line`).

## What Changes

- `plugins/openspec/hooks/run-file.mjs`: one module helper holds the 30-minute bound `wakeDue` already
  applies (`WAKE_REDO_MS`, an unparseable time counting as past it), and `orderReady` uses it too: an
  id whose order is not taken up (`claimedAt` null), went to the item's current session and is past
  the bound on `order.at` is ready again under every condition of a first order, its own entry taking
  no place from it. `orderReady` and `wakeDue` also skip an id for which the optional `readError`
  fact returns an error. It is consulted for a pending order, so that such a line takes no place, and
  for a candidate after every cheaper check.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `conductCmd` gives its facts a memoized `readError`
  that calls `readAction` only for an id whose change is open in the clone, and prints one
  `roadmap-blocked` line (`why: unreadable`, the key and words the tick and the board already use)
  for each id it found unreadable. `itemTurnCmd` answers `{ wait: 'unreadable', reply }` and writes
  nothing for such a line, unless the session holds the item's live claim. `conductCmd` already
  rewrites `orders[id]` and prints the `order` action for every id `orderReady` returns: no output
  field and no message key is added.
- `openspec/roadmaps/coordinator.md`: the line `dispute-end-review-round-delegation` stays open and
  gains one sentence: it needs the owner's decision on ADR 0044 decision 7.
- No ADR, no new verb, message key, output field, run-file field or test file.

Non-goals: a `review-round` delegation at `stop-review-deadlock` (gate `dispute`): a delegated
request that writes no file would reverse ADR 0044 decision 7; the `tick` verb and its tests
(`tick-leftover-code-removal`); any edit of `openspec/standing-answers.md`.

## Acceptance criteria

- AC-1 `unsent-order-given-again` — a `conduct` 30 minutes or more after an order no session claimed gives the same order again and records its time; a `conduct` under 30 minutes gives none.
- AC-2 `unreadable-line-not-ordered` — `conduct` gives an open line whose next step this checkout cannot read no order and no wake-up, prints why, and orders the next ready line.
- AC-3 `unreadable-line-not-claimed` — `item-turn` of such a line answers that it waits and why, and writes no claim.

Exit criteria (tasks.md gates, each command its own `evidence.md` row):
`env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --direct --concurrency=3` (phase 1),
`env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence gate),
`python3 scripts/check.py` and `openspec validate unsent-order-redo --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "The run's session orders each item once, when it is ready"
  points to the order given again (its scenario "Ordered once" gains "less than 30 minutes ago"); two
  requirements are added: an order no session took up is given again after 30 minutes; a line this
  checkout cannot read is neither ordered, woken nor claimed. "An ordered session claims its item
  only when nothing holds it back" stays true as written (it lists conditions a claim needs, the added
  requirement names one more) and is not edited.

## Impact

- devkit-openspec (`plugins/openspec/`): `run-file.mjs` and `roadmap-loop.mjs`; tests added to
  `roadmap-loop-sessions.test.mjs`. Released as a patch (`release.md`). No test file is added or
  moved and no test gains an import of another file, so `scripts/test-map.json` is not edited. Other
  packs: none.
- Decisions cited: ADR
  0054 decision 4 says "an item is ordered at most once"; this change sends the same recorded order
  again, as requirements.md decides. The coordinator confirmed at the plan approval that this is the same order
  (one record per item) and does not reverse decision 4; the ADR's words are not amended.
- Dependencies: unsent-wake-redo, tick-skips-unreadable-line and conductor-owner-line-by-hand-request,
  all archived. Overlap: `tick-leftover-code-removal` (open) deletes the tick code in
  `roadmap-loop.mjs` and its tests; this change edits neither (H-6 names the order to agree).
  Open decisions inherited: none.
