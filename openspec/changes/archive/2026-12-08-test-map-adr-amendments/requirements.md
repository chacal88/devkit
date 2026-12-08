<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> test-map-adr-amendments (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): `node scripts/test-suite.mjs --own-files` did not select `plugins/openspec/hooks/roadmap-board.test.mjs` (T-21, the order of the `Amended by` lines of ADR 0017) for a change whose own files amend that ADR; it failed on the train head. Map an amended ADR to the tests that read its lines, in `scripts/test-map.json`, with a test that a change editing `docs/adr/0017-*.md` selects it.

## Assumptions

Grill: answered from the project's files by the coordinator, the owner's delegate (`openspec/roadmaps/train.md` line `test-map-adr-amendments`, `scripts/test-suite.mjs` selection rules S4 and S6, `scripts/test-map.json`, the tests that read ADR 0017); no question was left for the owner.

- The gap is rule S6 of `scripts/test-suite.mjs`: a `.md` file outside `plugins/` that no `files` key covers runs no test. `docs/adr/0017-a-change-state-is-derived-in-one-place.md` has no key, so an edit of its `Amended by` lines selects nothing, while `plugins/openspec/hooks/roadmap-board.test.mjs` (T-21, the order of those lines) reads it. `change-loop-remote-state-locate.test.mjs` also reads the ADR (its documents-follow case) but sits in `slow`, and the `test-map-hub-links` case of `test-suite.test.mjs` forbids a slow test under a document key, so it stays unlisted (the train's whole-suite run covers it).
- The fix is one key in `files` of `scripts/test-map.json`: `docs/adr/0017-a-change-state-is-derived-in-one-place.md` listing `roadmap-board.test.mjs`, the same form as the keys of ADR 0001 to 0003 and 0048.
- No `direct` entry changes: the `direct` tier is the narrow own-test tier of a script, and this key falls back to its `files` list under `--direct` (rule S4), so `DIRECT_ENTRIES` of `test-suite.test.mjs` stays as it is.
- Other ADRs that tests read stay out of this change; only the ADR the line names is mapped.
- The test uses the repository's map and a scratch own-file list, never an edit of a real ADR: no file under `docs/adr/` is edited, so the owner gate does not apply.
- No behaviour of the suite's selection changes. No spec delta, no version bump: `release.md` carries the release (ADR 0034).

## Acceptance criteria

- AC-1: `scripts/test-map.json` lists, under `files["docs/adr/0017-a-change-state-is-derived-in-one-place.md"]`, `plugins/openspec/hooks/roadmap-board.test.mjs` (and no slow test).
- AC-2: a case of `plugins/openspec/hooks/test-suite.test.mjs` selects, with the repository's map, for the own path `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, that test, in the full tier and in the `direct` tier.
- AC-3: the same case fails on the map without that key (the own path selects no test).
- AC-4: no behaviour of `scripts/test-suite.mjs` changes; the existing cases pass unedited.

## Out of scope

- Mapping any other ADR.
- Any edit under `docs/adr/`, any change of rule S6 or of the `direct` tier.
