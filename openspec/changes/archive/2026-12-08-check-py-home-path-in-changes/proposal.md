<!-- devkit-stage proposal result=passed attempt=1 commit=09fb8ab747164af86274b9161eb17e8b37011394 -->
# Proposal

Change: `check-py-home-path-in-changes` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the retro of the archived change
`test-map-adr-amendments`, `openspec/changes/archive/2026-12-08-test-map-adr-amendments/retro.md`,
items 1, 2 and 10; the roadmap line `check-py-home-path-in-changes` of `openspec/roadmaps/train.md`;
[release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md),
section "How"). Plan base: the branch at `09fb8ab7`, opened on `origin/main` at `3784d582` (train
105); no fetch was made for this plan.

## Why

The repository is public, and a home path that names a user (the form `/Users/<name>/`,
`/home/<name>/` or `C:\Users\<name>\`) must not reach a pushed file. Today nothing refuses one in a
change's files: in `test-map-adr-amendments` the planner left one in `tasks.md`, it was found after
the owner's approval, and its removal moved the plan digest, so the loop asked for approval a second
time. A check in `scripts/check.py` finds it before readiness, with the file and the line.

## What Changes

- `scripts/check.py` gains one check, run from `main()` after the ADR check: every file of any
  extension under `openspec/changes/`, except the folder `openspec/changes/archive/` and the
  `SKIP_DIRS` folders (`.git`, `node_modules`), is read line by line; a line that holds `/Users/`,
  `/home/`, `C:\Users\` or `C:/Users/` followed by a letter or a digit gives one problem
  `<path>:<line>: absolute home path (write $HOME)` and the run exits 1. `$HOME`, `~`, a placeholder
  in angle brackets (`/Users/<name>/`) and a bare `/home/` word pass. The module docstring names the
  check.
- New test file `plugins/openspec/hooks/check-home-path.test.mjs`: runs `check.py --root` on scratch
  roots, one test per refused form and per kept or ignored case (the list is in tasks.md).
- `scripts/test-map.json`: the new test joins the list of the exact key `scripts/check.py`, and the
  map gains a `direct` entry for `scripts/check.py` naming it (ADR 0037 decision 5: the test files
  written for the script). `plugins/openspec/hooks/test-suite.test.mjs` pins the whole `direct` key
  (`fast-suite AC-8 the repository's map gives each hook script its direct entry`), so its
  `OTHER_DIRECT_ENTRIES` table gains the same entry.
- `CONTRIBUTING.md`, the paragraph on proof files (which already asks for the home folder written
  `~`): one sentence says `scripts/check.py` refuses a home path with a name in any file of an active
  change.
- `.openspec.yaml` of the change sets `skip_specs: true`: the check is repository tooling that no pack
  ships, and no capability spec states the repository's file checks of this kind.
- `release.md` states `packs: []`: no pack's behaviour changes; no version, no `CHANGELOG.md` line, no
  ADR.

Non-goals: scrubbing the archive (`grep -rlE` with the check's pattern finds 537 archived files and
3164 matching lines on the plan base, and 0 files outside `archive/`); hostnames and other projects'
names (requirements.md, Out of scope); a lower-case `c:` drive, a home path in files outside
`openspec/changes/`.

## Acceptance criteria

- AC-1: a file under an active change that holds a refused form fails the check with exit code 1 and
  the line above, one case per form.
- AC-2: a file that holds `$HOME`, `~` or an angle-bracket placeholder passes.
- AC-3: a file under `openspec/changes/archive/`, and a file outside `openspec/changes/`, is not refused.
- AC-4: the test of AC-1 is red when the check is removed from `main()`.
- AC-5: `python3 scripts/check.py` on this repository ends with `all checks passed`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `scripts/check.py`: repository tooling, run by `python3 scripts/check.py`, by every phase gate and
  by the `check` CI job; no pack ships it. From this change on, an active change whose files hold a
  home path with a name fails `check` until the line is rewritten with `$HOME` or `~`.
- `plugins/openspec/hooks/check-home-path.test.mjs`: one new suite file; the suite goes from 99 to 100
  files (`git ls-files` of the four suite folders on the plan base), which leaves
  `placeBytes` at 3 and the run-root limits `CONTRIBUTING.md` states unchanged.
- `plugins/openspec/hooks/test-suite.test.mjs`: one table entry. `scripts/test-map.json`: two entries.
- `CONTRIBUTING.md`: one sentence.
- Packs: none (`release.md`, `packs: []`). Dependencies: none.

## Decisions cited

- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`): the suite runs by
  file, each file in its own process.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`) and ADR 0037
  (`docs/adr/0037-fast-suite.md`, decision 5): the gates select by `scripts/test-map.json`; a
  `direct` entry names the test files written for a script.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the suite runs on the fake git by default; the new
  test spawns no git.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`): the release note; the delivery writes versions.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

`node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (phase 1 gate) and
`node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (evidence gate) exit 0;
`openspec validate check-py-home-path-in-changes --type change --strict` passes.
