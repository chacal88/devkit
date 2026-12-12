<!-- devkit-stage proposal result=passed attempt=1 commit=51df832df91f5163576597f64bcb31dbf799c389 -->
# Proposal

Change: `archive-project-slug-scrub` · Date: 2026-12-12 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md); the retro of the archived sibling,
`openspec/changes/archive/2026-12-10-archive-home-path-scrub/retro.md`; [release.md](release.md)).
Script: `devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), section "How"). Plan base:
the branch at `51df832d`, on `origin/main` at `d38f61f0`; no fetch was made for this plan.

In this file and in tasks.md a login is written `<login>`, a name after a home folder `<name>`, and
the handle of the two retros `<handle>`, never literally, so that the files pass the check they
describe and quote no account name.

## Why

The sibling scrub left the owner's login in the dashed Claude project-folder names of the archive
(`-Users-<name>-...`, `-home-<name>-...`), which the home-path check of `scripts/check.py` does not
flag: on the plan base 432 lines of `openspec/changes/archive/` hold one, 431 with the owner's login.
63 more lines name a login as a system account (an `ls -l` owner or group column, a retro handle, a
quoted search pattern). The repository is public.

## What Changes

- **The check.** `scripts/check.py` gains a second pattern, `HOME_SLUG`: `-Users-` or `-home-`
  followed by a letter or a digit, in any letter case, at a name start (the line's start, a space, a
  tab, a quote, a backtick, `=`, `:`, `(` or `/`) or right after a letter or a digit and a dash (a
  slug inside a slug, `devkit--home-<name>`). `check_changes_home_path()` refuses a line that matches
  `HOME_PATH` or `HOME_SLUG`, with the same report line `<path>:<line>: absolute home path (write
  $HOME)`, one problem per line. A word (`archive-home-path-scrub`), a flag (` --home-dir`) and the
  written form `$HOME-repos` pass. `HOME_PATH` is unchanged.
- **The scrub.** One script, kept in the change as `proof/scrub.py`, takes the logins, the handle and
  the kept person-name phrases as arguments (no name is written in it), works on bytes line by line,
  and keeps every other byte and every line count. Its four rules: a dashed home name becomes `$HOME`
  (`-home-<name>-repos-devkit` becomes `$HOME-repos-devkit`; the rule is the check's, so the one
  generic example, line 30 of `openspec/changes/archive/2026-11-24-stage-models/design.md`, is
  rewritten too); an `ls -l` owner or group column equal to a login becomes `user`; `The owner
  (<handle>)` becomes `The owner`; in a quoted search pattern, a login right after `"` and before `\|`
  becomes the literal text `<login>`. A verify mode compares each archive file with the plan base and prints counts and paths
  only. On the plan base: 495 lines in 149 archive files (432 slug, 60 `ls -l`, 2 handle, 1 pattern).
  The scrub is its own commit, holding archive files only.
- **The tests**, in `plugins/openspec/hooks/check-home-path.test.mjs`: 18 new tests (13 refused, one
  per boundary, form and case; 5 passed); from 34 to 52 tests. No new file: `scripts/test-map.json`
  is unchanged (it maps `scripts/check.py` to the test file already).
- **The document.** The sentence of `CONTRIBUTING.md` (line 23) and the docstrings of
  `scripts/check.py` name the dashed form.
- `.openspec.yaml` sets `skip_specs: true`: no capability spec states the home-path rule, and the
  check is repository tooling no pack ships. `release.md` states `packs: []`.

Non-goals (requirements.md, Out of scope): rewriting Git history; the person's name in prose (5
archive lines keep the first name written as a person), in the owner lines, the manifests and
LICENSE; login-bearing text outside `openspec/changes/` (`openspec/specs/`, test fixtures such as
`plugins/openspec/hooks/stage-models-spend.test.mjs`); no edit to `CLAUDE.md` or
`openspec/standing-answers.md`.

## Acceptance criteria

Copied from requirements.md, with their ids.

- AC-1: `dashed-slug-refused` — a file under `openspec/changes/`, the archive included, that holds a dashed
  home folder name makes `python3 scripts/check.py` fail with the file's path and line; its test fails when the
  extension is removed.
- AC-2: `words-with-home-pass` — a name such as `archive-home-path-scrub`, a CLI flag such as `--home-dir` and
  `$HOME-repos` pass the check.
- AC-3: `archive-has-no-dashed-slug` — no file under `openspec/changes/` holds a dashed home folder name.
- AC-4: `archive-has-no-account-login` — no file under `openspec/changes/` holds the owner's login as a system
  account name.
- AC-5: `no-other-text-changed` — every rewritten line differs from the plan base only by the stated
  replacements, and no file under the archive gains or loses a line; shown by a proof that quotes no login.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None (`skip_specs: true`).

## Impact

- `openspec/changes/archive/`: 149 files, 495 lines rewritten; no file added, moved or removed. No
  test reads a rewritten archive line (the three tests that read archived `approval.md` files read
  files the scrub leaves unchanged).
- `scripts/check.py`: one constant, one condition, two docstrings; run by every gate and the `check`
  CI job. No pack ships it.
- `plugins/openspec/hooks/check-home-path.test.mjs`: from 34 to 52 tests.
- `CONTRIBUTING.md`: one sentence.
- `openspec/changes/archive-project-slug-scrub/proof/scrub.py`: the scrub and its verify mode, kept
  for the review.
- Packs: none (`release.md`, `packs: []`).
- Dependencies: `archive-home-path-scrub` (archived). A later base merge that brings an archive file
  holding a dashed home name or a login is scrubbed by a re-run of the same script before the
  evidence gate (tasks.md, Workflow follow-up).

## Decisions cited

- ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`): the scrubbed
  archive files are own files of this change.
- ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`) and ADR 0036
  (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the suite runs by file and a
  change runs the tests its files map to.
- ADR 0041 (`docs/adr/0041-git-seam-tests.md`): the new tests spawn no git.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`): the release note.
- ADR 0052 (`docs/adr/0052-lite-plan-approval.md`): the plan is approved before `implement`.

No new ADR. Open decisions inherited: none.

## Exit criteria

Phase 1: `python3 scripts/check.py` exits 0. Phase 2:
`node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` and
`python3 scripts/check.py` exit 0. Phase 3 (the evidence gate, after the coordinator's slot):
`node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` exit 0.
`openspec validate archive-project-slug-scrub --type change --strict` passes.
