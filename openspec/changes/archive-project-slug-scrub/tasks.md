<!-- devkit-stage tasks result=passed attempt=1 commit=51df832df91f5163576597f64bcb31dbf799c389 -->
# Tasks

Change: `archive-project-slug-scrub` · Date: 2026-12-12 · Owner: the repository owner · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[release.md](release.md)). Plan base: `51df832d`, on `origin/main` at `d38f61f0`.

The plan files, this one included, are not edited after the plan approval but for ticks: each task's
box is ticked in this file when the task is done, the loop reads the ticks here, and a tick does not
make the approval stale, while any other edit of a plan file does. Results and notes go to
`evidence.md` or `proof/`, never into this file.

Placeholders: `<login-a>` and `<login-b>` are the owner's two machine logins (the `-Users-` and the
`-home-` names of the archive), `<handle>` the name in parentheses of the two retro lines, `<keep-1>`
the owner's full name and `<keep-2>` his first name followed by his public handle in parentheses (the
owner-line form). The conductor gives them to each command and writes only the placeholders into
`proof/` and `evidence.md`. `NAME` is the test file's fixture name, `alice`.

## How

- H-1 The check, `scripts/check.py`. After `HOME_PATH` (line 42) a comment and a constant:
  `# A Claude project-folder name of a home path (-Users-<name>, -home-<name>), in any letter case, at a`
  `# name start (the line's start, a space, a tab, a quote, a backtick, =, a colon, ( or /) or right after a`
  `# letter or a digit and a dash (a slug inside a slug): archive-home-path-scrub, --home-dir and $HOME-repos do not match.`
  and `HOME_SLUG = re.compile(r"(?:(?:^|[ \t\"'`=:(/])|(?<=[a-z0-9]-))-(?:users|home)-[a-z0-9]", re.I)`.
  In `check_changes_home_path()` the condition `if HOME_PATH.search(text_line):` becomes
  `if HOME_PATH.search(text_line) or HOME_SLUG.search(text_line):`; the message and the
  one-problem-per-line rule stay. Its docstring ends `...only at a path start (HOME_PATH), and a
  dashed project-folder name of one is refused too (HOME_SLUG).` The module docstring bullet (lines
  16-17) gains, after `at a path start)`, the words `nor its dashed project-folder name` followed by
  the two forms `-Users-<name>` and `-home-<name>` in backticks and parentheses. Nothing else changes.
- H-2 The tests, `plugins/openspec/hooks/check-home-path.test.mjs`. Header line 1's pattern becomes
  `^(check-py-home-path|archive-home-path-scrub|archive-project-slug-scrub)`; lines 2 and 4 add `or its
  dashed project-folder name` after `a home path that names a user` and after `names a home folder at
  a path start`, and line 4 adds `-Users-<name>` and `$HOME-repos` to the forms that pass. Eighteen
  tests after the last one, each name starting `archive-project-slug-scrub`, each on the existing
  helpers (no new helper), each form built from `NAME`:
  - Refused, code 1 and exactly the line-2 report: D-1 `a Users project slug in an archived change fails the check`
    (`assertRefusedArchived` of `~/.claude/projects/-Users-${NAME}-x`, boundary `/`); D-2 `a home
    project slug in an archived change fails the check` (the same with `-home-`); S-1 `a lower-case
    users slug fails the check` (`assertRefusedForm` of `-users-${NAME}-x`, after a space); B-1 to
    B-10 with `assertRefusedLine`, one per boundary, names `a dashed slug at the line start fails the
    check`, `... after a space ...`, `... after a tab ...`, `... after a double quote ...`, `... after
    a single quote ...`, `... after a backtick ...`, `... after an equals sign ...`, `... after a colon
    ...`, `... after an opening parenthesis ...`, and B-10 `a dashed slug inside a slug fails the check`
    (`repos-devkit--home-${NAME}-x`); B-1 to B-9 write `-Users-${NAME}-x` after their character.
  - Passed, code 0 and `all checks passed`, with `assertPassedLine`: N-1 `a word holding home passes
    the check` (`see archive-home-path-scrub`), N-2 `a home-dir flag passes the check` (`run
    --home-dir x`), N-3 `the written form $HOME-repos passes the check` (`see $HOME-repos-devkit`),
    N-4 `a dashed slug written with <name> passes the check` (`see -Users-<name>-x`), N-5 `a bare
    dashed home word passes the check` (`a bare -home- word`).
  - The file goes from 34 to 52 tests; none spawns git (ADR 0041). `scripts/test-map.json` is
    unchanged.
- H-3 The scrub, `openspec/changes/archive-project-slug-scrub/proof/scrub.py`, run from the worktree
  root as `python3 -I <script> <mode> --login <login-a> --login <login-b> --handle <handle> [--keep
  <phrase>]...`, mode `--dry-run`, `--write`, or `--verify <rev> [--at <rev>]`. The script holds no
  login, handle, name or home path. It reads every file of `git ls-files -z openspec/changes/archive`
  as bytes, splits on `\n`, applies four rules to each line and joins with `\n`, so every other byte
  and every line count stay; a file no rule changes is never opened for writing.
  - R1 slug: `(?:(?<![^ \t"'`=:(/])|(?<=[A-Za-z0-9]-))-(?:users|home)-[A-Za-z0-9][A-Za-z0-9_]*`,
    any letter case (the H-1 boundary, the whole name taken) becomes `$HOME`. It names no login, so
    the generic `-home-` example of `openspec/changes/archive/2026-11-24-stage-models/design.md` line
    30 is rewritten too.
  - R2 `ls -l`: in a line matching `([-dlcbps][-rwxsStT]{9}[@+.]?\s+\d+\s+)(\S+)(\s+)(\S+)(?=\s)`, the
    owner and group columns equal to a `--login` become `user`.
  - R3 handle: `The owner (<handle>)` becomes `The owner`.
  - R4 pattern: a `--login` right after `"` and before `\|` becomes the literal text `<login>`.
  - `--dry-run` and `--write` print one line
    `files=<n> lines=<n> slug-lines=<n> slug-matches=<n> ls-lines=<n> handle-lines=<n> pattern-lines=<n>`;
    on the plan base `files=149 lines=495 slug-lines=432 slug-matches=700 ls-lines=60 handle-lines=2
    pattern-lines=1` (no line takes two rules). The rules are idempotent: a run after the write prints
    every count 0.
  - `--verify <rev> [--at <rev>]` compares the archive at `<rev>` with the working tree (or with the
    commit given by `--at`): `paths-differ` counts a path on one side only, `line-count-differ` a
    file whose line count moved, `mismatches` a line that does not equal the four rules applied to
    the `<rev>` line (an unchanged line included, so no rule was missed and nothing else changed);
    each such failure prints `mismatch <path>:<line>`, path only. Over the target's archive it counts
    `left-slug` (lines R1 still matches), `left-ls` (lines R2 would still change), and, after blanking
    every `--keep` phrase in any letter case, `left-lower` and `left-capital` (lines holding a login or
    the handle as a whole word in any letter case, written in lower case, or else). It prints the
    dry-run line followed by
    `paths-differ=<n> line-count-differ=<n> mismatches=<n> left-slug=<n> left-ls=<n> left-lower=<n> left-capital=<n>`
    and exits 0 only when the first six are 0. On the plan base, after the write:
    `left-lower=0 left-capital=5` (the first name written as a person, kept; requirements.md).
  - Output is counts and paths only, never a line's content.
- H-4 The document. In `CONTRIBUTING.md` line 23, the sentence `scripts/check.py refuses a home path
  that names a user (...)` gains, after its closing parenthesis, `or its dashed project-folder name
  (`-Users-` or `-home-` followed by a name, at a name start or right after a letter or a digit and a
  dash)`. No test pins that sentence (searched: no test file holds `refuses a home path`).
- H-5 What reads the touched text, searched on the plan base: `HOME_PATH`, `check_changes_home_path`
  and `absolute home path` are only in `scripts/check.py` and the test file; no test runs
  `scripts/check.py` on input holding a dashed home name except this test file; the three tests that
  read archived `approval.md` files (`roadmap-sessions-upfront`, `change-state`, `stage-roles`) read
  files the scrub leaves unchanged; no Markdown link in the archive holds a dashed home name. The only
  dashed home name under `plugins/` and `scripts/` is a fixture of `stage-models-spend.test.mjs`,
  which the check does not read (out of scope).
- H-6 Runs. Every test run waits for the coordinator's slot, runs as a background command of the
  tool, never with a shell `&` and never while `/var/tmp/devkit-suite/whole-suite.lock` exists, with
  `env TMPDIR=/var/tmp/d` before the command; an `evidence.md` row keeps the command as written here
  and names the prefix in its result column. The `--own-files` gate (3.3) runs only after the
  coordinator gives the slot for it. A `proof/` file other than `scrub.py` holds extracted lines only:
  `# <command> at <git rev-parse HEAD>`, the failing test names, the `selected` and `suite:` lines or
  the counts, `# exit <code>`, placeholders for every name.
- H-7 The red runs, scratch edits of `scripts/check.py` copied to the scratchpad first and copied back
  after (never `git checkout --`), each on
  `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs`.
  Expected failures, exactly (computed from the 52 tests): M1, ` or HOME_SLUG.search(text_line)`
  removed: the 13 refused tests (D-1, D-2, S-1, B-1 to B-10); M2, the boundary group
  `(?:(?:^|[ \t\"'`=:(/])|(?<=[a-z0-9]-))` removed from `HOME_SLUG`: N-1 and N-2; M3, only
  `|(?<=[a-z0-9]-)` removed: B-10. Every other test passes in each run.
- H-8 Commits, by the conducting session, in order: C1, the scrub commit, only files under
  `openspec/changes/archive/`; C2, `proof/scrub.py`, `proof/scrub.txt` and the ticks of 1.x; C3, the
  code, tests, document, `proof/red.txt` and the ticks of 2.x; C4, the phase-3 proof files and ticks.
  `python3 scripts/check.py` passes at every commit. Rejected: the code before the scrub (a commit
  whose check refuses 432 lines); one commit for both (a 149-file text diff inside the code review).

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | `-Users-` form, in an archived change, after `/` | D-1 (code 1, exact line 2) |
| AC-1 | `-home-` form, in an archived change, after `/` | D-2 (same) |
| AC-1 | any letter case | S-1 (same) |
| AC-1 | each boundary: line start, space, tab, `"`, `'`, backtick, `=`, `:`, `(` | B-1 to B-9, one each (same) |
| AC-1 | a slug inside a slug | B-10 (same); M3 fails exactly B-10 |
| AC-1 | red when the extension is removed | run 2.5, M1: the 13 refused tests fail (`proof/red.txt`) |
| AC-2 | `archive-home-path-scrub` | N-1 (code 0, `all checks passed`); M2 fails it |
| AC-2 | `--home-dir` | N-2 (same); M2 fails it |
| AC-2 | `$HOME-repos` | N-3 (same) |
| AC-3 | no dashed home name in the archive | 1.3 `left-slug=0`; gates 2.6 and 3.4 (`HOME_SLUG` reads every file under `openspec/changes/`) |
| AC-3 | none in the active changes | gates 2.6 and 3.4 |
| AC-4 | `ls -l` owner and group columns | 1.3 `left-ls=0` |
| AC-4 | the retro handle | 1.3 `handle-lines=2` on the write, `left-lower=0` on the verify |
| AC-4 | the quoted search pattern | 1.3 `pattern-lines=1`, `left-lower=0` |
| AC-4 | the active changes | 1.4 the lower-case word search prints nothing |
| AC-5 | each changed line differs only by the rules | 1.3 `mismatches=0` |
| AC-5 | no file gains or loses a line, no other archive file touched | 1.3 `line-count-differ=0 paths-differ=0`; `--shortstat` insertions equal deletions |
| AC-5 | the proof quotes no login | 1.4 the search over `proof/` prints 0 |

## 1. The scrub (phase 1)

- [x] 1.1 The scrub script (AC-3, AC-4, AC-5): `openspec/changes/archive-project-slug-scrub/proof/scrub.py`
  as H-3. Check: `python3 -I openspec/changes/archive-project-slug-scrub/proof/scrub.py --help`
  exits 0; `git status --short` lists no file but the change's folder; `python3 scripts/check.py`
  prints `all checks passed`.
- [x] 1.2 Conductor: the dry run, then the write, then a dry run again, with the placeholders
  substituted. Check: the first two print the H-3 counts of the plan base (a base merge may move
  them); the third prints every count 0;
  `git diff --name-only -- . ':!openspec/changes/archive/' ':!openspec/changes/archive-project-slug-scrub/'`
  prints nothing; `git diff --shortstat -- openspec/changes/archive/` prints the dry run's `files`
  and its `lines` as both insertions and deletions.
- [x] 1.3 Conductor: the verify before the scrub is staged, `--verify HEAD` with the same arguments
  and the two `--keep` phrases. Check: exit 0, the counts equal the dry run's, `left-lower=0`,
  `left-capital=5`. Then commit C1 (H-8) and run `--verify <C1>^ --at <C1>`: the same line. The
  outputs of 1.2 and 1.3 and the `--shortstat` line, each under `# <command> at <rev>` and followed
  by `# exit <code>`, saved as `openspec/changes/archive-project-slug-scrub/proof/scrub.txt` after C1.
- [x] 1.4 Conductor: the name searches (AC-4, AC-5), substituted.
  `git grep -nwE -- '<login-a>|<login-b>|<handle>' -- openspec/changes ':!openspec/changes/archive/'`
  prints nothing (case sensitive: an account name is lower case);
  `grep -rciE -- '<login-a>|<login-b>|<handle>' openspec/changes/archive-project-slug-scrub/proof`
  prints 0 for every file. Both commands, with placeholders, and their results appended to
  `proof/scrub.txt`.
- [x] 1.5 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (links and language of the rewritten Markdown).

## 2. The check refuses the dashed form (phase 2)

- [ ] 2.1 The tests (AC-1, AC-2): the H-2 edit. Check:
  `node --check plugins/openspec/hooks/check-home-path.test.mjs` exits 0;
  `grep -c "^test(" plugins/openspec/hooks/check-home-path.test.mjs` prints 52;
  `grep -c "^test('archive-project-slug-scrub" plugins/openspec/hooks/check-home-path.test.mjs`
  prints 18.
- [ ] 2.2 The check (AC-1, AC-2, AC-3): the H-1 edit. Check: `grep -c "HOME_SLUG" scripts/check.py`
  prints 3 (the constant, the condition, the docstring); `git diff origin/main -- scripts/check.py`
  shows only the comment and constant, the condition and the two docstrings.
- [ ] 2.3 The document: the H-4 edit. Check: `grep -c "dashed project-folder name" CONTRIBUTING.md`
  prints 1.
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/check-home-path.test.mjs` green, 52 tests (AC-1, AC-2; H-6).
- [ ] 2.5 Conductor: the red runs M1, M2 and M3 (AC-1, AC-2), H-7. Check: each exits 1 with exactly
  its expected failing tests; after each restore `cmp` of `scripts/check.py` against the saved copy
  exits 0. Commands, failing names and exit codes saved as
  `openspec/changes/archive-project-slug-scrub/proof/red.txt`; its `evidence.md` rows read
  `pass: red as the plan expects`, never `fail`.
- [ ] 2.6 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-3: the archive and the active changes hold no dashed home name).

## 3. The evidence gate (phase 3)

- [ ] 3.1 Conductor: the verify again on the head, `--verify <C1>^` (H-3). Check: exit 0, the 1.3
  counts; appended to `proof/scrub.txt`.
- [ ] 3.2 Conductor: wait for the coordinator's slot for the `--own-files` gate (H-6).
- [ ] 3.3 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2); output saved as `openspec/changes/archive-project-slug-scrub/proof/gate-evidence.txt`; its `selected` lines and its `suite:` line are their own `pass` row in `evidence.md`.
- [ ] 3.4 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0 (AC-3); saved as `openspec/changes/archive-project-slug-scrub/proof/gate-check.txt`; its own `pass` row in `evidence.md`.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts. The
  implementer gets 1.1 and 2.1 to 2.3; every run and commit is the conductor's.
- After any merge of `origin/main` (no fetch was made for this plan) and before the evidence gate,
  the conductor runs the `--dry-run` again: counts above 0 mean the merge brought text to scrub; it
  writes, verifies against the merge commit, commits the archive files alone, appends to
  `proof/scrub.txt`, and redoes phase 3. A merge that touches `scripts/check.py`, the test file or
  `CONTRIBUTING.md` redoes phase 2 and edits `proposal.md` and this file in the same commit when a
  line, path or count changes.
- `evidence.md` (the pr-verifier's) is committed before the review round; each reviewer gets the C1
  and C3 ids and the `proof/scrub.txt` result, so the review reads the scrub apart from the code.
- The PR is opened with no auto-merge.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR.
