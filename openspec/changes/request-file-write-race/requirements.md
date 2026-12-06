<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> request-file-write-race (after: helper-conductor) — found by helper-conductor's review round 1 (2026-11-30): `writeAnswer` checked `existsSync` then wrote, and was fixed at `e00f608c` with an exclusive `wx` create; `writeRequest` (`plugins/openspec/hooks/request-file.mjs`) still takes the next number from the folder's listing and writes `<n>-<gate>.md` with a plain `writeFileSync`, so two writers (two ticks, or a tick and a typed session) can take the same number and the second overwrites the first. Create the file with `wx` and take the next number on `EEXIST`, with a two-process race test in `request-file.test.mjs` like the one `writeAnswer` has.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
