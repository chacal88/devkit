<!-- devkit-stage requirements result=passed attempt=1 commit=02bff6cd645b71e7787a7af280150409db212050 -->
# Requirements

## Request

> roadmap-named-split (after: test-map-named-roadmaps) — found by test-map-named-roadmaps' retro (2026-12-06): `plugins/openspec/hooks/roadmap-named.test.mjs` runs 172.8 s alone, above the 120 s per-file bound of ADR 0037, so it stays in the map's `slow` tier; split it by topic into parts under 120 s, move the parts to the `direct` tier and drop the test that pins the file in `slow`.

Classification: domain=process type=feature flags=[] (confirmed)

## Assumptions

- Tests only move between files: no test is renamed and no test body or assertion changes; file headers and imports are adjusted.
- "Under 120 s" means each part run alone at a load below the core count, fake git, `--concurrency=3`, `TMPDIR=/var/tmp/d`, with the load before and after recorded as measured pairs; it is not an idle absolute number.
- In `scripts/test-map.json` a part takes the place of `plugins/openspec/hooks/roadmap-named.test.mjs` in a `files` list only when it uses that script; in the `direct` entries of `change-loop.mjs`, `deliver-check.mjs`, `delivery-row.mjs`, `guard.mjs`, `roadmap-loop.mjs`, `run-file.mjs` and `status-line.mjs` only the parts written for that script; no part is in `slow`.

## Acceptance criteria

- AC-1: `same-test-names` — the file is split by topic into several `*.test.mjs` parts, and the list of test names before and after is identical (same count, same names), saved under `openspec/changes/roadmap-named-split/proof/`.
- AC-2: `parts-under-bound` — each part runs in under 120 s alone at a load below the core count, with the measured time and load pairs saved under `proof/`.
- AC-3: `map-placement` — every part appears in `scripts/test-map.json`, none in `slow`, and each `direct` entry lists exactly the parts written for that script.
- AC-4: `pin-new-shape` — the pin `test-map-named-roadmaps AC-3` in `plugins/openspec/hooks/test-suite.test.mjs` is replaced by a pin of the new shape that also tests the kept entries of each narrowed entry; the plan names the invariant the old pin protects and its successor.

## Out of scope

- Any change of product code, of test behaviour or of `scripts/test-suite.mjs`.
- A spec delta or an ADR.

### Answered by triage

4. [scope] Is the pin test removed outright or replaced? → The roadmap line asks to drop it; the grill answer below replaces it with a pin of the new shape (source: `openspec/roadmaps/suite.md:29`)
5. [project rules] Which conventions of earlier splits apply? → Cut at section headings into `<name>-<part>.test.mjs` parts with shared helpers in a fixtures module, no test renamed, the map edited in the same commit, stated times measured after the last merge of the base (source: `CONTRIBUTING.md:62`)
6. [project rules] ADR or spec delta? → Neither: no requirement covers the file layout or map tiers, and splitting a long file is the standing procedure (source: `CONTRIBUTING.md:62`)

## Questions asked

Answered by the coordinator of this run on the owner's standing order.

1. [scope] May tests change or only move? → Only move; the plan proves it by the identical list of test names before and after.
2. [end effect] How is "under 120 s" proven? → Each part alone at load below the core count, pairs measured.
3. [end effect] Map placement and the pin? → Placement as proposed; the pin is replaced by a pin of the new shape, not merely removed, and the plan names its invariant.
