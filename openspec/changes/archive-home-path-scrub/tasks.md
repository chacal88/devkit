<!-- devkit-stage tasks result=passed attempt=1 commit=8dc22683ffa99c1b7b88f8e28a9d479ed70a6501 -->
# Tasks

Change: `archive-home-path-scrub` · Date: 2026-12-10 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[release.md](release.md)). Plan base: `8dc22683`, which merged `origin/main` at `b16e4f2d`.

The plan files, this one included, are not edited after the plan approval but for ticks: each task's
box is ticked in this file when the task is done, the loop reads the ticks here, and a tick does not
make the approval stale, while any other edit of a plan file does. Results and notes go to
`evidence.md` or `proof/`, never into this file.

In this file a home path is written with `<name>` or `${NAME}`, never with a name, and the owner's
name is written `<owner>` (the first name, lower case), `<Owner>` (the same, capitalised) and
`<user>` (an ERE group of the owner's login names on his two machines, `(<login-a>|<login-b>)`). The
conducting session substitutes them when it runs a command and writes the placeholders, never the
name, into `proof/` and `evidence.md`. `<scratchpad>` is the conducting session's scratchpad folder,
outside the repository.

## How

- H-1 The check, in `scripts/check.py`. In `check_changes_home_path()` (line 442) the line
  `parts = f.relative_to(changes).parts` goes, and the condition
  `if not f.is_file() or parts[0] == "archive" or SKIP_DIRS.intersection(f.relative_to(ROOT).parts):`
  becomes `if not f.is_file() or SKIP_DIRS.intersection(f.relative_to(ROOT).parts):`. A change folder
  whose name starts with `archive` (`archive-notes`) was read before and still is. The docstring
  (line 443) becomes: `Every file of any extension under openspec/changes/, the archive included, holds
  no home path that names a user (public repository); a home folder is matched in any letter case and
  only at a path start (HOME_PATH).` The module docstring bullet keeps line 16 and its line 17 becomes
  `` `openspec/changes/`, the archive included: write `$HOME`. `` (two leading spaces). Nothing else
  changes: `HOME_PATH`, the decoding, the one-problem-per-line rule, the message, and the archive
  skip of the active-change `decisions.md` reader (line 401, `folder.name != "archive"`), which is
  another check.
- H-2 The tests, in `plugins/openspec/hooks/check-home-path.test.mjs`.
  - Header. Line 1 becomes
    `// node --test --test-name-pattern="^(check-py-home-path|archive-home-path-scrub)" plugins/openspec/hooks/check-home-path.test.mjs`,
    so the run line still selects every test. Line 2 says the check refuses a home path that names a
    user `in a file under openspec/changes/, the archive included` (it said `in a file of an active
    change`). The invariant (line 4) becomes: `a file under openspec/changes/, the archive included,
    that names a home folder at a path start, in any letter case, fails scripts/check.py, with its
    path and line; a home folder in the middle of a longer path, other folders and the written forms
    $HOME, ~ and <name> pass.` Layer and suite stay (`Layer: scripts/check.py, run as a process on a
    scratch root.` `Suite: check-home-path.`).
  - The test that said the archive passes. `check-py-home-path AC-3 the archive and places outside the
    changes are not refused` pins the rule this change replaces: its case I1 writes `FORMS.mac` into
    `openspec/changes/archive/2026-01-01-old/tasks.md` and asserts exit 0. Decision: I1 leaves the
    case table, and its opposite is P-1 below (the same file, the same form, now refused); the test is
    renamed `check-py-home-path AC-3 places outside the changes and node_modules are not refused` and
    keeps I2, I3 and I4 unchanged, ids included. Every other old test stays as it is, and passes before
    and after H-1: none writes under `openspec/changes/archive/`. The `archive-notes` test
    (`check-py-home-path AC-1 a change folder whose name starts with archive is read`) is AC-4's test
    and stays unchanged.
  - A constant `ARCHIVED = 'openspec/changes/archive/2026-01-01-old/tasks.md'` (I1's path) and a helper
    `assertRefusedArchived(text)`, written like `assertRefusedForm`: it writes `# Tasks\nsee ${text}\n`
    to `ARCHIVED` and asserts `code` 1 and `refused(out)` equal to exactly `[line(ARCHIVED, 2)]`.
  - Six new tests, each on its own scratch root, each name starting with `archive-home-path-scrub`,
    after the last test of the file, in this order:
    - P-1 `archive-home-path-scrub P-1 a Users path in an archived change fails the check`:
      `assertRefusedArchived(FORMS.mac)`.
    - P-2 `archive-home-path-scrub P-2 a home path in an archived change fails the check`:
      `assertRefusedArchived(FORMS.linux)`.
    - P-3 `archive-home-path-scrub P-3 a drive path with backslashes in an archived change fails the check`:
      `assertRefusedArchived(FORMS.winBack)`.
    - P-4 `archive-home-path-scrub P-4 a drive path with slashes in an archived change fails the check`:
      `assertRefusedArchived(FORMS.winSlash)`.
    - P-5 `archive-home-path-scrub P-5 a proof file of an archived change is read whatever its extension`:
      the file `openspec/changes/archive/2026-01-01-old/proof/run.jsonl` holds `{"a":1}` on line 1 and
      `` at file://${FORMS.mac}.mjs:1:2 `` on line 2 (a stack-trace URL, the archive's commonest
      form); it asserts `code` 1 and exactly `[line(<that file>, 2)]`.
    - P-6 `archive-home-path-scrub P-6 the written form $HOME in an archived change passes the check`:
      `ARCHIVED` holds `# Tasks`, `see $HOME/x` and `at file://$HOME/x.mjs:1:2` (the scrub's two
      output forms, written in a single-quoted string so `$HOME` stays literal); it asserts `code` 0
      and `out.trim()` equal to `all checks passed`.
  - The file goes from 28 to 34 tests. Every form is built from `NAME = 'alice'` and `FORMS`, so no
    name is written after a home folder in the file. No test spawns git (ADR 0041).
- H-3 The scrub script, `<scratchpad>/scrub.py`, run from the worktree root (it is not committed; its
  behaviour is this paragraph, so a lost scratchpad is refilled from it). It walks every file under
  `openspec/changes/archive/` (`os.walk`, file names sorted), reads each file as bytes and searches
  the bytes pattern `/(?:Users|home)/[A-Za-z0-9][A-Za-z0-9_-]*`: a home folder (`/Users/` or `/home/`,
  in that letter case) followed by a name (a letter or a digit, then letters, digits, `_` and `-`).
  A file with no match is skipped and never opened for writing. For a file with matches it adds one
  to `files`, the number of matches to `replacements` and the number of lines (split on `\n`) holding
  a match to `lines`; without `--dry-run` it writes the file back with every match replaced by the
  literal `$HOME`, every other byte unchanged (an undecodable byte stays). It prints one line
  `files=<n> lines=<n> replacements=<n>`. `$HOME` does not match the pattern, so a second run prints
  `files=0 lines=0 replacements=0` (idempotent). Its rule is wider than `HOME_PATH` on purpose: case
  sensitive but unanchored, it rewrites every home folder written in the archive, a mid-path one too.
  On the plan base the dry run prints `files=537 lines=3164 replacements=3971`; `HOME_PATH` refuses
  3163 of those lines (the other one is the mid-path match at line 30 of
  `openspec/changes/archive/2026-11-24-stage-models/proof/fix-run.jsonl`), and an in-memory run of the
  scrub followed by `HOME_PATH` over every archive line refuses none (so the archive holds no
  lower-case or drive form the scrub would miss). 2087 of the lines are stack-trace URLs
  (`file:///Users/<name>/...` on 811 lines, `file:///home/<name>/...` on 1276), which become
  `file://$HOME/...`. The collateral search made before this
  plan: every match follows a `/` (of `file://`), a quote, a space, `=`, a backtick, `(`, a line break
  or a line start; none is a folder named `home` in the middle of another path.
- H-4 The AC-2 check script, `<scratchpad>/scrub-check.py`, run from the worktree root (not committed
  either). Without an argument it compares the working tree with `HEAD` and runs before the scrub is
  staged; with `--commit <sha>` it compares that commit with its parent, so a reviewer can re-run it
  on the scrub commit. It lists the changed paths (`git diff --name-only`, or `git diff --name-only
  <sha>^ <sha>`) and fails on any path outside `openspec/changes/archive/`. For each path it reads the
  old bytes (`git show HEAD:<path>`, or `<sha>^:<path>`) and the new bytes (the file, or
  `<sha>:<path>`) and checks two things. W, the whole file: the old bytes with every match of the H-3
  pattern replaced by `$HOME` equal the new bytes. L, each line: old and new split on `\n` have the
  same number of lines, and each new line that differs from its old line, cut at every `$HOME`, each
  piece escaped and the pieces joined by `(?:\$HOME|<the H-3 pattern>)`, full-matches the old line
  (the alternation keeps a `$HOME` the old line already held: 11 changed lines on the plan base hold
  both). It prints `files=<n> lines=<n> replacements=<n> whole-file=<n> line-match=<n> mismatches=<n>`
  (`replacements` counted in the old bytes) and exits 0 only when `mismatches` is 0, `whole-file`
  equals `files`, `line-match` equals `lines`, and `files`, `lines` and `replacements` equal the dry
  run's.
- H-5 The document. `CONTRIBUTING.md` line 23, the last sentence of the paragraph that starts
  `A file under a change's proof/ holds extracted lines only`, reads: `scripts/check.py` refuses a home
  path that names a user (`/Users/`, `/home/` or `C:\Users\` followed by a name, in any letter case, at
  a path start) in any file under `openspec/changes/`, the archive included, naming the file and the
  line; write `$HOME` or `~`. No test pins that sentence: the tests that read `CONTRIBUTING.md`
  (`forced-failure-recipe`, `test-suite`, `guard`, `.test.mjs`) read other paragraphs (the forced
  failure recipe, the suite's times).
- H-6 The tests and scripts that read what this change touches, searched on the plan base:
  - `HOME_PATH`, `check_changes_home_path`, `refuses a home path`, `names a user`, `outside archive/`
    and `but archive/`: only `scripts/check.py`, `CONTRIBUTING.md` and `check-home-path.test.mjs`
    hold them among the suite's files, `scripts/` and `docs/`.
  - Readers of the real archive. `grep -rln "changes/archive"` over `plugins/`, `scripts/` and `docs/`
    lists test files and fixtures that write scratch archives (deliver-check, roadmap, train, change
    loop tests) and runtime readers (`deliver-check.mjs`, `archive-links.mjs`, `change-loop.mjs`,
    `guard.mjs`, `project-loop.mjs`, `roadmap-loop.mjs`), which read the archive of the project they
    run in, not a line of this repository's archive. Three tests read a real archived file:
    `roadmap-loop-upfront-board.test.mjs`, `change-loop-remote-state-locate.test.mjs` and
    `change-loop-compozy.test.mjs` read the `approval.md` of `roadmap-sessions-upfront`,
    `change-state` and `stage-roles` under `openspec/changes/archive/`; none of those three files holds
    a home folder, so the scrub leaves them unchanged. `scripts/check.py` reads the archive in
    `check_links` and `check_language` (every `.md` file): no Markdown link outside a code span in the
    archive holds a home folder (searched, 0 links), and `$HOME` is no prose marker. In `docs/`
    the hits are prose that names archived files.
  - `scripts/test-map.json`: unchanged. `check-home-path.test.mjs` stays the first item of the
    `scripts/check.py` list and the one item of its `direct` entry (pinned by `test-suite.test.mjs`,
    `OTHER_DIRECT_ENTRIES`); no file is added or moved.
- H-7 The selections the gates are expected to make (the runs' `selected` lines are the proof),
  read from `selectTests` in `scripts/test-suite.mjs`, not run. Own files: `scripts/check.py`,
  `plugins/openspec/hooks/check-home-path.test.mjs`, `CONTRIBUTING.md`, the change's folder and the
  scrubbed files under `openspec/changes/archive/`. An archived file takes no rule before S5: it is no
  suite test (the suite's folders are `plugins/openspec/hooks`, `plugins/openspec/skills/devkit/scripts`,
  `plugins/core/skills/review-change/scripts` and `plugins/compozy/kit/scripts`, so the two
  `.test.mjs` files under `openspec/changes/archive/2026-11-24-forced-merge-path/proof/` are not
  suite tests), no shared helper, and no map key covers it (the map's only `openspec` keys are
  `openspec/config.yaml` and `openspec/roadmap.md`); S5 (`openspec/`) selects nothing, and S8 reads
  only paths under `plugins/`. So the 537 files select no test, and the change's folder neither (S5).
  Gate 3.3 (direct tier): `scripts/check.py` takes its `direct` entry, `check-home-path.test.mjs`; the
  test file takes itself (S1) and the six scanners (S8: `git-seam`, `guard`, `test-map-documents`,
  `test-suite`, `test-tmp`, `unnumbered-adr-citations`); `CONTRIBUTING.md` is a map key with no
  `direct` entry, so it takes its full list (`forced-failure-recipe`, `guard`, `test-suite`): 8 files.
  Gate 4.4 (full tier): the 16 files of the `scripts/check.py` list, the four scanners not in it
  (`git-seam`, `test-map-documents`, `test-tmp`, `unnumbered-adr-citations`) and
  `forced-failure-recipe`: 21 files (each name `plugins/openspec/hooks/<name>.test.mjs`).
- H-8 The red runs. Phase 1 runs the new tests against the unchanged `scripts/check.py` (M0, the
  exclusion still in). Phase 4 runs one scratch edit of `scripts/check.py` (M1, the exclusion put back:
  ` or f.relative_to(changes).parts[0] == "archive"` inserted after `not f.is_file()` in the H-1
  condition), undone by copying the saved file back (never `git checkout --`). Expected failing tests,
  exactly (computed for this plan from the 34 tests, no suite run): M0 and M1 alike, P-1 to P-5 (5);
  the other 29 pass, P-6 among them (it passes with or without the exclusion: it pins that `$HOME` is
  not refused once the archive is read), and so does the `archive-notes` test.
- H-9 The owner's name left in the archive (AC-5), counted after the scrub, each a count of lines
  (`grep` prints one line per matching line), in this order of forms, a line counted in the first form
  it matches:
  - N0, every line: `grep -rIi -- '<owner>' openspec/changes/archive | wc -l`
  - N1, dashed Claude project slugs: `grep -rIiE -- '-(users|home)-<user>-' openspec/changes/archive | wc -l`
  - N2, an ssh user: `grep -rIiE -- 'ssh .*<user>|<user>@' openspec/changes/archive | grep -viE -- '-(users|home)-<user>-' | wc -l`
  - N3, the text name, with the owner line of every change among them:
    `grep -rIw -- '<Owner>' openspec/changes/archive | grep -viE -- '-(users|home)-<user>-|ssh .*<user>|<user>@' | wc -l`,
    and its owner-line part `grep -rI -- 'Owner: <Owner> (' openspec/changes/archive | wc -l`
  - N4, bare (the rest: an owner line in lower case, an `ls -l` owner column):
    `grep -rIi -- '<owner>' openspec/changes/archive | grep -viE -- '-(users|home)-<user>-|ssh .*<user>|<user>@' | grep -vw -- '<Owner>' | wc -l`;
    N1 + N2 + N3 + N4 equals N0.
  - N5, home folders left: `grep -rIE -- '/(Users|home)/[A-Za-z0-9]' openspec/changes/archive | wc -l`
    prints 0 (AC-1).
  These are known residuals, not failures (requirements.md, Assumptions and Out of scope). An
  in-memory run on the plan base, for orientation only, gave N0 960 lines in 600 files: N1 431, N2 0,
  N3 445 (438 owner lines), N4 84; the evidence reports the counts of the commands at its head.
- H-10 Runs. Every run of a test (1.2, 4.1 and the suite gates) waits for the coordinator's slot, runs
  as a background command of the tool, never with a shell `&`, never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists, with `env TMPDIR=/var/tmp/devkit-suite` before the
  command; an `evidence.md` row keeps the command as written here and names the prefix in its result
  column. In the isolated worktree each git command runs alone. A file under `proof/` holds extracted
  lines only (`CONTRIBUTING.md`): `# <command> at <git rev-parse HEAD>`, the failing test names, the
  `selected` and `suite:` lines or the counts, `# exit <code>`, the home folder written `$HOME` or `~`,
  the owner's name written with the placeholders above, and no fixture line, so the check passes on
  this change's own proof.
- H-11 Commits, made by the conducting session (the implementer never commits), in this order, so the
  review reads the scrub apart from the code and `python3 scripts/check.py` passes at every commit:
  - C1, after phase 1: the test file, `proof/red-base.txt` and the ticks of 1.x (the tests are red
    against the unchanged check; `check.py` passes, the test file is not under `openspec/changes/`).
  - C2, the scrub commit, after 2.2: only the files under `openspec/changes/archive/` (before it,
    `git diff --cached --name-only -- . ':!openspec/changes/archive/'` prints nothing).
  - C3: `proof/scrub.txt` and the ticks of 2.x.
  - C4, the code commit, after phase 3: `scripts/check.py`, `CONTRIBUTING.md`, `proof/gate-direct.txt`
    and the ticks of 3.x (green: the archive is already scrubbed).
  - C5: the proof files and ticks of phase 4.
  Rejected orders: the code before the scrub leaves a commit whose `check.py` refuses 3163 archive
  lines; the scrub and the code in one commit mixes a text diff of 537 files into the code review.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | no `/Users/<name>` left in the archive | 2.1 (second dry run `files=0`, grep empty); H-9 N5 prints 0 (its alternation holds both prefixes, so the row asserts each); gate 4.5 |
| AC-1 | no `/home/<name>` left in the archive | same commands as above; gate 4.5 |
| AC-1 | the check passes with the exclusion dropped | gate 3.4 and gate 4.5, real run 4.2 case R7 |
| AC-2 | every changed line differs only by the home folder becoming `$HOME` | 2.2, H-4 check L (`line-match` equals `lines`, `mismatches=0`) |
| AC-2 | a changed line that already held `$HOME` | 2.2, H-4 check L, its alternation (11 lines on the plan base) |
| AC-2 | nothing else in a file changed, and no file outside the archive | 2.2, H-4 check W and the path check; H-11 C2 |
| AC-3 | `/Users/<name>` form | P-1 (asserts code 1 and the exact `:2:` line); real run 4.2, case R1 |
| AC-3 | `/home/<name>` form | P-2 (same); real run 4.2, case R2 |
| AC-3 | `C:\Users\<name>` form | P-3 (same); real run 4.2, case R3 |
| AC-3 | `C:/Users/<name>` form | P-4 (same); real run 4.2, case R4 |
| AC-3 | a proof file of another extension, a stack-trace URL | P-5 (asserts code 1 and the exact `:2:` line) |
| AC-3 | `$HOME` in an archived change passes | P-6 (asserts code 0 and `all checks passed`); real run 4.2, case R5 |
| AC-3 | red with the exclusion in (tests first) | run 1.2, case M0: P-1 to P-5 fail (`proof/red-base.txt`) |
| AC-3 | red when the exclusion is back | run 4.1, case M1: P-1 to P-5 fail (`proof/red.txt`) |
| AC-4 | `archive-notes` is still read | the unchanged test `check-py-home-path AC-1 a change folder whose name starts with archive is read`, at every run; real run 4.2, case R6 |
| AC-5 | dashed project slugs | 4.3, H-9 N1 |
| AC-5 | an ssh user | 4.3, H-9 N2 |
| AC-5 | the text name, owner lines counted apart | 4.3, H-9 N3 and its owner-line part |
| AC-5 | bare | 4.3, H-9 N4 (and N1 + N2 + N3 + N4 = N0) |

## 1. The tests, red on the base (phase 1)

- [ ] 1.1 The tests (AC-3, AC-4): the H-2 edit of `plugins/openspec/hooks/check-home-path.test.mjs`.
  Check: `node --check plugins/openspec/hooks/check-home-path.test.mjs` exits 0;
  `grep -c "^test(" plugins/openspec/hooks/check-home-path.test.mjs` prints 34;
  `grep -c "^test('archive-home-path-scrub" plugins/openspec/hooks/check-home-path.test.mjs` prints 6
  (the six new names); `grep -c "the archive and places outside" plugins/openspec/hooks/check-home-path.test.mjs`
  prints 0; `grep -c "the archive included" plugins/openspec/hooks/check-home-path.test.mjs` prints 2
  (header lines 2 and 4; no test name holds it);
  `grep -niE "(/users/|/home/)[a-z0-9]" plugins/openspec/hooks/check-home-path.test.mjs` prints nothing
  (no line, the new test names included, writes a name after a home folder);
  `git diff origin/main -- scripts/check.py` prints nothing.
- [ ] 1.2 Conductor: the red run on the base (AC-3, M0), `scripts/check.py` unchanged. Run
  `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs` (H-10). Check: exit 1,
  and the failing tests are exactly P-1 to P-5 (H-8); the other 29 pass. The command, the failing
  names and the exit code saved as `openspec/changes/archive-home-path-scrub/proof/red-base.txt`
  (H-10); its `evidence.md` row reads `pass: red on the base as the plan expects`, with its counts,
  never `fail`.
- [ ] 1.3 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (the phase's suite run is the red run 1.2, which is no gate).

## 2. The scrub (phase 2)

- [ ] 2.1 Conductor: the scrub (AC-1), H-3, with no other edit in the working tree. Run
  `python3 <scratchpad>/scrub.py --dry-run`, then `python3 <scratchpad>/scrub.py`, then
  `python3 <scratchpad>/scrub.py --dry-run` again. Check: the first two print the same
  `files=<n> lines=<n> replacements=<n>` line (537, 3164 and 3971 on the plan base; a base merge
  since then may move them); the third prints `files=0 lines=0 replacements=0`;
  `git diff --name-only -- . ':!openspec/changes/archive/'` prints nothing;
  `git diff --shortstat -- openspec/changes/archive/` prints the dry run's `files` as files changed and
  its `lines` as both insertions and deletions;
  `grep -rlE -- '/(Users|home)/[A-Za-z0-9]' openspec/changes/archive` prints nothing.
- [ ] 2.2 Conductor: the AC-2 check, H-4, before the scrub is staged. Run
  `python3 <scratchpad>/scrub-check.py`. Check: exit 0, and its line reads `mismatches=0` with
  `whole-file` equal to `files` and `line-match` equal to `lines`. The three outputs of 2.1, the
  `--shortstat` line and this line, each under its `# <command> at <git rev-parse HEAD>` line and
  followed by `# exit <code>`, saved as `openspec/changes/archive-home-path-scrub/proof/scrub.txt`
  (H-10), written after the scrub commit C2 is made (H-11) so the commit holds archive files only.
- [ ] 2.3 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (links and language of the scrubbed Markdown files).

## 3. The check reads the archive (phase 3)

- [ ] 3.1 The check (AC-1, AC-3, AC-4): the H-1 edit of `scripts/check.py`. Check:
  `grep -c 'parts\[0\] == "archive"' scripts/check.py` prints 0;
  `grep -c 'folder.name != "archive"' scripts/check.py` prints 1;
  `grep -c "the archive included" scripts/check.py` prints 2 (the bullet's line 17 and the docstring);
  `git diff origin/main -- scripts/check.py` shows only line 17 of the module docstring, the removed
  `parts` line, the condition and the docstring of `check_changes_home_path()`;
  `python3 scripts/check.py` prints `all checks passed` and exits 0.
- [ ] 3.2 The document: the H-5 sentence in `CONTRIBUTING.md`. Check:
  `grep -c "the archive included" CONTRIBUTING.md` prints 1, on line 23;
  ``grep -c 'outside `archive/`' CONTRIBUTING.md`` prints 0; `python3 scripts/check.py` exits 0
  (links and language).
- [ ] 3.3 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-3, AC-4); output saved as `openspec/changes/archive-home-path-scrub/proof/gate-direct.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md` (H-7, H-10).
- [ ] 3.4 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-1, the archive read); its own `pass` row in `evidence.md` (H-10).

## 4. The red run, the real run, the name count and the evidence gate (phase 4)

- [ ] 4.1 Conductor: the red run with the exclusion back (AC-3, M1). Copy `scripts/check.py` to the
  scratchpad, make the H-8 M1 edit, run
  `node scripts/test-suite.mjs plugins/openspec/hooks/check-home-path.test.mjs` (H-10), then copy the
  saved file back. Check: exit 1 and the failing tests are exactly P-1 to P-5; after the restore `cmp`
  of `scripts/check.py` against the saved copy exits 0. The command, failing names and exit code
  saved as `openspec/changes/archive-home-path-scrub/proof/red.txt` (H-10); its `evidence.md` row reads
  `pass: red as the plan expects`, with its counts, never `fail`.
- [ ] 4.2 Conductor: the real run, no suite (AC-1, AC-3, AC-4). Make one scratch tree under the
  scratchpad, every line built with the name `alice`: R1 to R4,
  `openspec/changes/archive/2026-01-01-old/proof/r<n>.txt`, one line each, the mac, linux,
  backslash-drive and slash-drive forms after `see `; R5 the same folder's `r5.md` holding
  `see $HOME/x`; R6 `openspec/changes/archive-notes/r6.md` holding the mac form after `see `. Run
  `python3 scripts/check.py --root <tree>` from the worktree, then remove the tree; R7: run
  `python3 scripts/check.py` on the worktree. Check: the first run exits 1 and prints exactly the five
  `<path>:1: absolute home path (write $HOME)` lines of R1 to R4 and R6, none for R5; R7 prints
  `all checks passed` and exits 0. Both commands, their exit codes and output saved as
  `openspec/changes/archive-home-path-scrub/proof/real-run.txt` (H-10, no fixture line).
- [ ] 4.3 Conductor: the name count (AC-5, and N5 for AC-1). Run the H-9 commands with the
  placeholders substituted. Check: N5 prints 0; N1 + N2 + N3 + N4 equals N0. Each command, written
  with its placeholders, and its count saved as
  `openspec/changes/archive-home-path-scrub/proof/owner-name.txt` (H-10); `grep -ci -- '<owner>'` on that
  file, substituted, prints 0.
- [ ] 4.4 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-4); output saved as `openspec/changes/archive-home-path-scrub/proof/gate-evidence.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-7, H-10).
- [ ] 4.5 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-1); its output and exit line saved as `openspec/changes/archive-home-path-scrub/proof/gate-check.txt`; its own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-10).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- After any merge of `origin/main` (no fetch was made for this plan) and before the evidence gate,
  the conductor runs `python3 <scratchpad>/scrub.py --dry-run`: a base merge that brings an archive
  folder holding a home folder shows `files` above 0. Then it runs the script again (idempotent),
  checks the result with `python3 <scratchpad>/scrub-check.py`, commits the rewritten archive files
  alone, appends the outputs to `proof/scrub.txt` in a following commit, and redoes 4.3 to 4.5. A
  merge that touches `scripts/check.py`, `check-home-path.test.mjs`, `CONTRIBUTING.md` or the
  `scripts/check.py` key of `scripts/test-map.json` redoes 3.1 to 4.5 on the merged head, and edits
  `proposal.md` and this file in the same commit when a line, path or count changes.
- The pr-verifier writes `evidence.md` from the gates and from `proof/red-base.txt`,
  `proof/scrub.txt`, `proof/red.txt`, `proof/real-run.txt` and `proof/owner-name.txt`, one row per
  variant of the test table. It computes the AC-5 counts again with the H-9 commands, the conductor
  giving it the substitutions in its brief, and reports them by form with the placeholders, never the
  name.
- The conductor gives each reviewer the commit ids C2 and C4 (H-11) and the `proof/scrub.txt` result,
  so the review reads the code commit apart from the 537-file scrub and need not re-run it
  (`python3 <scratchpad>/scrub-check.py --commit <C2>` re-checks it).
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
