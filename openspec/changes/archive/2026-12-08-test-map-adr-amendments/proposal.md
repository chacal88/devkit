<!-- devkit-stage proposal result=passed attempt=1 commit=1327c7ab9366248f76aad9f8e09542927eb6cb88 -->
# Proposal

Change: `test-map-adr-amendments` · Date: 2026-12-07 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(`requirements.md`, roadmap line `test-map-adr-amendments` of `openspec/roadmaps/train.md`).

## Why

`node scripts/test-suite.mjs --own-files` selects no test for an edit of
`docs/adr/0017-a-change-state-is-derived-in-one-place.md`: no `files` key of `scripts/test-map.json`
covers it, so rule S6 of `scripts/test-suite.mjs` (a `.md` file outside `plugins/`) runs nothing. Yet
case T-21 of `plugins/openspec/hooks/roadmap-board.test.mjs` reads that ADR's `Amended by` lines, so a
change that amends ADR 0017 left T-21 to the train, where it failed on the train head
(found by push-after-refused-commit, 2026-12-06). This is the review trigger of ADR 0036: a train went
red on a test the map should have selected.

## What Changes

- `scripts/test-map.json`: one new exact key in `files`,
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, listing
  `plugins/openspec/hooks/roadmap-board.test.mjs`, in sorted position (between the keys of ADR 0010 and
  ADR 0021), in the form of the keys of ADR 0001 to 0003 and 0048. No `direct` entry: under `--direct`
  the key's `files` list is what the path selects (rule S4, ADR 0037 decision 5).
- `plugins/openspec/hooks/test-suite.test.mjs`: one new case that, with the repository's map and the
  existing `realSelection` helper, selects `roadmap-board.test.mjs` for that own path in the full and in
  the direct tier, and selects no test on the same map without the key.
- No code of `scripts/test-suite.mjs` changes; no existing case is edited; no file under `docs/adr/` is
  edited.

Non-goals: mapping any other ADR; any change of rule S6, of the `direct` tier or of the slow list;
listing `change-loop-remote-state-locate.test.mjs` (it also reads ADR 0017, but it is in `slow`, and the
`test-map-hub-links` case forbids a slow test under a document key; the train's whole suite covers it).

## Acceptance criteria

- AC-1: `scripts/test-map.json` lists, under `files["docs/adr/0017-a-change-state-is-derived-in-one-place.md"]`, `plugins/openspec/hooks/roadmap-board.test.mjs` (and no slow test).
- AC-2: a case of `plugins/openspec/hooks/test-suite.test.mjs` selects, with the repository's map, for the own path `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, that test, in the full tier and in the `direct` tier.
- AC-3: the same case fails on the map without that key (the own path selects no test).
- AC-4: no behaviour of `scripts/test-suite.mjs` changes; the existing cases pass unedited.

## Capabilities

### New Capabilities

### Modified Capabilities

None: the change adds a map entry and a test; no spec-level behaviour changes, so `.openspec.yaml` sets
`skip_specs: true`.

## Impact

- Repository tooling only: `scripts/test-map.json` (data) and `plugins/openspec/hooks/test-suite.test.mjs`
  (one case). No pack's behaviour changes: `release.md` says `packs: []` (ADR 0034).
- A later change whose own files include ADR 0017 runs `roadmap-board.test.mjs` at its gates instead of
  no test.
- Dependencies: push-after-refused-commit, merged (ADR 0048 and its map key are on `main`).
- Exit criteria: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` green;
  `openspec validate test-map-adr-amendments --type change --strict` passes.
- Decisions cited: ADR 0036 (the map and its selection rules, decision 2 and the review trigger),
  ADR 0037 decision 5 (the direct tier), ADR 0050 (a deleted own path; not touched here), ADR 0034 (the
  release at merge), ADR 0017 (the document mapped, read only).
- Open decisions inherited: none.
