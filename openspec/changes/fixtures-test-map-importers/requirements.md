<!-- devkit-stage requirements result=passed attempt=1 commit=fd1126fcb5a2c22725fe63f56e2af2e0507c144d -->
# Requirements

## Request

> - [ ] fixtures-test-map-importers (after: board-survives-unreadable-line) — review nit of board-survives-unreadable-line (2026-12-06): the test-map entry of plugins/openspec/hooks/roadmap-loop-fixtures.mjs lists neither roadmap-board.test.mjs nor roadmap-loop-conductor.test.mjs, so a change to the fixtures does not select them; add both importers to the entry.

## Assumptions

<!-- Settled from the files; no owner question. The coordinator's go of 2026-12-12 asks whether the line is better done by widening the guard of split-parts-guard-reach. -->
- The line is done by widening: the two named importers are two of 16 entries that 7 fixtures keys of `scripts/test-map.json` miss today, and split-parts-guard-reach left the keys outside the split families to a follow-up (its requirements, "The guard stays on the split families").
- A fixtures module is a `plugins/openspec/hooks/*-fixtures.mjs` file that is no key of `shared` in the map (`test-fixtures.mjs` is shared and selected by rule S3); no other suite folder holds one.
- A test uses a fixtures module when it imports it, or imports a fixtures module that does: the closure of `sharedUses` in `scripts/test-suite.mjs`, read as it is.
- The new rule is a floor: a key must list every test of the closure and may list more. The exact rule of the split families stays as it is.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: a change whose only own file is `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` selects `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs`.
- AC-2: every test file that imports a fixtures module, directly or through another fixtures module, is listed in that module's key.
- AC-3: the guard fails, naming the key and the test, for a fixtures module with no key or with a key that misses an importer, and passes a key that lists more than its importers.

## Out of scope

- `scripts/test-suite.mjs`, every fixtures module, every test file but `guard.test.mjs`.
- Removing an entry from any key; the `direct` entries and the `slow` list.
- The live readers of the split-part guard outside the split families.
