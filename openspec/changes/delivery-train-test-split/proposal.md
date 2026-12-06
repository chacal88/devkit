<!-- devkit-stage proposal result=passed attempt=1 commit=none -->
# Proposal

Change: `delivery-train-test-split` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), H-1 to H-8:
`devkit-lite` has no design stage). Plan base: the branch at `70494e10`, opened on `origin/main` at `bae38cbf`.

## Why

A run cannot end before its largest test file (`CONTRIBUTING.md`: keep every test file under about 180 s).
`delivery-train-after.test.mjs` and `delivery-train-depart.test.mjs` took 272 s and 190 s inside the
concurrency-6 run of train-failure-record's gate. Run alone today on the fake git (`env TMPDIR=/var/tmp/ds`,
load 1.7 to 2.6) they take 177.9 s (124 tests) and 119.2 s (49 tests): the first is at the limit with no
load, so any load puts it past. Splitting each at its section headings lets the pool run the parts side by
side, with no test added, removed or changed.

## What Changes

- `delivery-train-after.test.mjs` becomes three parts (H-2), each expected at 57 to 64 s alone:
  `delivery-train-after.test.mjs` (kept name, lines 27 to 826 of the base, 56.9 s),
  `delivery-train-after-citations.test.mjs` (lines 827 to 1830, 64.1 s) and
  `delivery-train-after-real-run.test.mjs` (lines 1831 to the end, 56.6 s).
- `delivery-train-depart.test.mjs` becomes two parts: `delivery-train-depart.test.mjs` (kept name,
  lines 22 to 507, 55.3 s) and `delivery-train-depart-failures.test.mjs` (lines 508 to the end, 63.7 s).
- The helpers that tests of two or more parts use move to `delivery-train-fixtures.mjs` (found by a cross-use check at the plan: about 12 in `after`, 7 in `depart`, H-3); a helper one part uses moves with it. The coordinator chose this over leaving the fixtures unedited (2026-12-06).
- `scripts/test-map.json` (`slow`, the 22 + 23 `files` lists and the `direct` entry of `train-loop.mjs`)
  and the stem lists of `plugins/openspec/hooks/test-suite.test.mjs` name the parts, in the same commit.
- Nothing else changes: no product script, test name, test body, ADR, spec, skill or agent.

Non-goals: the other three `delivery-train-*` files; the runner, the git seam, the selection rules.

## Acceptance criteria

- AC-1 `parts-under-the-limit` — every part, run alone on the fake git, takes at most 90 s; the evidence states the seconds.
- AC-2 `same-tests-per-file` — per original file, the sorted test names of its parts equal those of the base (124 and 49), one proof row each.
- AC-3 `map-names-the-parts` — `scripts/test-map.json` and the stem lists name the parts and `node scripts/test-suite.mjs --own-files` passes.
- AC-4 `none-past-180` — in one recorded concurrency-6 run of the five parts, none passes 180 s; above it is a roadmap follow-up, not a block.
- AC-5 `no-behaviour-change` — no product script changes; no test is renamed, removed or has its body changed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Tests move between files and the map that selects them is edited; no requirement changes, so
`.openspec.yaml` sets `skip_specs: true`.

## Impact

- Files: the two test files (kept) and three new part files, `delivery-train-fixtures.mjs` (the shared helpers), `scripts/test-map.json`, `plugins/openspec/hooks/test-suite.test.mjs`, comments that name the files.
- Packs: none released (`release.md`, `packs: []`). Decisions: ADR 0026 (the suite by file), 0036
  (`--own-files`), 0037 (the runner's pace), 0041 (the fake git) stay as written; no new ADR.

Exit criteria: the phase gate `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`
(task 1.5), the two whole-suite runs of `CONTRIBUTING.md:56` (a fixtures module is edited, task 2.4), the evidence gate `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (task 2.3)
and `openspec validate delivery-train-test-split --type change --strict`.
