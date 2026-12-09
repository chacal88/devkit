<!-- devkit-stage tasks result=passed attempt=1 commit=09fb8ab747164af86274b9161eb17e8b37011394 -->
# Tasks

Change: `check-py-home-path-in-changes` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[release.md](release.md)). Plan base: `09fb8ab7` on `origin/main` at `3784d582`.

## How

- H-1 The check, in `scripts/check.py`. A module constant `HOME_PATH`, the pattern
  `(?:/Users/|/home/|C:[\\/]Users[\\/])[A-Za-z0-9]` (a name starts with a letter or a digit, so a
  placeholder in angle brackets, `$HOME`, `~` and a bare `/home/` word do not match; the pattern is
  case-sensitive, so a lower-case drive letter is not refused). A function
  `check_changes_home_path()`, written in the style of the other `check_*` functions: when
  `ROOT/openspec/changes` is not a folder it returns; otherwise it walks `sorted(...rglob("*"))` of
  that folder and keeps a path only when it is a file, its first part under `openspec/changes/` is not
  exactly `archive` (a change folder whose name starts with `archive`, such as `archive-notes`, is
  read), and none of its parts is in `SKIP_DIRS`. It reads the bytes, decodes them as UTF-8 with
  `errors="replace"` (any extension, binary files too; an undecodable byte never stops the run),
  splits on `"\n"` so the line number is the one `grep -n` gives, and for each line that
  `HOME_PATH.search` matches appends one problem, whatever the number of matches on the line:
  `f"{rel}:{n}: absolute home path (write $HOME)"`, `rel` the path relative to `ROOT` with `/`
  (`as_posix()`). `main()` calls it on the line after `check_adrs()`. The module docstring gains one
  bullet: no home path that names a user (`/Users/<name>`, `/home/<name>`, `C:\Users\<name>`) in a
  file under `openspec/changes/` outside `archive/`. No other function changes.
- H-2 The tests, in the new file `plugins/openspec/hooks/check-home-path.test.mjs`. Header comment as
  the suite's files write it (how to run it alone, then `Invariant: a file of an active change that
  names a home folder fails scripts/check.py, with its path and line; the archive, other folders and
  the written forms $HOME, ~ and <name> pass.` `Layer: scripts/check.py, run as a process on a scratch
  root.` `Suite: check-home-path.`). Imports and helper copied from the `lint()` helper of
  `plugins/openspec/hooks/validate-type.test.mjs`: `tmpFolder('devkit-check-home-path-')`, `put(root,
  files)`, `spawnSync('python3', [CHECK_PY, '--root', root])`, returning `{ code, out }`; a helper
  `refused(out)` returns the sorted lines of the output that end with
  `: absolute home path (write $HOME)`. The fixture name is the constant `NAME = 'alice'`; the four
  forms are built from it (`/Users/${NAME}/x`, `/home/${NAME}/x`, the backslash form
  `C:\\Users\\${NAME}\\x` in the source, and `C:/Users/${NAME}/x`); no real name, host or project
  appears in the file. Every name starts with `check-py-home-path`. Tests, each on its own scratch root
  (`<id>` is `demo`):
  - T-1 to T-4, one per form (AC-1, V1 to V4): `openspec/changes/demo/tasks.md` holds the form on line
    2 → `code` 1 and `refused(out)` equals exactly `['openspec/changes/demo/tasks.md:2: absolute home path (write $HOME)']`.
  - T-5 (AC-1, any extension): `openspec/changes/demo/proof/x.txt` holds the first form on line 1 →
    code 1 and exactly that file's `:1:` line.
  - T-6 (AC-1, the line number): a file whose lines 1 and 2 are clean and whose line 3 holds two forms
    → code 1 and exactly one line, `openspec/changes/demo/tasks.md:3: ...`.
  - T-7 (AC-1, the archive skip's negative): `openspec/changes/archive-notes/tasks.md` holds a form →
    code 1 and that file's line.
  - T-8 (AC-2, the kept forms): for each case, a scratch root whose `openspec/changes/demo/tasks.md`
    holds it, asserting for each `code` 0 and `out.trim()` equal to `all checks passed`, with the case
    in the message: K1 `$HOME/Documents/x`, K2 `~/Documents/x`, K3 `/Users/<name>/x`, K4
    `/home/<name>/x`, K5 `C:\Users\<name>\x`, K6 the words `a bare /home/ folder`, K7 an empty file,
    K8 a file of the bytes `0xff 0xfe` and a line `$HOME` (undecodable bytes, no problem, no
    traceback: the output holds no `Traceback`).
  - T-9 (AC-3, the ignored places): for each case its own scratch root holding the first form,
    asserting for each code 0 and `all checks passed`: I1 `openspec/changes/archive/2026-01-01-old/tasks.md`,
    I2 `docs/notes.md`, I3 `plugins/demo/notes.txt`, I4 `openspec/changes/demo/node_modules/x.js`.
  No test spawns git (ADR 0041); none reads the repository's history or `openspec/roadmap.md`.
- H-3 The map and its pin. `scripts/test-map.json`: `plugins/openspec/hooks/check-home-path.test.mjs`
  becomes the first item of the `files` list of the exact key `scripts/check.py` (the list stays
  sorted), and the `direct` key gains, after its last key
  `plugins/openspec/skills/devkit/templates/config.yaml` (the keys stay sorted), the entry
  `"scripts/check.py": ["plugins/openspec/hooks/check-home-path.test.mjs"]`. The new file is the
  only suite file written for `scripts/check.py` alone; the other 15 of its list are written for
  another script or a shipped text and test one rule of `check.py` among others, so they stay in the
  full tier only (ADR 0037 decision 5; its stated negative, a narrower direct tier, is covered by the
  full `--own-files` run at the evidence gate). `plugins/openspec/hooks/test-suite.test.mjs`: the test
  `fast-suite AC-8 the repository's map gives each hook script its direct entry` (line 2567) asserts
  `map.direct` with `deepEqual`; its invariant (the `direct` key holds exactly the decided entries),
  layer (the data of `scripts/test-map.json`) and suite (`test-suite.test.mjs`) stay, and the table
  `OTHER_DIRECT_ENTRIES` (line 2565) gains `'scripts/check.py': [`${HOOKS}/check-home-path${TEST_EXT}`]`;
  the comment above it (line 2564) and the invariant comment (line 2515) name the new entry. No other
  line of that file changes.
- H-4 The document. `CONTRIBUTING.md`, the paragraph that starts `A file under a change's proof/
  holds extracted lines only` (line 23), gains a last sentence: `scripts/check.py` refuses a home
  path that names a user (`/Users/`, `/home/` or `C:\Users\` followed by a name) in any file under
  `openspec/changes/` outside `archive/`, naming the file and the line; write `$HOME` or `~`.
- H-5 The tests that pin what this change touches, searched on the plan base:
  - `all checks passed`: `validate-type.test.mjs:175`, `version-pin.test.mjs:937` and `:958`,
    `test-suite.test.mjs:563` and `:570`. Each runs `check.py --root` on a scratch root that holds no
    `openspec/changes/` folder, so the new check reads nothing there: unchanged.
  - Scratch roots that do hold `openspec/changes/`: `release-note.test.mjs` (`adrRepo`, line 1004,
    with `decisions.md` files holding `- ADR:` lines only): no home path, unchanged.
  - The real map (test lines): `test-suite.test.mjs:1442` (`mapProblems` stays empty: both entries
    meet M1 to M8), `:2567` (edited, H-3), `:2601` (the template's entry, unchanged), `:2627` (keys
    that list `roadmap-named.test.mjs`: `scripts/check.py` does not), `git-seam.test.mjs:506`,
    `guard.test.mjs:2527` and `:2555`, `test-map-skills.test.mjs:80`: none names `scripts/check.py`'s
    list or a direct key of it; unchanged.
  - The order of the checks in `main()`, the docstring and the message: no test file names
    `check_adrs`, `Repository checks run in CI` or `absolute home path` on the plan base.
  - The suite's file count: `test-suite.test.mjs:1002` computes the nested limit from the live count;
    99 to 100 files keeps `placeBytes` at 3, so the `CONTRIBUTING.md` figures stay true.
- H-6 Runs. Every run of a test (2.1 and both gates) waits for the coordinator's slot, runs as a
  background command of the tool, never with a shell `&`, never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists, with `env TMPDIR=/var/tmp/devkit-suite` before the
  command; an `evidence.md` row keeps the command as written here and names the prefix in its result
  column. In the isolated worktree each git command runs alone. A file under `proof/` holds extracted
  lines only (`CONTRIBUTING.md`): `# <command> at <git rev-parse HEAD>`, the failing test names, the
  `selected` and `suite:` lines, `# exit <code>`, the home folder written `~`, and no fixture line, so
  the check of this change passes on its own proof (every gate's `python3 scripts/check.py` part reads
  this change's folder).
- H-7 The selections the gates are expected to make (the runs' `selected` lines are the proof): the
  gate (the full tier; the one selective gate of this change, since phase 2 edits no product file)
  selects `check-home-path.test.mjs` (its direct entry, and itself), the scanners
  `git-seam`, `guard`, `test-suite`, `test-tmp` and `unnumbered-adr-citations` (rule S8, for the two
  test files), and `test-map-skills` and `test-suite` (the `scripts/test-map.json` key), 7 files, and the
  15 files of the `scripts/check.py` list, 20 files in all. `CONTRIBUTING.md` selects
  nothing (S6), the change's folder nothing (S5).

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | V1: `/Users/<name>/` | T-1 (asserts code 1 and the exact `:2:` line); real run 2.2, case R1 |
| AC-1 | V2: `/home/<name>/` | T-2 (same assertions); real run 2.2, case R2 |
| AC-1 | V3: `C:\Users\<name>\` | T-3 (same assertions); real run 2.2, case R3 |
| AC-1 | V4: `C:/Users/<name>/` | T-4 (same assertions); real run 2.2, case R4 |
| AC-1 | a file that is not Markdown | T-5 |
| AC-1 | the line number, two forms on one line | T-6 |
| AC-1 | a change folder named `archive-notes` is read | T-7 |
| AC-2 | `$HOME` | T-8, case K1 (asserts code 0 and `all checks passed` for it) |
| AC-2 | `~` | T-8, case K2 (same, for it) |
| AC-2 | an angle-bracket placeholder | T-8, cases K3, K4 and K5 (one per form, each asserted) |
| AC-2 | extra negatives: a bare `/home/` word, an empty file, undecodable bytes | T-8, cases K6, K7 and K8 (each asserted; K8 also asserts no `Traceback`) |
| AC-3 | a file under `openspec/changes/archive/` | T-9, case I1; real run 2.2, case R5 |
| AC-3 | a file outside `openspec/changes/` | T-9, cases I2 (`docs/`) and I3 (`plugins/`), each asserted; real run 2.2, case R6 |
| AC-3 | a `node_modules` folder inside a change | T-9, case I4 |
| AC-4 | the check absent (the base's `check.py`) | run 2.1, case M0 (`proof/red.txt`) |
| AC-4 | the call removed from `main()` | run 2.1, case M1 (`proof/red.txt`) |
| AC-2 | the name class pinned | run 2.1, case M2: T-8 fails on K3 to K6 |
| AC-3 | the archive skip pinned | run 2.1, case M3: T-9 fails on I1 |
| AC-5 | the repository passes | gate 2.4; real run 2.2, case R7 |

## 1. The check, its tests and the map (phase 1)

- [x] 1.1 The tests (AC-1, AC-2, AC-3): write `plugins/openspec/hooks/check-home-path.test.mjs` as H-2
  states. Check: `node --check plugins/openspec/hooks/check-home-path.test.mjs` exits 0, the file
  holds nine `test(` calls whose names start with `check-py-home-path`, and `grep -nE "/Users/[a-z]|/home/[a-z]" plugins/openspec/hooks/check-home-path.test.mjs`
  prints nothing (every form is built from `NAME`, no name is written after a home folder).
- [x] 1.2 The check (AC-1, AC-2, AC-3, AC-5): the H-1 edit of `scripts/check.py`, docstring included.
  Check: `grep -n "check_changes_home_path()" scripts/check.py` prints the definition and one call,
  the call on the line after `check_adrs()` in `main()`; `python3 scripts/check.py` prints
  `all checks passed` and exits 0.
- [x] 1.3 The map and its pin: the H-3 edits of `scripts/test-map.json` and
  `plugins/openspec/hooks/test-suite.test.mjs`. Check: `python3 -c` reading the map prints that the
  `files` list of `scripts/check.py` is sorted and starts with the new test, that `direct` keys are
  sorted and `direct["scripts/check.py"]` equals the one-item list; `git diff origin/main -- plugins/openspec/hooks/test-suite.test.mjs`
  shows only the `OTHER_DIRECT_ENTRIES` entry and the two comment lines.
- [x] 1.4 The document: the H-4 sentence in `CONTRIBUTING.md`. Check: `grep -c "refuses a home path that names a user" CONTRIBUTING.md`
  prints 1, on the line of the proof-file paragraph; `python3 scripts/check.py` exits 0 (links and language).

## 2. The red runs, the real run and the evidence gate (phase 2)

- [x] 2.1 Conductor: the red runs (AC-4, and the pins of AC-2 and AC-3), each a scratch edit of
  `scripts/check.py` undone before the next. First copy `scripts/check.py` to the scratchpad, outside
  the repository. M0: write the base's file over it (`git show origin/main:scripts/check.py`,
  redirected, as one plain command). M1: the branch's file with the `check_changes_home_path()` call
  of `main()` removed. M2: the branch's file with `[A-Za-z0-9]` removed from `HOME_PATH`. M3: the
  branch's file with the `archive` skip removed. For each, run
  `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs` (H-6), then copy the
  saved file back. Check: M0 and M1 exit 1 and their failing tests are exactly T-1 to T-7; M2 exits 1
  and its one failing test is T-8; M3 exits 1 and its one failing test is T-9; after the last restore
  `cmp` of `scripts/check.py` against the saved copy exits 0. The four cases, with their command,
  failing names and exit code, saved as `openspec/changes/check-py-home-path-in-changes/proof/red.txt`
  (H-6); its `evidence.md` rows read `pass: red on the base as the plan expects` (M0) and
  `pass: red as the plan expects` (M1 to M3), each with its counts, never `fail`.
- [x] 2.2 Conductor: the real run, no suite. Make one scratch tree under the scratchpad holding R1 to
  R4 (one file per form, `openspec/changes/demo/r<n>.md`, the form on line 1, built with the name
  `alice`), R5 (an archive file with a form) and R6 (`docs/notes.md` with a form), run
  `python3 scripts/check.py --root <tree>` from the worktree, then remove the tree; R7: run
  `python3 scripts/check.py` on the worktree. Check: the first run exits 1 and prints exactly the four
  `openspec/changes/demo/r<n>.md:1: absolute home path (write $HOME)` lines, none for R5 or R6; R7
  prints `all checks passed` and exits 0. Both commands, their exit codes and output saved as
  `openspec/changes/check-py-home-path-in-changes/proof/real-run.txt` (H-6, no fixture line).
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-4); output saved as `openspec/changes/check-py-home-path-in-changes/proof/gate-evidence.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-6, H-7).
- [x] 2.4 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-5); its output and exit line saved as `openspec/changes/check-py-home-path-in-changes/proof/gate-check.txt`; its own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-6).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- Before the review round the conductor merges `origin/main` (no fetch was made for this plan). A
  merge that touches `scripts/check.py`, the `scripts/check.py` key or the `direct` key of
  `scripts/test-map.json`, or `OTHER_DIRECT_ENTRIES` of `test-suite.test.mjs` redoes 1.1 to 2.4 on the
  merged head, and edits `proposal.md` and this file in the same commit when a line, path or count
  changes; a merge that brings a file under `openspec/changes/` with a home path fails the check, and
  that file's own change fixes it.
- The pr-verifier writes `evidence.md` from the gates, `proof/red.txt` and `proof/real-run.txt`, one
  row per variant of the test table.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
- The retro declares the roadmap line that scrubs the 537 archived files (requirements.md, Out of
  scope).
