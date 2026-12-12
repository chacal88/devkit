<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] split-parts-guard-reach (after: split-parts-loose-ends) — review nits of split-parts-loose-ends (2026-12-06), none blocking: the fixtures-key guard of guard.test.mjs is not selected by a change that edits only scripts/test-map.json (make the map's own change select it), and both new guards detect by pattern and by hand-kept lists (the read forms of a live document, the literal import line, the fixtures modules and part names), so a new form or family is missed silently; derive the lists from the map and the files instead.

## Assumptions

<!-- Settled from the files; no owner question (the coordinator's go of 2026-12-12). -->
- The map edit is one entry: `files["scripts/test-map.json"]` of `scripts/test-map.json` gains `plugins/openspec/hooks/guard.test.mjs` (not in `slow`, so a document key may list it: test-map-hub-links).
- The families are the files `plugins/openspec/hooks/change-loop-<family>-fixtures.mjs` on disk (today compozy, declared, remote, remote-state); their parts are `change-loop-<family>(-<topic>)?.test.mjs`.
- A test imports a fixtures module when one of its relative import specifiers resolves to it, in any quote and in the `from`, bare `import` and `import()` forms.
- A live read names `openspec/roadmap.md`, `openspec/config.yaml` or `docs/adr` (ADR 0044 decision 13), as separate segments or one slash path, in a call that starts at a repository root: a root constant or a reader function, both found in the part and in the fixtures modules it imports, not listed by hand.
- The guard stays on the split families: the other fixtures keys (`change-loop-fixtures.mjs`, `deliver-check-fixtures.mjs` and others, whose keys miss importers today) and live readers outside the families are a follow-up, as in the non-goals of split-parts-loose-ends.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: a change whose only own file is `scripts/test-map.json` selects `plugins/openspec/hooks/guard.test.mjs`.
- AC-2: the fixtures-key guard finds the split families from the files on disk, so a new family module with no key, or with a wrong key, fails the test.
- AC-3: the guard sees an import of a fixtures module in any quote and import form.
- AC-4: the live-reader guard finds the parts from the same families, and finds a live read through any root constant or reader function declared in the part or in a fixtures module it imports, in either path form.

## Out of scope

- `scripts/test-suite.mjs`, `openspec/config.yaml`, any fixtures module, any other test file.
- Fixtures keys and live readers outside the split families.
