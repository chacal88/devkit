<!-- devkit-stage proposal result=passed attempt=1 commit=65c0d0ca9ffd6bf79d631cea4a6b1b831c321795 -->
# Proposal

Change: `split-parts-guard-reach` · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/suite.md`; the
review of `split-parts-loose-ends`, `openspec/changes/archive/2026-12-06-split-parts-loose-ends/`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-7). Plan base: the branch at `65c0d0ca`, opened on `main` at `719ab3d5` (train 123); no fetch
was made for this plan.

## Why

The review of `split-parts-loose-ends` (2026-12-06) left two non-blocking nits on its two guards in
`plugins/openspec/hooks/guard.test.mjs`. First, a change that edits only `scripts/test-map.json` does
not select `guard.test.mjs`, so a wrong fixtures key is caught only at the train. Second, both guards
work from hand-kept lists: the four fixtures modules (`SPLIT_FIXTURES`), the part names (`SPLIT_PART`),
the literal `from './<module>'` import needle and two read forms of a live document (`LIVE_READ`). A
new family, a double-quoted or dynamic import, or a new root or reader name passes without a word.

## What Changes

- `scripts/test-map.json`: the list of the key `scripts/test-map.json` gains
  `plugins/openspec/hooks/guard.test.mjs`, placed first in byte order. That is one added line and no
  other map edit (H-1). `guard.test.mjs` is not in `slow`, so the hub-links rule (a document key
  lists no slow test) still holds.
- `plugins/openspec/hooks/guard.test.mjs`, the two tests `split-parts-loose-ends AC-3 fixtures keys`
  and `split-parts-loose-ends AC-4 live readers` (names unchanged). Their hand lists `SPLIT_FIXTURES`,
  `SPLIT_PART` and `LIVE_READ` are removed. In their place come eight pure derivation helpers over given
  names and texts (H-2 to H-4):
  - the families are the `change-loop-<family>-fixtures.mjs` files on disk, and their parts are the
    `change-loop-<family>(-<topic>)?.test.mjs` files;
  - a test imports a module when one of its relative specifiers (in `from`, a bare `import` or
    `import()`, either quote) resolves to that module;
  - a live read is a call that names `openspec/roadmap.md`, `openspec/config.yaml` or `docs/adr`, as
    segments or as one slash path, through a root constant or a reader function declared in the part
    or in a fixtures module it imports.

  The existing negative mutants of both tests are kept. Sixteen tests are added (H-5): fifteen pin the
  helpers on fixed input, one per guard condition, each with a positive and a negative case, and one
  is a data pin of the map entry.
- `.openspec.yaml` of the change sets `skip_specs: true`; `release.md` states `packs: []`.

Measured at the plan base with a scratch copy of the helpers (H-6): the derived families are
`compozy`, `declared`, `remote` and `remote-state`, and each one's map key already lists exactly its
importers. The derived live readers are `change-loop-compozy`, `change-loop-declared-ends`,
`change-loop-remote-state-budget` and `change-loop-remote-state-locate` (`.test.mjs`), all four
already in `devkit.delivery.live`. So neither `openspec/config.yaml` nor any other map key needs an
edit.

Non-goals: no edit of `scripts/test-suite.mjs`, `openspec/config.yaml`, any fixtures module or any other
test file; no new test file. Fixtures keys outside the split families (`change-loop-fixtures.mjs`,
`deliver-check-fixtures.mjs` and others, whose keys miss importers today) and live readers outside the
families are a follow-up, as `requirements.md` states.

## Acceptance criteria

- AC-1: a change whose only own file is `scripts/test-map.json` selects `plugins/openspec/hooks/guard.test.mjs`.
- AC-2: the fixtures-key guard finds the split families from the files on disk, so a new family module with no key, or with a wrong key, fails the test.
- AC-3: the guard sees an import of a fixtures module in any quote and import form.
- AC-4: the live-reader guard finds the parts from the same families, and finds a live read through any root constant or reader function declared in the part or in a fixtures module it imports, in either path form.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds one test map entry and changes and adds repository guard tests. No behaviour of
a hook, skill, agent or script changes (the `test-suite` spec's selection rules are used as they
stand), so the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `scripts/test-map.json` (one line) and `plugins/openspec/hooks/guard.test.mjs` (suite
  `guard`). No hook, skill, agent, schema, manifest or document changes.
- Tests: the full `--own-files` tier and its direct tier both select seven files. They are
  `guard.test.mjs`, the three the map key already lists (`test-map-documents.test.mjs`,
  `test-map-skills.test.mjs`, `test-suite.test.mjs`) and the scanners rule S8 adds for an edited test
  file (`git-seam.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`). This was
  computed with the runner's own `selectTests` on the planned map (H-6).
- Dependencies: `split-parts-loose-ends` (archived 2026-12-06, on the base). Decisions cited: ADR 0026
  (one process per test file), ADR 0034 (the release note), ADR 0036 (the map and `--own-files`),
  ADR 0037 decision 5 (the direct tier and the scanners), ADR 0041 (the fake git by default), ADR 0044
  decision 13 (the live-document test files of `delivery.live`), ADR 0052 (the short script's plan
  approval).
- Open decisions inherited: none.

Exit criteria: the evidence gate `node scripts/test-suite.mjs --own-files --concurrency=3` and
`python3 scripts/check.py` green, each its own `pass` row in `evidence.md`. `guard.test.mjs` is run
alone before and after the edit, with its counts saved under `proof/`. `openspec validate
split-parts-guard-reach --type change --strict` passes.
