# Release note

packs:
- devkit-openspec: patch

## A roadmap run gives an unsent order again, leaves a line it cannot read, and applies a review-round delegation to a review's dispute

- **devkit-openspec**: in a roadmap run of item sessions, `conduct` gives an item's order again when
  no session took it up 30 minutes or more after it was recorded (or its recorded time cannot be
  read), to the item's current session, while the item is still ready; the order's own record takes
  no place from it. An order the run's session recorded but did not send no longer leaves the item
  waiting for ever. Nothing runs on a timer.
- **devkit-openspec**: `conduct` gives an open line whose next step this checkout cannot read no
  order and no wake-up, says why with the board's own words, and orders the next ready line;
  `item-turn` of such a line waits, says why and writes nothing, unless its session already holds the
  item's live claim. A change not open yet is unaffected.
- **devkit-openspec**: a `review-round` delegation of `openspec/standing-answers.md` now applies to a
  `stop-review-deadlock` (gate `dispute`): the drive holds the item `delegated`, its request keeps the
  hold and writes no request file, and the run's session records one more round in its sweep with `change-loop.mjs declare
  <id> review-round` and the delegated words. With no delegation the deadlock is still the owner's
  line.
