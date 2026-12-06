<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] test-map-named-roadmaps (after: multi-roadmaps) — found by multi-roadmaps' gate runs (2026-11-29): `scripts/test-map.json` has no entry for `plugins/openspec/skills/devkit/templates/config.yaml`, so `node scripts/test-suite.mjs --own-files` selected the whole suite for a change that touched it (about 20 minutes instead of a selection), and `plugins/openspec/hooks/roadmap-named.test.mjs` sits in the map's slow tier with its sources instead of the `direct` tier. Map the template to the tests that read it and decide the file's tier, with the map's own test.

## Classification

- domain: test tooling; type: fix; flags: none (no screen, no new contract, no ADR).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- `scripts/test-map.json` gets the exact `files` key `plugins/openspec/skills/devkit/templates/config.yaml`, listing the tests that read that template: `plugins/openspec/hooks/deliver-check-cli.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/skills/devkit/scripts/github-setup.test.mjs`, `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs` (each reads the file by path, found by search of the suite). (the coordinator's answer to question 1, 2026-12-06)
- The same key gets a `direct` entry with the same four tests, none of them slow. (answer to question 2)
- `plugins/openspec/hooks/roadmap-named.test.mjs` is run alone and measured; at 120 s or less (the limit of fast-suite) it leaves `slow` and is named by the `direct` entry of the exact script keys whose `files` list it and that are scripts (not folder keys); above 120 s it stays in `slow` and the measure is recorded in `evidence.md`. (answer to question 3)
- The coordinator answered all three questions "as you recommend" on 2026-12-06 (the owner delegates the routine; no screen, ADR or script change is involved).
- The map's own test (`plugins/openspec/hooks/test-suite.test.mjs`) gets one test per rule: the template selects exactly the four tests in the full and the direct tier and not the whole suite; the moved test, when it moves, is selected in the direct tier by the keys that name it.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `selectTests` for the own path `plugins/openspec/skills/devkit/templates/config.yaml` gives `kind: files` with exactly the four reader tests, in the full tier and in the direct tier, never `kind: whole`.
- AC-2: `scripts/test-map.json` passes `mapProblems` (M1 to M8) with the new `files` and `direct` entries.
- AC-3: `roadmap-named.test.mjs` is placed by its measured time alone: at 120 s or less it is out of `slow` and listed in the `direct` entries of the exact script keys that name it; above that it stays in `slow`, and either way a test pins the placement.
- AC-4: `node scripts/test-suite.mjs --own-files` and `--own-files --direct` on a change touching only the template select the four tests and no more.

## Answered by triage

1. [scope] Which tests read the template? → the four above, found by searching the suite for the template's path (source: `plugins/openspec/hooks/guard.test.mjs:1651`, `plugins/openspec/skills/devkit/scripts/github-setup.test.mjs:347`, `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs:19`, `plugins/openspec/hooks/deliver-check-cli.test.mjs:610`).

## Questions asked

1. Exact `files` key for the template? Recommended yes. Answer: as recommended (coordinator, 2026-12-06).
2. Tier of the template: `direct` with the same four tests? Recommended yes. Answer: as recommended.
3. `roadmap-named.test.mjs`: measure alone, move to `direct` at 120 s or less, else keep in `slow`? Recommended yes. Answer: as recommended.

## Escalations

- None: the answers stay inside the roadmap line and `devkit-lite`.

## Out of scope

- Splitting `roadmap-named.test.mjs`; mapping other templates or skill files (`test-map-skill-files` is its own line); any change to `selectTests`.
