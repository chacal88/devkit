<!-- devkit-stage proposal result=passed attempt=1 commit=8c351e8491742c36d2bf72b7fa6c07bfdd660f20 -->
# Proposal

Change: `unsent-wake-redo` · Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to
H-5) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`requirements.md`,
`release.md`, ADR 0054). Plan base: `8c351e84` on `main` `5d51b1f9`.

## Why

`conduct` records a wake-up in the run file (`wakes.<id> = { at, key }`) before the run's session sends
it, and `wakeDue` in `plugins/openspec/hooks/run-file.mjs` gives a wake-up only when the item's state
key differs from the recorded one. A wake-up that was recorded but never sent (the session's turn ended
or was compacted between `conduct` and `SendMessage`) is therefore never given again while the state
stays the same, and the item's session waits for ever; roadmap-run-preopens-sessions' retro found it
on 2026-12-06 (line `unsent-wake-redo` of `openspec/roadmaps/coordinator.md`).

## What Changes

- `plugins/openspec/hooks/run-file.mjs`: a new exported constant `WAKE_REDO_MS` (30 minutes), beside
  `TRAIN_IDLE_MS` and `TRAIN_LOCK_STALE_MS`, and `wakeDue` gives an id whose wake-up is still due when
  its key differs from `wakes.<id>.key` (as today) or when `wakes.<id>.at` is `WAKE_REDO_MS` old or
  more, or does not parse as a time. Every other condition of `wakeDue` is unchanged.
- `plugins/openspec/hooks/roadmap-loop.mjs` is not edited: `conductCmd` (step 6, "the wake-ups")
  already rewrites `wakes[id] = { at: now, key }` for every id `wakeDue` returns and prints one `wake`
  action for each, so a repeat rewrites `at` and the next repeat waits 30 minutes more.
- `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: new tests on both sides of the bound, for
  the pure `wakeDue` and for a real `conduct` call (tasks.md H-3).
- The spec delta of `roadmap-conductor` (requirement "A message carries only an order or a wake-up")
  says when a wake-up is sent again and what ends the repeats.
- No new field, no sent mark, no count, no verb, no message key, no output field, no skill step, no
  timer and no ADR. The bound acts only on the run session's next `conduct` (ADR 0054 decision 7,
  "Nothing runs on a timer").

Non-goals: an order recorded in `orders.<id>` and never sent (a roadmap line written at the retro); a
send that errs, which `lost` already handles; a setting or environment variable for the bound.

## Acceptance criteria

- AC-1 `wake-printed-again-at-the-bound` — a `conduct` run 30 minutes or more after the recorded wake, with the item still due and the same key, prints the `wake` action again and rewrites `wakes.<id>.at`.
- AC-2 `nothing-before-the-bound` — a `conduct` run less than 30 minutes after the recorded wake, with the same key, prints no wake for that item and leaves `wakes.<id>` unchanged.
- AC-3 `changed-key-wakes-at-once` — a due item whose key differs from the recorded one is woken at once, whatever the age of the record.
- AC-4 `no-repeat-when-no-longer-due` — an item with a live claim, a hold that is not ready, no order, no open session, or already archived gets no wake, however old its record.

Exit criteria (tasks.md gates, each its own `evidence.md` row):
`env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3`,
`env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence gate,
under the coordinator's suite slot), `python3 scripts/check.py` and
`openspec validate unsent-wake-redo --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: requirement "A message carries only an order or a wake-up" — a wake-up is sent
  once per state and again on the run session's next call 30 minutes or more after the last recorded
  one while the state is unchanged and the wait still ended; the repeats end when the state changes or
  the wake-up is no longer due. Its three scenarios are kept under their names (the WHEN of "No
  second wake-up for the same state" gains "within 30 minutes"; strict validation refuses a renamed
  one) and four are added. The scenarios "A change that stopped with work left"
  and "A red train" of the same spec stay true (the woken session claims its item; a `blocked` hold is
  never ready) and are not edited.

## Impact

- devkit-openspec (`plugins/openspec/`): one constant and one condition in `run-file.mjs`; tests in
  `roadmap-loop-sessions.test.mjs`. Released as a patch (`release.md`).
- Other packs, `scripts/`, `docs/`: none. No test file is added or moved, so `scripts/test-map.json` is
  not edited. No doc states that a wake-up is sent only once (`grep -rn -i "wake" docs/*.md
  plugins/openspec/skills/devkit/SKILL.md` finds no such sentence), so no doc is edited.
- Decisions cited: ADR 0054 decision 4 (its "at most once" is the order's; a later message is a
  wake-up) and decision 7 ("Nothing runs on a timer"), both kept. No ADR is written or amended.
- Dependencies: roadmap-run-preopens-sessions (archived 2026-12-06), which built `wakes` and `wakeDue`.
  Open decisions inherited: none.
