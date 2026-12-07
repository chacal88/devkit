<!-- devkit-stage proposal result=passed attempt=1 commit=b75b8299e33d947a06aaa59d1b4e4d8e4254d842 -->
# Proposal

Change: `suite-tmpdir-nested-root` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/train.md`, round 55;
the retro of `openspec/changes/archive/2026-12-06-checker-fence-reader/retro.md`, row 4;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-5). Plan base: the branch at `b75b8299`, opened on `main` at `1f341437` (train 84); no fetch was
made for this plan.

## Why

A gate run under `TMPDIR=/var/tmp/devkit-suite` (21 bytes) passed the run root check of
`scripts/test-suite.mjs` (41 bytes, under the 71 of `runRootLimit`) and still gave 13 false failures:
`plugins/openspec/hooks/test-suite.test.mjs` runs the suite again under a `/devkit-b-XXXXXX` folder of its
own `TMPDIR`, and that nested run root, plus the sockets bound under it, passes 103 bytes. Nothing names
the cause, so the failures read as real ones until someone measures paths by hand.

## What Changes

- `scripts/test-suite.mjs` names the nested need as one constant with its parts (the nested base,
  `/devkit-b-XXXXXX`, 16 bytes, plus the nested run root's name, `RUN_ROOT_NAME_BYTES`, 20) and gets a
  function that says whether the real folder holding the run root leaves room for a nested run root:
  its bytes, plus the run root's name (20), plus the file's place (`/NN`, 3 bytes up to 100 files), plus
  the nested need (36), within the limit of one file (`runRootLimit(1)`, 71). The longest such folder
  is 12 bytes at today's 95 suite files (`/var/tmp/ds` is 11, `/tmp` is 4, `/private/tmp` is 12).
- `main()` of the script prints one line, `nested run root: TMPDIR <folder> takes <n> bytes, over 12,
  ...; shorten TMPDIR to 12 bytes or fewer`, after the run root is made, only when the folder is over
  that limit and the run selects a file that nests run roots (a list in the script holding
  `plugins/openspec/hooks/test-suite.test.mjs`). The run root stays where it was made, the exit code is
  unchanged, and nothing is printed otherwise.
- `CONTRIBUTING.md`, the paragraph of `scripts/test-suite.mjs` (line 62), states the 12-byte nested
  limit, names a short `TMPDIR` such as `/var/tmp/ds` for gate runs (the retro's doc line) and the new
  line.
- New tests in `plugins/openspec/hooks/test-suite.test.mjs` (the limit at 12 and 13 bytes, the line
  printed once for a long folder, silent for a short one and for a selection without the nesting file,
  and the paragraph); no test file is added, so `scripts/test-map.json` is not edited.
- `.openspec.yaml` of the change sets `skip_specs: true` (see Capabilities).
- `release.md` states `packs: []`: `scripts/` and `CONTRIBUTING.md` belong to no pack; no version, no
  `CHANGELOG.md` line, no ADR.

Non-goals (requirements.md, out of scope): moving the run root to `/tmp` for the nested need, changing
the 71-byte limit, or changing the nested folders the tests make (`tmpFolder('devkit-b-')` of `start()`).
The check measures the nesting of the one listed file; a later file that nests run roots joins the list.

## Acceptance criteria

- AC-1 `nested-limit`: a function of `scripts/test-suite.mjs` says whether a real TMPDIR leaves room for a nested run root (its bytes + 3 + 16 + 20 within the limit of one file), at 12 bytes yes and at 13 no.
- AC-2 `one-line`: a run whose real TMPDIR is over that limit and that selects `test-suite.test.mjs` prints one line naming the TMPDIR, its bytes and the longest allowed; a run under it, or one that selects no nesting file, prints none; the exit code and the run root do not change.
- AC-3 `docs`: the `CONTRIBUTING.md` paragraph of the suite states the nested limit and the line.

(AC-1 reads "its bytes" as the run root's bytes: the TMPDIR plus the run root's 20; 12 + 20 + 3 + 16 +
20 = 71.)

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No spec under `openspec/specs/` states the run root rule: `grep -rn "run root\|socket path"
openspec/specs/` finds nothing, and `openspec/specs/test-suite/spec.md` covers the name filter, the fake
and real git, the failure report and the deleted-path selection only. The rule lives in `CONTRIBUTING.md`
line 62 and in the tests of `suite-socket-path`; this change adds a warning there and no spec-level
behaviour, so the change sets `skip_specs: true` in its `.openspec.yaml` and writes no spec delta.

## Impact

- Surfaces: the repository's own tooling (`scripts/test-suite.mjs`, `CONTRIBUTING.md`) and one test file
  of `plugins/openspec` (`plugins/openspec/hooks/test-suite.test.mjs`); no hook, skill, agent, schema or
  manifest; no pack is released.
- Shared functions touched: `runRootLimit` (its place width moves to a helper it calls, same values) and
  `main` of `scripts/test-suite.mjs`; `runRootBytes`, `runRootFits` and `makeRunRoot` are read, not
  changed. Every caller of the script (CI's `check` job, the train's whole-suite command, the gates)
  gets the new line only under a long `TMPDIR`; no reader parses the script's stdout by an unknown
  line (H-5).
- Tests: `node scripts/test-suite.mjs --own-files` selects the map's `files` entries of
  `scripts/test-suite.mjs` (13 test files) and of `CONTRIBUTING.md` (3), plus the scanners;
  `scripts/test-map.json` is not edited.
- Dependencies: none open. Decisions cited: ADR 0026 decision 4 (each file its own empty real-path
  `TMPDIR`), ADR 0036 and ADR 0037 decision 5 (the selective gates), ADR 0041 (the fake git by default),
  ADR 0034 (the release note). No ADR is changed or needed: the rule adds a warning and moves nothing.
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; the red run
and the real runs of tasks 1.2 and 1.6 saved under `proof/`; `openspec validate suite-tmpdir-nested-root
--type change --strict` passes.
