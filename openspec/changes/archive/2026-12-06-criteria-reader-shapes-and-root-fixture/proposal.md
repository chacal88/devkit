<!-- devkit-stage proposal result=passed attempt=1 commit=feed1711110f1cd5f0973f9ace1136b426f2cba0 -->
# Proposal

Change: `criteria-reader-shapes-and-root-fixture` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: `requirements.md`; the roadmap line in `openspec/roadmaps/suite.md`; the retro of
`round-29-link-and-criteria-fixes`, learning 3, in
`openspec/changes/archive/2026-11-29-round-29-link-and-criteria-fixes/retro.md`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-5). Plan base: `feed1711`
(branch point `0c9f6b57`).

## Why

The review of `round-29-link-and-criteria-fixes` (2026-11-29) left two test gaps. No test names that
the criteria reader of `deliver-check.mjs` (`criteriaIds`) reads no id from a numbered item, an
indented item or a table row outside a fence, so a looser pattern could turn quoted text into
criteria the evidence must prove without any test going red; and the unreadable-action test of
`roadmap-named.test.mjs` makes its fixture with `chmod 000`, which a process running as root reads
anyway, so on a root runner the test no longer exercises the path it names.

## What Changes

- `plugins/openspec/hooks/deliver-check-items.test.mjs`: one new test beside the round-29 D-4 tests
  (the "Fix 3" block) that calls `criteriaIds` (added to the file's import from `./deliver-check.mjs`)
  on a numbered item `1. AC-3: x`, an indented item `  - AC-4: y` and a table row `| AC-5 | x |`, each
  outside any fence and each asserted on its own to give no id, and on a section holding the three
  shapes plus one real item `- AC-1: real`, which gives exactly `['AC-1']`.
- `plugins/openspec/hooks/roadmap-named.test.mjs`: the test `round-29 AC-4 an alpha change whose
  action cannot be read stays under "Outside the roadmap" and the board still prints` stops using
  `chmodSync(..., 0o000)`; it removes `openspec/changes/a1/.openspec.yaml` and makes a directory of
  the same name, so the read fails with `EISDIR` whatever the uid. `settingsText` of `change-loop.mjs`
  turns any read error other than `ENOENT` into a `LoopUsageError`, which the board already catches,
  so the test's four assertions stay as they are. `chmodSync` leaves the file's `node:fs` import when
  no other line uses it. The `realGit(t)` comment is rewritten to name the directory. Fallback, only if
  the real-git run shows the directory changing the outcome (tasks.md H-3): keep `chmod 000` and skip
  the test when `process.getuid?.() === 0`, with the reason stated in the skip.
- No product script changes: `plugins/openspec/hooks/deliver-check.mjs`, `roadmap-loop.mjs` and
  `change-loop.mjs` stay untouched. No file is added or moved, so `scripts/test-map.json` is not
  edited (both test files select themselves, rule S1 of `scripts/test-suite.mjs`).

Non-goals: any change to the criteria reader or to the board; the other `realGit(t)` tests of
`roadmap-named.test.mjs`; the existing D-4 tests (the table-row case of `item 4: an id inside a fence
or at the start of a table row is no id` stays as it is); other tests that use `chmod`.

## Acceptance criteria

- AC-1: a test in `deliver-check-items.test.mjs` shows `criteriaIds` ignoring a numbered item (`1. AC-3: x`), an indented item (`  - AC-4: y`) and a table row (`| AC-5 | x |`) outside any fence, and still reading a real item.
- AC-2: the unreadable-action test of `roadmap-named.test.mjs` makes its action unreadable in a way that also holds for a root runner (the same assertions pass as root and as a normal user).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: only tests change, and no requirement of a spec changes (`skip_specs: true` in
`.openspec.yaml`).

## Impact

- Code: two test files under `plugins/openspec/hooks/`. No hook, skill, agent or document changes.
- Surfaces: `devkit-openspec` pack, tests only; nothing a consumer project installs behaves
  differently.
- Suite: no test is renamed or removed; one test is added to `deliver-check-items.test.mjs`. A plan
  that adds an output field or a message key searches the tests that pin it; this change adds
  neither.
- Release: none (`release.md`: `packs: []`); no version, changelog line, CI pin or ADR number is
  edited by hand (ADR 0034, `docs/adr/0034-release-at-merge.md`).
- Dependencies: change `round-29-link-and-criteria-fixes`, archived
  (`openspec/changes/archive/2026-11-29-round-29-link-and-criteria-fixes/`). Decisions cited: ADR 0034
  (the release note), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`) and
  ADR 0037 (`docs/adr/0037-fast-suite.md`) (the own-files gate and the scanners a test file selects),
  ADR 0041 (`docs/adr/0041-git-seam-tests.md`) (the fake git and the `realGit(t)` mark). No ADR is
  written or amended, and no open decision is touched.

## Exit criteria

- `openspec validate criteria-reader-shapes-and-root-fixture --type change --strict` passes.
- The phase gate of `tasks.md` (`node scripts/test-suite.mjs --own-files`, the evidence gate of a
  one-phase change, and `python3 scripts/check.py`) exits 0, each part its own `pass` row in
  `evidence.md` with the run's `selected` and `suite:` lines; no whole-suite run.
- The mutation runs (H-2, H-4) and the root run (H-5) are under `proof/` and in `evidence.md` before
  the first review round.
