<!-- devkit-stage proposal result=passed attempt=1 commit=14c3469df4ebb7a159ec9963a92bdd3b4d697826 -->
# Proposal

Change: `nested-line-main-tests` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/train.md`; the
test-coverage review of `openspec/changes/archive/2026-12-07-suite-tmpdir-nested-root/reviews/test-coverage-reviewer.md`,
findings F1 to F3; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in
[tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at `14c3469d`, opened on `main` at `9d6ed0cc`
(train 88); no fetch was made for this plan.

## Why

The test-coverage review of `suite-tmpdir-nested-root` left three nits on the tests of the
`nested run root:` line: the last assertion of T-1 restates the `runRootLimit` formula, so it cannot go
red; no `main()`-level test covers the `--own-files` branch or a run root that fell back to the short
folder; and T-4 asserts only the line's prefix, so a wrong file count passed by `main()` changes the
printed maximum unseen. This change closes them with tests only.

## What Changes

- T-1 (`suite-tmpdir-nested-root AC-1 T-1`) loses its formula-restating last assertion and pins the
  nested numbers by literals: `NESTED_RUN_ROOT_BYTES` is 36, `runRootLimit(1)` is 71, `nestedTmpLimit(1)`
  stays 12.
- A new `main()`-level test runs `--own-files` in a synthetic tree of 101 suite files whose branch touches
  a module mapped to the nesting file, and asserts the whole line once with the 101-file maximum (11); a
  second branch of the same tree selects a non-nesting file and prints no line.
- A new `main()`-level test runs with a `TMPDIR` too long for the run root, the nesting file chosen, and
  asserts the run root under the short folder and no `nested run root:` line.
- T-4 (`suite-tmpdir-nested-root AC-2 T-4`) asserts the whole line, not its prefix.
- Every new or changed test is red under a named temporary edit of `scripts/test-suite.mjs` (the
  mutation runs of `tasks.md`), restored before the gate; the script's diff stays empty.
- `.openspec.yaml` sets `skip_specs: true`; `release.md` states `packs: []`.

Non-goals (requirements.md, out of scope): any change to `scripts/test-suite.mjs`, `CONTRIBUTING.md` or
another test file; renaming T-1 or T-4; a new test file (so `scripts/test-map.json` is not edited).

## Acceptance criteria

- AC-1: the last assertion of T-1 no longer restates the `runRootLimit` formula; the nested numbers are pinned by literal values (36 bytes nested run root, limit 12) so changing a constant or the formula turns a test red.
- AC-2: a `main()`-level test runs `--own-files` with a branch whose own file selects the nesting file under a TMPDIR longer than 12 bytes, and sees the line once; it is red when `main()` passes a different `chosen` or file count in that branch.
- AC-3: a `main()`-level test runs with a TMPDIR too long for the run root (fallback to the short folder) and a nesting file chosen, and sees no line, the run root under the short folder; it is red when `main()` passes the TMPDIR instead of the run root's folder.
- AC-4: T-4 asserts the whole line (its bytes and its limit for the real file count), red when the file count passed changes.
- AC-5: no behaviour of `scripts/test-suite.mjs` changes (its diff is empty).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The change adds and tightens tests of behaviour already specified by the archived
`suite-tmpdir-nested-root` (no spec under `openspec/specs/` states the nested run root rule; it lives in
`CONTRIBUTING.md` line 62). The change sets `skip_specs: true` in its `.openspec.yaml` and writes no spec
delta.

## Impact

- Surfaces: one test file, `plugins/openspec/hooks/test-suite.test.mjs`; no script, hook, skill, agent,
  schema, manifest or document changes; no pack is released.
- Shared functions read, not changed: `main`, `nestedRunRootLine`, `nestedTmpLimit`, `runRootLimit`,
  `makeRunRoot` of `scripts/test-suite.mjs`; the test helpers `tree`, `commitOnBranch`, `gitIn`, `run`,
  `exactTmp`, `runParent`, `runRootLines`, `startLines`, `either`, `probe` of the test file.
- Tests: `scripts/test-map.json` already covers the file (it is in the `files` lists of
  `scripts/test-suite.mjs`, `scripts/test-suite-ran.mjs` and `scripts/test-suite-failed.mjs`, and in
  `scanners`); no file is added or moved, so the map is not edited. `node scripts/test-suite.mjs
  --own-files` selects the test file (an own test file selects itself) and the scanners.
- Dependencies: `suite-tmpdir-nested-root`, archived on `main` (`openspec/changes/archive/2026-12-07-suite-tmpdir-nested-root/`).
  Decisions cited: ADR 0026 (each file its own real-path `TMPDIR`), ADR 0036 and ADR 0037 decision 5 (the
  selective gates), ADR 0034 (the release note). No ADR is changed or needed.
- Open decisions inherited: none.

Exit criteria: the mutation runs of tasks 1.2, 2.3 and 3.2 red and green as stated, saved under
`proof/`; `git diff --exit-code origin/main -- scripts/test-suite.mjs` exits 0; the phase gates and the
evidence gate of `tasks.md` green; `openspec validate nested-line-main-tests --type change --strict`
passes.
