<!-- devkit-stage tasks result=passed attempt=1 commit=51c9529e83b3512d971e6211a146649cad49bac9 -->
# Tasks

Change: `check-py-home-path-boundary` · Date: 2026-12-10 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[release.md](release.md)). Plan base: `51c9529e` on `origin/main` at `fa134c42`.

The plan files, this one included, are not edited after the plan approval but for ticks: each task's
box is ticked in this file when the task is done, the loop reads the ticks here, and a tick does not
make the approval stale, while any other edit of a plan file does. Results and notes go to
`evidence.md` or `proof/`, never into this file.

In this file a home path is written with `<name>` or `${NAME}`, never with a name, so that the file
passes both the check of the plan base and the check this change writes.

## How

- H-1 The pattern, in `scripts/check.py`. Line 40, today
  `HOME_PATH = re.compile(r"(?:/Users/|/home/|C:[\\/]Users[\\/])[A-Za-z0-9]")`, becomes
  `HOME_PATH = re.compile(r"(?:^|[ \t\"'`=:]|file://)(?:/users/|/home/|c:[\\/]users[\\/])[a-z0-9]", re.I)`.
  A path start is what the first group matches: the start of the line (`^`; the check searches each
  line on its own), a space, a tab, a double quote, a single quote, a backtick, `=`, a colon, or the
  text `file://`, right before the slash of `/users/` or `/home/`, or right before the `c:` of the
  drive form, so the drive is anchored the same way. `re.I` makes every letter of the three home
  folders, of the drive and of the name class case-insensitive. The owner's coordinator approved this
  anchor set on 2026-12-10 (requirements.md). The comment on line 39 becomes: a home folder at a path
  start (the line's start, a space, a tab, a quote, a backtick, `=`, a colon or `file://`), in any
  letter case, followed by a name (a letter or a digit); `$HOME`, `~`, `/Users/<name>/`, a bare
  `/home/` word and a home folder in the middle of a longer path do not match. The module docstring
  bullet (lines 16 and 17) reads: no home path that names a user (`/Users/<name>`, `/home/<name>`,
  `C:\\Users\\<name>`, in any letter case, at a path start) in a file under `openspec/changes/` outside
  `archive/`: write `$HOME`. The docstring of `check_changes_home_path()` (line 441) gains: a home
  folder is matched in any letter case and only at a path start (`HOME_PATH`). No other line of the
  file changes: the walk, the `archive` and `SKIP_DIRS` skips, the decoding, the one-problem-per-line
  rule and the message stay.
- H-2 The tests, in `plugins/openspec/hooks/check-home-path.test.mjs`. The header keeps its run lines,
  its layer and its suite (`Layer: scripts/check.py, run as a process on a scratch root.`
  `Suite: check-home-path.`); its invariant becomes: `a file of an active change that names a home
  folder at a path start, in any letter case, fails scripts/check.py, with its path and line; a home
  folder in the middle of a longer path, the archive, other folders and the written forms $HOME, ~ and
  <name> pass.` The fixture name stays the constant `NAME = 'alice'`, and every new form is built from
  it and from `FORMS`, so no name is written after a home folder in the file. Two helpers join
  `assertRefusedForm`: `assertRefusedLine(text)` writes `# Tasks\n${text}\n` to `TASKS` and asserts
  `code` 1 and `refused(out)` equal to exactly `[line(TASKS, 2)]`; `assertPassedLine(text)` writes the
  same file and asserts `code` 0 and `out.trim()` equal to `all checks passed`. The 19 new tests, each
  on its own scratch root, each name starting with `check-py-home-path-boundary`, in this order:
  - S-1 to S-3, the spellings (AC-1), each through `assertRefusedForm` (the form after `see `, on line
    2): S-1 a lower-case users folder `/users/${NAME}/x`; S-2 an upper-case home folder
    `/HOME/${NAME}/x`; S-3 a lower-case drive with backslashes, `c:\\users\\${NAME}\\x` in the source.
  - A-1 to A-10, the anchors (AC-2), each through `assertRefusedLine`, the anchor the one character
    (or `file://`) right before the home folder: A-1 line start, the line is `FORMS.mac`; A-2 space,
    `see ` before it; A-3 tab, `see\t` before it; A-4 double quote, `cd "` before it and `"` after;
    A-5 single quote, `cd '` before it and `'` after; A-6 backtick, `` see ` `` before it and a
    backtick after; A-7 `=`, `HOME=` before it; A-8 colon, `host:` before `FORMS.linux`; A-9
    `file://`, the line `at file://${FORMS.mac}.mjs:1:2` (a stack-trace URL); A-10 a drive after a
    space, `see ` before `FORMS.winBack`.
  - N-1 to N-6, the mid-path negatives (AC-3), each through `assertPassedLine`: N-1
    `/opt/users/${NAME}/x`; N-2 `a/home/${NAME}/x`; N-3 `/var/Users/${NAME}`; N-4
    `file:///x/Users/${NAME}/y` (a URL whose home folder is in the middle of its path); N-5
    `x/Users/${NAME}/y` (a word character right before the slash); N-6 `xC:\\Users\\${NAME}\\y` in the
    source (a word character right before the drive).
  The nine tests of the file stay as they are. None of them pins the old case-sensitive behaviour:
  the old H-1 said a lower-case drive letter is not refused, but no test asserts it (K1 to K8 of the
  test `check-py-home-path AC-2 the written forms and other text pass` hold no lower-case home folder
  followed by a name), so no test is replaced. Each of the nine keeps passing under the new pattern:
  V1 to V4 write the form after a space, the extension, line-number and `archive-notes` tests write it
  at a line start, and K1 to K8 and I1 to I4 match nothing new. No test spawns git (ADR 0041).
- H-3 The document. `CONTRIBUTING.md` line 23, the last sentence of the paragraph that starts
  `A file under a change's proof/ holds extracted lines only`, reads: `scripts/check.py` refuses a home
  path that names a user (`/Users/`, `/home/` or `C:\Users\` followed by a name, in any letter case, at
  a path start: the line's start, a space, a tab, a quote, a backtick, `=`, a colon or `file://`) in
  any file under `openspec/changes/` outside `archive/`, naming the file and the line; write `$HOME` or
  `~`.
- H-4 The tests that pin what this change touches, searched on the plan base:
  - `HOME_PATH`, `check_changes_home_path`, `refuses a home path` and `names a user`: only
    `scripts/check.py` and `check-home-path.test.mjs` hold them among the suite's files and scripts.
  - The test files that run `check.py` on a scratch root: `validate-type`, `guard`, `version-pin`,
    `release-note` and `test-suite` (`.test.mjs`). None writes a home folder under a scratch
    `openspec/changes/` (`release-note.test.mjs`'s `adrRepo` writes `- ADR:` lines only), and none
    holds a lower-case home folder followed by a name, so the wider case match finds nothing new there.
  - `guard.test.mjs` line 3424 holds `/Users/<user>/` in a sample prompt, not under a check run;
    `roadmap-board.test.mjs` test `T-20 fixtures/board.ts holds no home path` uses its own regex.
    Both unchanged.
  - `scripts/test-map.json`: unchanged. `check-home-path.test.mjs` is already the first item of the
    `files` list of `scripts/check.py` and the one item of its `direct` entry; no file is added or moved.
- H-5 The red runs. Phase 1 runs the new tests against the unchanged `scripts/check.py` (M0). Phase 3
  runs three scratch edits of `scripts/check.py`, each undone before the next by copying the saved file
  back (never `git checkout --`): M1 the case change removed, that is the `re.I` flag removed and the
  base's spelling of the second group and of the name class put back
  (`(?:/Users/|/home/|C:[\\/]Users[\\/])[A-Za-z0-9]` after the new anchor group): the new pattern is
  written in lower case, so removing the flag alone would also stop every capitalised form and would
  still refuse S-1 and S-3; M2 the anchor group `(?:^|[ \t\"'`=:]|file://)` removed; M3 the anchor
  group reduced to `(?:^)`. The expected failing tests, exactly (computed for this plan by applying
  each pattern to the lines of the 28 tests, no suite run):
  - M0 (8): S-1, S-2, S-3 (the old pattern is case-sensitive) and N-2 to N-6 (the old pattern matches
    in the middle of a path). N-1 passes on the base, because the old pattern does not match a
    lower-case `users`; M2 pins it.
  - M1 (3): S-1, S-2, S-3 (AC-4, the case half); every other test writes the base's spelling and
    passes.
  - M2 (6): N-1 to N-6 (AC-4, the anchor half).
  - M3 (16): A-2 to A-10, S-1 to S-3, and the four old tests `check-py-home-path AC-1 V1` to `V4` (each
    writes the form after a space); A-1 and the old tests that write the form at a line start pass.
    M3 pins the anchor set of AC-2, beyond AC-4.
- H-6 Runs. Every run of a test (1.2, 3.1 and the suite gates) waits for the coordinator's slot, runs
  as a background command of the tool, never with a shell `&`, never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists, with `env TMPDIR=/var/tmp/devkit-suite` before the
  command; an `evidence.md` row keeps the command as written here and names the prefix in its result
  column. In the isolated worktree each git command runs alone. A file under `proof/` holds extracted
  lines only (`CONTRIBUTING.md`): `# <command> at <git rev-parse HEAD>`, the failing test names, the
  `selected` and `suite:` lines, `# exit <code>`, the home folder written `~`, and no fixture line, so
  the check passes on this change's own proof under the base's pattern and under the new one.
- H-7 The selections the gates are expected to make (the runs' `selected` lines are the proof). Own
  files: `scripts/check.py`, `plugins/openspec/hooks/check-home-path.test.mjs`, `CONTRIBUTING.md` and
  the change's folder. Gate 2.3 (direct tier): `scripts/check.py` takes its `direct` entry,
  `check-home-path.test.mjs`; the test file takes itself (S1) and the five scanners (S8: `git-seam`,
  `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`); 6 files. Gate 3.3 (full tier): the 16
  files of the `scripts/check.py` list and the three scanners not in it (`git-seam`, `test-tmp`,
  `unnumbered-adr-citations`), 19 files. `CONTRIBUTING.md` selects nothing (S6), the change's folder
  nothing (S5).

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | a lower-case users folder | S-1 (asserts code 1 and the exact `:2:` line); real run 3.2, case R1 |
| AC-1 | an upper-case home folder | S-2 (same assertions); real run 3.2, case R2 |
| AC-1 | a lower-case drive | S-3 (same assertions); real run 3.2, case R3 |
| AC-2 | line start | A-1 (asserts code 1 and the exact `:2:` line) |
| AC-2 | space | A-2 (same) |
| AC-2 | tab | A-3 (same) |
| AC-2 | double quote | A-4 (same) |
| AC-2 | single quote | A-5 (same) |
| AC-2 | backtick | A-6 (same) |
| AC-2 | `=` | A-7 (same) |
| AC-2 | colon | A-8 (same); real run 3.2, case R4 |
| AC-2 | `file://` | A-9 (same); real run 3.2, case R5 |
| AC-2 | a `C:` drive after a space | A-10 (same) |
| AC-2 | the anchor set pinned | run 3.1, case M3: A-2 to A-10 fail |
| AC-3 | `/opt/users/<name>/x` | N-1 (asserts code 0 and `all checks passed`); real run 3.2, case R6 |
| AC-3 | `a/home/<name>/x` | N-2 (same); real run 3.2, case R7 |
| AC-3 | `/var/Users/<name>` | N-3 (same); real run 3.2, case R8 |
| AC-3 | extra negatives: a URL with a mid-path home folder, a word character before the slash, a word character before the drive | N-4, N-5, N-6 (each asserted) |
| AC-4 | the base's `check.py` (tests first) | run 1.2, case M0 (`proof/red-base.txt`) |
| AC-4 | the case flag removed | run 3.1, case M1: S-1 to S-3 fail (`proof/red.txt`) |
| AC-4 | the anchor removed | run 3.1, case M2: N-1 to N-6 fail (`proof/red.txt`) |
| AC-5 | the repository passes | gate 3.4; real run 3.2, case R9 |

## 1. The tests, red on the base (phase 1)

- [x] 1.1 The tests (AC-1, AC-2, AC-3): the H-2 edit of `plugins/openspec/hooks/check-home-path.test.mjs`.
  Check: `node --check plugins/openspec/hooks/check-home-path.test.mjs` exits 0;
  `grep -c "^test(" plugins/openspec/hooks/check-home-path.test.mjs` prints 28;
  `grep -c "^test('check-py-home-path-boundary" plugins/openspec/hooks/check-home-path.test.mjs`
  prints 19; `grep -niE "(/users/|/home/)[a-z0-9]" plugins/openspec/hooks/check-home-path.test.mjs`
  prints nothing (every form is built from `NAME`; no test name and no comment, the new ones included,
  writes a name after a home folder); `git diff origin/main -- scripts/check.py` prints nothing.
- [x] 1.2 Conductor: the red run on the base (AC-4, M0), `scripts/check.py` unchanged. Run
  `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs` (H-6). Check: exit 1,
  and the failing tests are exactly the eight H-5 names for M0 (S-1, S-2, S-3, N-2 to N-6); the other
  20 pass. The command, the failing names and the exit code saved as
  `openspec/changes/check-py-home-path-boundary/proof/red-base.txt` (H-6); its `evidence.md` row reads
  `pass: red on the base as the plan expects`, with its counts, never `fail`.
- [x] 1.3 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-5 on the base's pattern; the phase's suite run is the red run 1.2, which is no gate).

## 2. The pattern and its documents (phase 2)

- [x] 2.1 The pattern (AC-1, AC-2, AC-3): the H-1 edit of `scripts/check.py`. Check:
  `grep -c "^HOME_PATH = re.compile(.*, re.I)$" scripts/check.py` prints 1 (the language check's
  pattern on line 93 also ends with `re.I)` and does not start the line with `HOME_PATH`);
  `git diff origin/main -- scripts/check.py` shows only the `HOME_PATH` line, its comment, the
  docstring bullet and the docstring of `check_changes_home_path()`; `python3 scripts/check.py` prints
  `all checks passed` and exits 0.
- [x] 2.2 The document: the H-3 sentence in `CONTRIBUTING.md`. Check:
  `grep -c "in any letter case, at a path start" CONTRIBUTING.md` prints 1, on line 23;
  `python3 scripts/check.py` exits 0 (links and language).
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1, AC-2, AC-3); output saved as `openspec/changes/check-py-home-path-boundary/proof/gate-direct.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md` (H-6, H-7).
- [x] 2.4 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-5); its own `pass` row in `evidence.md` (H-6).

## 3. The red runs, the real run and the evidence gate (phase 3)

- [x] 3.1 Conductor: the red runs (AC-4, and the pin of AC-2), each a scratch edit of
  `scripts/check.py` undone before the next. First copy `scripts/check.py` to the scratchpad, outside
  the repository. M1, M2 and M3 as H-5 states; for each, run
  `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs` (H-6), then copy the
  saved file back. Check: each exits 1 and its failing tests are exactly the H-5 list (M1: 3, M2: 6,
  M3: 16); after the last restore `cmp` of `scripts/check.py` against the saved copy exits 0. The
  three cases, with their command, failing names and exit code, saved as
  `openspec/changes/check-py-home-path-boundary/proof/red.txt` (H-6); their `evidence.md` rows read
  `pass: red as the plan expects`, each with its counts, never `fail`.
- [x] 3.2 Conductor: the real run, no suite. Make one scratch tree under the scratchpad holding
  `openspec/changes/demo/r<n>.md` files, each with one line, built with the name `alice`: R1 a
  lower-case users folder, R2 an upper-case home folder, R3 a lower-case drive, R4 a home folder after
  `host:`, R5 a `file://` URL with a users folder, R6 the N-1 line, R7 the N-2 line, R8 the N-3 line;
  run `python3 scripts/check.py --root <tree>` from the worktree, then remove the tree; R9: run
  `python3 scripts/check.py` on the worktree. Check: the first run exits 1 and prints exactly the five
  `openspec/changes/demo/r<n>.md:1: absolute home path (write $HOME)` lines of R1 to R5, none for R6 to
  R8; R9 prints `all checks passed` and exits 0. Both commands, their exit codes and output saved as
  `openspec/changes/check-py-home-path-boundary/proof/real-run.txt` (H-6, no fixture line).
- [x] 3.3 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-4); output saved as `openspec/changes/check-py-home-path-boundary/proof/gate-evidence.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-6, H-7).
- [x] 3.4 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-5); its output and exit line saved as `openspec/changes/check-py-home-path-boundary/proof/gate-check.txt`; its own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-6).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- Before the review round the conductor merges `origin/main` (no fetch was made for this plan). A
  merge that touches `scripts/check.py` (the sibling `archive-home-path-scrub` edits
  `check_changes_home_path()`), `check-home-path.test.mjs` or the `scripts/check.py` key of
  `scripts/test-map.json` redoes 2.1 to 3.4 on the merged head, and edits `proposal.md` and this file in
  the same commit when a line, path or count changes; a merge that brings a file under
  `openspec/changes/` with a home path fails the check, and that file's own change fixes it.
- The pr-verifier writes `evidence.md` from the gates, `proof/red-base.txt`, `proof/red.txt` and
  `proof/real-run.txt`, one row per variant of the test table.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
