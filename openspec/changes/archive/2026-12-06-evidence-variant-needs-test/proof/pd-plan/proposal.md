# Proposal: label-kinds

- Change id: `label-kinds`
- Date: 2026-12-05
- Owner: Scratch
- PRD / tech spec: n/a

## Why

`label` in `src/label.mjs` returns `D` for a draft and `?` for everything else, so a published item has no label of its own.

## What Changes

- `label('published')` returns `P`.
- `label('draft')` still returns `D`.
- Add a test file that proves both kinds.

## Non-goals

- No new kinds besides `published`.
- No change to what `label` returns for an unknown kind. It stays `?`.
- No change to the export name or signature: `label(kind)`.

## Affected capabilities

None formally. The repo has no capability specs, so this change has no spec delta.

## Impact per surface

- `src/` (the only surface): `src/label.mjs` changes and `src/label.test.mjs` is added.

## Dependencies

None.

## Acceptance criteria

- AC-1: label gives D for a draft or P for a published item.

## Exit criteria

- `node --test` exits 0 from the repo root (the check command in `CLAUDE.md`), and it runs the tests listed in [design.md](design.md#test-table).

## Decisions cited

None. The repo has no ADRs.

## Open decisions inherited

None. The repo keeps no open-decisions log.
