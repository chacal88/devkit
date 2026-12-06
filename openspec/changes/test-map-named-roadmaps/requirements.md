<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] test-map-named-roadmaps (after: multi-roadmaps) — found by multi-roadmaps' gate runs (2026-11-29): `scripts/test-map.json` has no entry for `plugins/openspec/skills/devkit/templates/config.yaml`, so `node scripts/test-suite.mjs --own-files` selected the whole suite for a change that touched it (about 20 minutes instead of a selection), and `plugins/openspec/hooks/roadmap-named.test.mjs` sits in the map's slow tier with its sources instead of the `direct` tier. Map the template to the tests that read it and decide the file's tier, with the map's own test.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
