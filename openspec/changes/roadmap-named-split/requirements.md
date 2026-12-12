<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> roadmap-named-split (after: test-map-named-roadmaps) — found by test-map-named-roadmaps' retro (2026-12-06): `plugins/openspec/hooks/roadmap-named.test.mjs` runs 172.8 s alone, above the 120 s per-file bound of ADR 0037, so it stays in the map's `slow` tier; split it by topic into parts under 120 s, move the parts to the `direct` tier and drop the test that pins the file in `slow`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
