# Tasks: label-kinds

- Change id: `label-kinds`
- Date: 2026-12-05
- Owner: Scratch
- PRD / tech spec: n/a
- Design: [design.md](design.md)

## 1. Setup

- [ ] 1.1 Confirm `node --test` runs from the repo root with Node 18 or later. Check: `node --version`.

## 2. src

- [ ] 2.1 Write the tests first in `src/label.test.mjs`: `label gives D for a draft` (AC-1a), `label gives P for a published item` (AC-1b) and `label gives ? for an unknown kind` (regression guard), as listed in the design.md test table. Check: run `node --test` and expect it to fail, with only the AC-1b test failing. This is the red half, not a gate.
- [ ] 2.2 Add the `'published' -> 'P'` branch to `label` in `src/label.mjs`, keeping `'draft' -> 'D'` and the `'?'` fallback. Check: `node --test` exits 0 with all three tests passing.

## 3. Documentation

- [ ] 3.1 No user-facing docs exist to update. Confirm that `docs/changes/label-kinds/design.md`'s contract table matches the code. Check: compare the table with `src/label.mjs`.

## 4. Validation

- [ ] 4.1 Gate: `node --test` exits 0 from the repo root, and its output lists the two AC-1 tests (AC-1a, AC-1b) and the regression guard as passing.

## 5. Cleanup

- [ ] 5.1 No leftover debug output or skipped tests in `src/label.mjs` or `src/label.test.mjs`. Check: `git diff main -- src/` shows only the planned changes.
