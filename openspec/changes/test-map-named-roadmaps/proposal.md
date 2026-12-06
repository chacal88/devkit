<!-- devkit-stage proposal result=passed attempt=1 commit=20996c7bd8ee8b4b2528da11686e2acd0bac2b27 -->
# Proposal

Change: `test-map-named-roadmaps` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/suite.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-6). Plan base: the branch at `20996c7b`, opened on `main` at `0c9f6b57` (train 64); the local
`origin/main` was merged at `5cd90fd8` (train 66) before the final verify: that merge changes only one
line of `scripts/test-map.json` (`deliver-check-records.test.mjs`, from `evidence-variant-needs-test`),
and not `plugins/openspec/hooks/roadmap-named.test.mjs`, the template or its four readers, which a new
search of the suite confirmed.

## Why

`scripts/test-map.json` has no key that covers `plugins/openspec/skills/devkit/templates/config.yaml`,
so rule S7 of `selectTests` (`scripts/test-suite.mjs`) makes `node scripts/test-suite.mjs --own-files`
select the whole suite for any change that edits the template (multi-roadmaps' gate runs, 2026-11-29:
about 20 minutes instead of a selection). And `plugins/openspec/hooks/roadmap-named.test.mjs` sits in
the map's `slow` list and in no `direct` entry, a tier chosen when it was added and never measured
against fast-suite's 120 s bound (ADR 0037); its times in recorded whole-suite runs range from 96 s to
148 s, so only a measure of the file alone, on a machine under its core count, can place it.

## What Changes

- `scripts/test-map.json`, `files`: a new exact key `plugins/openspec/skills/devkit/templates/config.yaml`
  listing the four suite tests that read the template from the checkout:
  `plugins/openspec/hooks/deliver-check-cli.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `plugins/openspec/skills/devkit/scripts/github-setup.test.mjs` and
  `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs`.
- `scripts/test-map.json`, `direct`: a new entry for the same key with the same four tests, so the
  direct tier (ADR 0037 decision 5) selects them too.
- `roadmap-named.test.mjs`, placed by one measure of the file alone (`proof/roadmap-named-alone-idle.txt`,
  taken while the machine's one-minute load is under its core count):
  - at 120 s or less: it leaves `slow`, and joins the `direct` entries of the six exact script keys
    whose `files` list it and that have a `direct` entry (`change-loop.mjs`, `deliver-check.mjs`,
    `delivery-row.mjs`, `guard.mjs`, `roadmap-loop.mjs`, `status-line.mjs`, all under
    `plugins/openspec/hooks/`); the line-2 header comment of the test file, which says it is a slow
    file of the map, is corrected in the same commit;
  - above 120 s: no map data changes, and the measure is the evidence.
- `plugins/openspec/hooks/test-suite.test.mjs`: one new test per rule (the template's selection in
  both tiers; the placement of `roadmap-named.test.mjs` by its measure), and the existing test
  `fast-suite AC-8 the repository's map gives each hook script its direct entry` learns the template's
  `direct` entry (and, when the file moves, its six new `direct` links).
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals: splitting `roadmap-named.test.mjs`; mapping other templates or skill files (the roadmap
line `test-map-skill-files`); any change to `selectTests`, `mapProblems` or any other code of
`scripts/test-suite.mjs`; a whole-suite run; re-measuring the minutes `CLAUDE.md`, `CONTRIBUTING.md`
and `docs/openspec-flow.md` state for the gates.

## Acceptance criteria

- AC-1: `selectTests` for the own path `plugins/openspec/skills/devkit/templates/config.yaml` gives `kind: files` with exactly the four reader tests, in the full tier and in the direct tier, never `kind: whole`.
- AC-2: `scripts/test-map.json` passes `mapProblems` (M1 to M8) with the new `files` and `direct` entries.
- AC-3: `roadmap-named.test.mjs` is placed by its measured time alone: at 120 s or less it is out of `slow` and listed in the `direct` entries of the exact script keys that name it; above that it stays in `slow`, and either way a test pins the placement.
- AC-4: `node scripts/test-suite.mjs --own-files` and `--own-files --direct` on a change touching only the template select the four tests and no more.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the change edits the data of the test map and the map's own tests; no requirement of
`openspec/specs/test-suite/spec.md` (or any other spec) names the map's entries, and the selection
rules S1 to S8 and the checks M1 to M8 do not change. The change sets `skip_specs: true` in its
`.openspec.yaml`.

## Impact

- Surfaces: the repository's test tooling only. `scripts/test-map.json` (data) and
  `plugins/openspec/hooks/test-suite.test.mjs` (tests); in the move branch of AC-3, one comment line of
  `plugins/openspec/hooks/roadmap-named.test.mjs`. No hook, skill, agent, schema, template or manifest
  changes; no pack is released.
- Behaviour of the gates: a change that edits the devkit template selects four test files instead of
  the whole suite, in both tiers. In the move branch, a change on one of the six scripts selects
  `roadmap-named.test.mjs` in the direct tier too (one more file of at most 120 s), and a change on a
  shared helper it uses (`plugins/openspec/hooks/test-fixtures.mjs`, `plugins/openspec/hooks/test-tmp.mjs`,
  `scripts/git-fake.mjs`) selects it through rule S3, which skips `slow` files.
- This change's own gates: its own files map to `plugins/openspec/hooks/test-suite.test.mjs` (by
  `scripts/test-map.json` and by S1) and to the four `scanners` (`git-seam.test.mjs`, `guard.test.mjs`,
  `test-suite.test.mjs`, `test-tmp.test.mjs`) by S8, in both tiers; in the move branch
  `roadmap-named.test.mjs` selects itself (S1).
- Dependencies: `multi-roadmaps` (archived 2026-11-29), which added the test file. Decisions cited:
  ADR 0036 (the selection and the map), ADR 0037 (the direct tier, decision 5, and the 120 s bound of
  fast-suite's AC-3), ADR 0041 (the gates run on the fake git), ADR 0034 (the release note).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
at each phase gate but the last, `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
green at the evidence gate, each with its own `pass` row; the AC-3 measure and the AC-4 probe saved
under `proof/`; `openspec validate test-map-named-roadmaps --type change --strict` passes.
