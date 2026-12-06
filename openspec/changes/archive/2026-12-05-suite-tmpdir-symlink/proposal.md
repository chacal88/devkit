<!-- devkit-stage proposal result=passed attempt=1 commit=1355d22b2bc570f659316739a0e35b2ce33399f5 -->
# Proposal

Change: `suite-tmpdir-symlink` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line of `openspec/roadmaps/train.md`, round 38;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
H-1 to H-4). Plan base: the branch at `1355d22b`, opened on `main` at `4cdd24e1` (train 53); no fetch was
made for this plan.

## Why

The case `change-budget AC-1 next at the cap prints the run line and the end line and exits 1` of
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` fails when the file runs with a
`TMPDIR` that goes through a symbolic link, as `/var/tmp/devkit-suite` does on macOS (`/var` links to
`/private/var`): `locate` of `plugins/openspec/hooks/change-loop.mjs` gives the change's root as a
resolved path, so the loop reports `/private/var/...`, while the case expects the unresolved path the
fixture made. Run alone today at `1355d22b` with `TMPDIR=/var/tmp/devkit-suite`, the file has 165 tests,
164 passing and this one failing; with `TMPDIR=/private/var/tmp/devkit-suite` all 165 pass.
`scripts/test-suite.mjs` hides the defect, because it gives each file a resolved `TMPDIR` (ADR 0026,
decision 4); a lone `node --test` run, as a hand merge of trains 42 and 43 made, finds it.

## What Changes

- In `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, the case's last assertion
  compares the reported budget file with the resolved path of the file the fixture made
  (`realpathSync`, already imported by the file), with one comment line naming why: the loop reports
  the resolved root. Nothing else in the file changes; no test is added, removed or renamed.
- No product file changes: `plugins/openspec/hooks/change-loop.mjs` keeps reporting the resolved path.
- `.openspec.yaml` of the change sets `skip_specs: true`: no spec-level behaviour changes.
- `release.md` states `packs: []`: no pack version, no `CHANGELOG.md` line, no ADR.

Non-goals: other test files that compare a `/var` path with a resolved one (each becomes a follow-up
line in the retro); a new guard test that builds its own symbolic link so the Linux CI covers the case
(the retro may propose it); any change to `scripts/test-suite.mjs` or to `test-tmp.mjs`.

## Acceptance criteria

- AC-1 `symlinked-tmpdir-case` — the case `change-budget AC-1 next at the cap prints the run line and the end line and exits 1`, run alone with `node --test` and `TMPDIR=/var/tmp/devkit-suite` (a path through the `/var` symbolic link), passes.
- AC-2 `real-tmpdir-case` — the same case, run alone with `node --test` and `TMPDIR=/private/var/tmp/devkit-suite` (a resolved path), passes.
- AC-3 `whole-file-both-tmpdirs` — the whole file `change-loop-remote-state-budget.test.mjs`, run alone with `node --test`, has no case failing because of a `/var` against `/private/var` comparison, under either `TMPDIR`.
- AC-4 `no-behaviour-change` — no product behaviour changes: the loop reports the same paths as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None: the fix is in a test's expected value and restores no specified behaviour of the loop, so the
change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- Surfaces: `plugins/openspec` (one test file); no hook, skill, agent, schema or manifest.
- Tests: the edited file and the map's four `scanners` (`git-seam.test.mjs`, `guard.test.mjs`,
  `test-suite.test.mjs`, `test-tmp.test.mjs`) are what `node scripts/test-suite.mjs --own-files` selects;
  `scripts/test-map.json` is not edited (no file is added or moved).
- Dependencies: none open. Decisions cited: ADR 0026 (each file gets a resolved `TMPDIR`), ADR 0036 and
  ADR 0037 (the selective gate), ADR 0041 (the fake git by default), ADR 0034 (the release note).
- Open decisions inherited: none.

Exit criteria: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; the AC-1 to
AC-3 runs and the AC-4 diff check saved under `proof/`; `openspec validate suite-tmpdir-symlink --type
change --strict` passes.
