<!-- devkit-stage proposal result=passed attempt=1 commit=51c9529e83b3512d971e6211a146649cad49bac9 -->
# Proposal

Change: `check-py-home-path-boundary` · Date: 2026-12-10 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the retro of the archived change
`check-py-home-path-in-changes`, `openspec/changes/archive/2026-12-08-check-py-home-path-in-changes/retro.md`;
the roadmap line `check-py-home-path-boundary` of `openspec/roadmaps/train.md`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), section "How"). Plan base:
the branch at `51c9529e`, opened on `origin/main` at `fa134c42`; no fetch was made for this plan.

## Why

`HOME_PATH` in `scripts/check.py` (line 40) is case-sensitive, so a lower-case users folder (macOS
accepts `/users/<name>/`) or a lower-case drive letter is missed, and it is unanchored, so a home
folder in the middle of a longer path (`/var/Users/<name>`, `a/home/<name>`) is refused although it
names nobody's home. The review of `check-py-home-path-in-changes` raised both as a nit, and its retro
declared this line.

## What Changes

- `scripts/check.py`: `HOME_PATH` becomes
  `re.compile(r"(?:^|[ \t\"'`=:]|file://)(?:/users/|/home/|c:[\\/]users[\\/])[a-z0-9]", re.I)`.
  - Case-insensitive (`re.I`): `/users/`, `/USERS/`, `/Home/` and `c:\users\` are refused like their
    usual spelling.
  - Anchored at a path start. A path start is the start of the line, a space or a tab, a double or a
    single quote, a backtick, `=`, a colon, or `file://`, right before the slash of `/Users/` or
    `/home/`, or right before the `C:` of the drive form (the anchor comes before `C:`). A home folder
    after any other character (a letter, a digit, a slash, a dot) is not refused.
  - A name still starts with a letter or a digit, so `$HOME`, `~` and a placeholder in angle brackets
    pass, as today.
  - The comment above `HOME_PATH`, the module docstring bullet that lists the forms, and the docstring
    of `check_changes_home_path()` say the match is case-insensitive and anchored at a path start.
    Nothing else of the check changes: the files read, the `archive/` exclusion, the line report
    `<path>:<line>: absolute home path (write $HOME)` and the exit code stay.
- `plugins/openspec/hooks/check-home-path.test.mjs`: its header names the new invariant, and it gains
  19 tests (one per spelling, one per anchor, one per mid-path example; the list is in tasks.md). Its
  nine tests stay unchanged and keep passing. No new test file, so `scripts/test-map.json` is unchanged
  (the file is already in the `scripts/check.py` list and is that key's `direct` entry).
- `CONTRIBUTING.md`, the last sentence of the proof-file paragraph (line 23): the forms are refused in
  any letter case and at a path start.
- `.openspec.yaml` of the change sets `skip_specs: true`: no capability spec under `openspec/specs/`
  states the home-path rule (a search for `home path` and `HOME_PATH` there finds nothing), and the
  check is repository tooling no pack ships.
- `release.md` states `packs: []`: no version, no `CHANGELOG.md` line, no ADR.

The anchor set was approved by the owner's coordinator, on the owner's delegation, on 2026-12-10
(requirements.md, Assumptions). The run behind it, over every tracked file on the plan base (old and
new pattern applied to each line, the files decoded as UTF-8 with `errors="replace"`, as the check
reads them):

- The new pattern newly reports no line in any file.
- It stops reporting exactly one line, a mid-path match at
  `openspec/changes/archive/2026-11-24-stage-models/proof/fix-run.jsonl` line 30. The check does not
  read the archive, so no check result changes.
- Without the colon and `file://` anchors, 2090 archived lines would stop being reported (2087 stack
  traces in the form `file:///Users/<name>/...` and three lines `<host>:/home/<name>/...`); they are in
  the set so that the archive scrub (`archive-home-path-scrub`) still finds them.

Non-goals: scrubbing the archive (the roadmap line `archive-home-path-scrub`); hostnames and other
projects' names (requirements.md, Out of scope); a home path in files outside `openspec/changes/`;
any form beyond the three home folders.

## Acceptance criteria

Copied from requirements.md. In AC-3 the examples are written with `<name>` where requirements.md
writes the fixture name, so that this file passes the check it describes; the tests build every
example from the fixture name `alice`.

- AC-1: a file under an active change that holds `/users/<name>/x`, `/HOME/<name>/x` or
  `c:\users\<name>\x` fails the check with the usual line, one case per spelling.
- AC-2: a file holding the home folder after each anchor (line start, space, quote, backtick, `=`,
  colon, `file://`, and a `C:` drive after a space) fails the check, one case per anchor. The
  assumptions of requirements.md name a tab with the space and both quotes, so the tests take ten
  anchors: line start, space, tab, double quote, single quote, backtick, `=`, colon, `file://`, and a
  `C:` drive after a space.
- AC-3: a file whose only match is in the middle of a longer path (`/opt/users/<name>/x`,
  `a/home/<name>/x`, `/var/Users/<name>`) passes, one case per example.
- AC-4: the tests of AC-1 and AC-3 are red when the matching change (case flag, anchor) is removed,
  proven once per half.
- AC-5: `python3 scripts/check.py` on this repository ends with `all checks passed`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `scripts/check.py`: repository tooling, run by `python3 scripts/check.py`, by every phase gate and
  by the `check` CI job; no pack ships it. One constant, its comment and two docstrings change.
- `plugins/openspec/hooks/check-home-path.test.mjs`: from 9 to 28 tests; the suite's file count does
  not change.
- `CONTRIBUTING.md`: one sentence.
- Packs: none (`release.md`, `packs: []`).
- Dependencies: none. Sibling: `archive-home-path-scrub` (Round 100 of `openspec/roadmaps/train.md`)
  edits `check_changes_home_path()` of the same file (it drops the archive exclusion); whichever
  merges second merges the base and re-runs its gates.

## Decisions cited

- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`): the suite runs by
  file, each file in its own process.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`) and ADR 0037
  (`docs/adr/0037-fast-suite.md`, decision 5): the gates select by `scripts/test-map.json`; the
  phase gate runs the `direct` tier.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the suite runs on the fake git by default; the new
  tests spawn no git.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`): the release note; the delivery writes versions.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

Phase 1: `python3 scripts/check.py` exits 0. Phase 2: `node scripts/test-suite.mjs --own-files --direct`
and `python3 scripts/check.py` exit 0. Phase 3 (the evidence gate): `node scripts/test-suite.mjs --own-files`
and `python3 scripts/check.py` exit 0. `openspec validate check-py-home-path-boundary --type change --strict`
passes.
