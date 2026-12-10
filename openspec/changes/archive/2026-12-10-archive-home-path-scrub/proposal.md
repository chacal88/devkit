<!-- devkit-stage proposal result=passed attempt=1 commit=8dc22683ffa99c1b7b88f8e28a9d479ed70a6501 -->
# Proposal

Change: `archive-home-path-scrub` · Date: 2026-12-10 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the retro of the archived change
`check-py-home-path-in-changes`, `openspec/changes/archive/2026-12-08-check-py-home-path-in-changes/retro.md`;
the roadmap line `archive-home-path-scrub` of `openspec/roadmaps/train.md`, Round 100; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), section "How"). Plan base:
the branch at `8dc22683`, which merged `origin/main` at `b16e4f2d` (the sibling
`check-py-home-path-boundary` is in); no fetch was made for this plan.

In this file and in tasks.md a home path is written with `<name>`, and the owner's name with
`<owner>` and `<user>`, never literally, so that the files pass the check they describe.

## Why

`openspec/changes/archive/` holds absolute home paths, the owner's own login among them, in a public
repository: on the plan base 537 files hold a home folder followed by a name (`/Users/<name>` or
`/home/<name>`), on 3164 lines, 3971 times. The home-path check of `scripts/check.py` skips the
archive, so nothing stops it from growing back. The retro of `check-py-home-path-in-changes`
declared this line.

## What Changes

- **The scrub.** One script, run once from the conducting session's scratchpad (outside the
  repository), replaces every home folder followed by a name under `openspec/changes/archive/` by the
  literal `$HOME`, reading and writing bytes, so every other byte of each file stays. Its rule,
  `/(?:Users|home)/` followed by a letter or a digit and then letters, digits, `_` and `-`, is case
  sensitive and unanchored on purpose: it is broader than the check, so it rewrites every home folder
  written in the archive, a mid-path one included (one line on the plan base, line 30 of
  `openspec/changes/archive/2026-11-24-stage-models/proof/fix-run.jsonl`, which the anchored check does
  not refuse). The stack-trace URLs `file:///Users/<name>/...` and `file:///home/<name>/...` (2087
  lines, 811 and 1276) become `file://$HOME/...`.
  The scrub is its own commit, holding only files under `openspec/changes/archive/`, so a review reads
  that text diff apart from the code diff.
- **The check.** `check_changes_home_path()` in `scripts/check.py` no longer skips `archive/`: every
  file under `openspec/changes/` is read. A change folder whose name starts with `archive` (such as
  `archive-notes`) is read as before. The pattern (`HOME_PATH`, the sibling's) and the report line
  stay. The function's docstring, the module docstring bullet and the sentence of `CONTRIBUTING.md`
  (line 23) say the archive is included. The active-change reader of `decisions.md` (`folder.name !=
  "archive"`, line 401) keeps its skip: it is another check.
- **The tests**, in `plugins/openspec/hooks/check-home-path.test.mjs`: six new tests (a file under an
  archived change holding a home folder fails with its path and line, one per form, and one in a
  `proof/` file of another extension; a file under the archive holding `$HOME` passes); the archive
  case I1 of the test that says the archive passes leaves it, and the test is renamed; the header's
  invariant says the archive is read. No new file, so `scripts/test-map.json` is unchanged.
- `.openspec.yaml` sets `skip_specs: true`: no capability spec under `openspec/specs/` states the
  home-path rule (a search for `home path`, `HOME_PATH` and `check.py` there finds only other checks),
  and the check is repository tooling no pack ships.
- `release.md` states `packs: []`: no version, no `CHANGELOG.md` line, no ADR.

Script choice: the schema's guidance sends a change that involves personal data to `devkit`; this
change only removes the owner's login from public text and adds none, its code edit is one condition
of one function, and the coordinator opened it on `devkit-lite`, as the two home-path changes before
it.

Non-goals (requirements.md, Out of scope): the dashed Claude project-folder names
(`-home-<user>-repos-...`), the owner's name in prose and the owner line of every change, an `ls -l`
owner column, a user name that is not after a home folder, hostnames and other projects' names; the
pattern of the check (the sibling `check-py-home-path-boundary`); the Git history, which keeps the
old text (rewriting history is not asked); a home path in files outside `openspec/changes/`.

## Acceptance criteria

Copied from requirements.md, with their ids.

- AC-1: after the scrub, no file under `openspec/changes/archive/` holds a home folder followed by a name
  (`python3 scripts/check.py` ends with `all checks passed` with the exclusion dropped).
- AC-2: each replaced line differs from its old line only by the home folder becoming `$HOME`
  (a script check over the diff: removing the replacement from the new line gives the old line).
- AC-3: a file under the archive that holds a home folder fails the check with its path and line, one
  case per form; red when the exclusion is back.
- AC-4: a folder under `openspec/changes/` whose name starts with `archive` but is not `archive` is
  still read (the existing `archive-notes` test keeps passing).
- AC-5: the evidence reports the count of the owner's name left in the archive and where it stays.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `openspec/changes/archive/`: about 537 files (proof files, reviews, evidence, plans), each line
  holding a home folder rewritten; no file added, moved or removed. No test reads a line of the real
  archive that the scrub changes (tasks.md, H-6).
- `scripts/check.py`: repository tooling, run by `python3 scripts/check.py`, by every phase gate and
  by the `check` CI job; no pack ships it. One condition and two docstrings change. An archive PR
  (`ship-change`) now runs the check over the archived folder too, its `retro.md` included.
- `plugins/openspec/hooks/check-home-path.test.mjs`: from 28 to 34 tests.
- `CONTRIBUTING.md`: one sentence.
- Packs: none (`release.md`, `packs: []`).
- Dependencies: `check-py-home-path-in-changes` (archived) and `check-py-home-path-boundary` (merged
  into the plan base). A later base merge that brings an archive folder holding a home folder is
  scrubbed by a re-run of the same script before the evidence gate (tasks.md, Workflow follow-up).

## Decisions cited

- ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`): the scrubbed
  archive files are own files of this change; a base merge that brings none of them leaves the
  evidence current, a re-run of the scrub is a plain commit and stales it.
- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`): the suite runs by
  file, each file in its own process.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`) and ADR 0037
  (`docs/adr/0037-fast-suite.md`, decision 5): the gates select by `scripts/test-map.json`; the
  phase gate runs the `direct` tier.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the suite runs on the fake git by default; the new
  tests spawn no git.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`): the release note; the delivery writes versions.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the owner approves this plan before `implement`.

No ADR says an archived change's files are never edited (searched in `docs/adr/`, `docs/` and
`CONTRIBUTING.md`). No new ADR. Open decisions inherited: none.

## Exit criteria

Phase 1: `python3 scripts/check.py` exits 0. Phase 2: `python3 scripts/check.py` exits 0. Phase 3:
`node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` exit 0. Phase 4 (the
evidence gate): `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` exit 0.
`openspec validate archive-home-path-scrub --type change --strict` passes.
