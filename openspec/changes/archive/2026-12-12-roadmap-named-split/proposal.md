<!-- devkit-stage proposal result=passed attempt=1 commit=02bff6cd645b71e7787a7af280150409db212050 -->
# Proposal

Change: `roadmap-named-split` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), H-1 to H-11, because `devkit-lite` has no
design stage). Plan base: `d38f61f0` on `main`.

## Why

`plugins/openspec/hooks/roadmap-named.test.mjs` takes 172.8 s when it runs alone
(`openspec/changes/archive/2026-12-06-test-map-named-roadmaps/proof/roadmap-named-alone-idle.txt`, 283 tests, concurrency
3, load 6.77 then 4.39 on 8 cores). That is above the 120 s per-file bound of ADR 0037, so the file stays in the `slow`
tier of `scripts/test-map.json`. No phase gate (`--own-files --direct`) runs it, and the pin
`test-map-named-roadmaps AC-3` holds it there. If the file is split by topic into parts that each run well under the
bound, the parts can move to the `direct` entries of the scripts they are written for. No test is added, removed or
changed.

## What Changes

- The file is cut at its section headings into six parts in `plugins/openspec/hooks/`. Each part is expected to take
  at most 61 s alone, by the recorded per-test times (H-1, H-2):
  `roadmap-named.test.mjs` (kept name, base lines 28 to 531, 114 tests, 15.5 s),
  `roadmap-named-command.test.mjs` (532 to 1178, 128 tests, 45.1 s),
  `roadmap-named-status.test.mjs` (1179 to 1251, 8 tests, 16.2 s),
  `roadmap-named-status-runs.test.mjs` (1252 to 1324, 7 tests, 60.5 s),
  `roadmap-named-status-conducted.test.mjs` (1325 to 1363, 4 tests, 28.5 s) and
  `roadmap-named-readers.test.mjs` (1364 to the end, 23 tests, 6.5 s plus one test added after the recorded run).
  The D-12 section alone takes 105.2 s, so it is cut at its two inner invariant blocks. Each of those cuts gets a new
  heading line.
- The 15 helpers and constants that two or more parts use move, exported, to a new
  `plugins/openspec/hooks/roadmap-named-fixtures.mjs` (H-3). A helper that only one part uses moves with that part.
- `scripts/test-map.json` (H-5). `slow` drops the file. Each `files` list that named the file now names the parts that
  use its script. Each of the seven `direct` entries the requirements name lists exactly the parts written for its
  script; for `delivery-row.mjs` that is no part. The new fixtures module gets a key of its own. All of this lands in
  the same commit as the parts.
- `plugins/openspec/hooks/test-suite.test.mjs` (H-6 to H-8). The pin `test-map-named-roadmaps AC-3` is replaced by a pin
  of the new shape. That pin tests each placement decision from both sides: the parts a key keeps and the parts it
  leaves out. `KEPT_HUB_READERS` and `DIRECT_ENTRIES` name the new stems.
- A measurement can force an edit. If a part takes more than 90 s alone in task 1.4 (AC-2), it is cut again inside this
  change, at a heading or a new subheading between two tests. The parts, the fixtures key, the map, the pin's tables
  and `proof/` then change together (H-10).
- Nothing else changes: no product script, no test name or body, no `scripts/test-suite.mjs` (siblings
  `split-parts-guard-reach`, `plan-short-tmpdir` and `run-gate-saves-output` wait behind this change on it), no ADR,
  spec, skill, agent or document.

Non-goals: the hand-kept lists of `guard.test.mjs` (`SPLIT_FIXTURES`, the `split-parts-guard-reach` line); the gap where
`ship-change/SKILL.md` does not select `guard.test.mjs`, which reads it (H-5, a follow-up only); the runner and the
selection rules.

## Acceptance criteria

- AC-1: `same-test-names` — the file is split by topic into several `*.test.mjs` parts, and the list of test names before and after is identical (same count, same names), saved under `openspec/changes/roadmap-named-split/proof/`.
- AC-2: `parts-under-bound` — each part runs in under 120 s alone at a load below the core count, with the measured time and load pairs saved under `proof/`.
- AC-3: `map-placement` — every part appears in `scripts/test-map.json`, none in `slow`, and each `direct` entry lists exactly the parts written for that script.
- AC-4: `pin-new-shape` — the pin `test-map-named-roadmaps AC-3` in `plugins/openspec/hooks/test-suite.test.mjs` is replaced by a pin of the new shape that also tests the kept entries of each narrowed entry; the plan names the invariant the old pin protects and its successor.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Tests move between files, and the map that selects them is edited. No requirement changes, so `.openspec.yaml`
sets `skip_specs: true`.

## Impact

- Files: `roadmap-named.test.mjs` (kept, cut down), five new part files and the new `roadmap-named-fixtures.mjs`, all in
  `plugins/openspec/hooks/`; `scripts/test-map.json`; `plugins/openspec/hooks/test-suite.test.mjs`. The list of each
  file's functions, tables and test names is in `tasks.md`, H-11.
- Surfaces: the devkit-openspec test suite only (repository tests). Packs: none released (`release.md`, `packs: []`).
- Gate cost: a new fixtures module counts as a change to a fixtures module (`CONTRIBUTING.md:70`). It therefore asks for
  two whole-suite runs before the first review round (task 1.10). A new fixtures module is the cheapest correct place
  for the shared helpers (H-4).
- Order with a sibling: `sweep-absence-phrase-test` adds one file to the same `DIRECT_ENTRIES` pin (`fast-suite AC-8`)
  and boards first. This change merges `origin/main` after that change lands and before its evidence gate (H-9).
- Decisions cited, unchanged: ADR 0026 (the suite by file), ADR 0036 (`--own-files`), ADR 0037 (the 120 s per-file
  bound, the `direct` tier and the runner's pace), ADR 0041 (the fake git) and ADR 0050 (a deleted path's selection;
  no path is deleted here). No new ADR. No open decision is inherited.

Exit criteria: the gate `node scripts/test-suite.mjs --own-files` (task 1.12), the gate `python3 scripts/check.py`
(task 1.13), the two whole-suite runs of `CONTRIBUTING.md:70` (task 1.10) and
`openspec validate roadmap-named-split --type change --strict`.
