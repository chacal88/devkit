<!-- devkit-stage proposal result=passed attempt=1 commit=216c14c935f97c57931101d9e965bec6f4db315f -->
# Proposal

Change: `report-listener-warning` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/train.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-5). Plan base: the branch at `216c14c9`, opened on `main` at `5cd90fd8` (train 66); no fetch was
made for this plan.

## Why

With `DEVKIT_TRAIN_REPORT_DIR` set, `runFile` of `scripts/test-suite.mjs` starts each file with three
or four reporters (the run's own on stdout, `tap` and `scripts/test-suite-failed.mjs`, and
`scripts/test-suite-ran.mjs` for a judged file), and the `node --test` runner process prints Node's
`MaxListenersExceededWarning` (11 `end` listeners on `[TestsStream]`) and its `--trace-warnings` hint
into every file's output. A file that fails with no failing test is reported with the last 20 lines of
its output (`FAIL_OUTPUT_LINES`, ADR 0047), so those two lines can take the place of the real error in a
red train's record. Measured at `216c14c9` on Node v22.23.5: a report run of
`plugins/openspec/hooks/standing-answers.test.mjs` prints both lines.

## What Changes

- `runFile` of `scripts/test-suite.mjs`: when `added` (the reporters beside the run's own) is not empty,
  the runner's arguments start with `--disable-warning=MaxListenersExceededWarning`; with `added` empty
  the arguments are exactly as before. One comment line names why (the warning is raised in the runner
  process, so a `--import` preload, which runs only in the file's child, cannot silence it).
- `plugins/openspec/hooks/test-suite.test.mjs`: three cases in the `train-failure-record AC-9` block,
  named `train-failure-record AC-9 report-listener-warning AC-<n> ...`, one per acceptance criterion.
- A spec delta for `test-suite`: one ADDED requirement on the report run's output.
- `release.md` states `packs: []`: `scripts/` belongs to no pack; no version, no `CHANGELOG.md` line, no
  ADR.

Non-goals: the number of reporters, the report's format, the files' own output (requirements, out of
scope); any other warning type; `scripts/test-map.json` (no file is added or moved); `CLAUDE.md`,
`CONTRIBUTING.md` and the ADRs (no sentence of theirs becomes false).

## Acceptance criteria

- AC-1: with `DEVKIT_TRAIN_REPORT_DIR` set to a folder, a run of a file prints no line holding
  `MaxListenersExceededWarning` or `--trace-warnings` in its output, so a failing test's 20-line
  fallback error carries none.
- AC-2: with the folder set, a file that prints another warning (`process.emitWarning('x',
  'OtherWarning')`) still shows that warning in the output.
- AC-3: with no report folder and no judged file, the runner's arguments are as before (no
  `--disable-warning`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `test-suite`: one ADDED requirement, "A report run's output carries no listener-limit warning", with
  a scenario per acceptance criterion ([specs/test-suite/spec.md](specs/test-suite/spec.md)). The
  requirement "The runner writes a failure report only when asked" is unchanged.

## Impact

- Surfaces: the repository's runner `scripts/test-suite.mjs` (one line and a comment) and its test file
  `plugins/openspec/hooks/test-suite.test.mjs`; no pack, hook, skill, agent, schema or manifest.
- Accepted consequence (requirements, assumption 3): the option names one warning type, which is then
  off in the file's own child too, since the child inherits the runner's `execArgv`; every other
  warning still prints. A judged file of a run with no report folder has two reporters and raises no
  warning today (measured), and it gets the option too: the settled rule keys on `added`, not on a
  reporter count.
- Tests: `node scripts/test-suite.mjs --own-files` selects the `files` list of `scripts/test-suite.mjs`
  in `scripts/test-map.json` (nine test files; the key has no `direct` entry) and, for the edited test
  file, itself and the four `scanners`.
- Dependencies: `train-failure-record` (archived 2026-12-05) delivered the report reporters; Node's
  `--disable-warning` option (Node 21.3 and later; CI uses Node 22).
- Decisions cited: ADR 0026 (the suite runs each file in its own `node --test` process), ADR 0047
  (the report folder and its fallback error), ADR 0036 and ADR 0037 (the selective gate), ADR 0041
  (the fake git by default), ADR 0034 (the release note). None is amended.
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; the two
whole-suite runs `CONTRIBUTING.md` asks of a change to `scripts/test-suite.mjs` recorded before the
first review round; the before and after report runs saved under `proof/`; `openspec validate
report-listener-warning --type change --strict` passes.
