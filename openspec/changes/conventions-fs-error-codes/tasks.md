<!-- devkit-stage tasks result=passed attempt=1 commit=b88a34c7cf2ee5770db403390b7fee538b764026 -->
# Tasks

Change: `conventions-fs-error-codes` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).

## How

- H-1 The section. In `docs/conventions.md`, after the last bullet of `## Content` (the file's last
  section on `main` at `39107512`), add a blank line, the heading `## Tests`, a blank line and one
  paragraph in English prose (no bullet list, no new subheading). The paragraph states, in this order:
  - that a test depending on the error code of a failed filesystem call (it names `chmod`, delete and
    rename) accepts the codes of every platform the trains run on, naming Linux and macOS, or asserts
    the effect of the call instead of its code (the file still there, the mode unchanged);
  - one example from the source: a folder delete blocked by a read-only subfolder fails with `EACCES` or
    `EPERM` on Linux and with `ENOTEMPTY` on macOS;
  - that a test relying on file permissions gets a one-file Mac run,
    `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`, before the change boards.
  The paragraph carries the literal strings the checks of 1.2 search: `chmod`, `delete`, `rename`,
  `Linux`, `macOS`, `error code`, `effect`, `file permissions`, `one-file Mac run`,
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>` and `boards`. It names no test, train,
  change, ADR number or date (the `## Content` rule of the same file: no history), and no personal path.
- H-2 The join (applied: the base at `03fa3004` brought the section, so the paragraph is the last
  bullet of the base's `## Tests` section and this change adds no heading). If a merge of the base brings a `## Tests` section before this change is delivered (a
  sibling change may add one), the paragraph becomes the last paragraph of that section, its own
  heading goes, and `## Tests` appears once. The merge commit edits `proposal.md` (What Changes) and
  this file in the same commit when the section's place moves (CLAUDE.md working rule on a merge that
  supersedes a plan claim).
- H-3 No other file. No script, test, `scripts/test-map.json` entry, pack manifest, `CHANGELOG.md` line
  or version changes (the delivery reads `release.md`, `packs: []`). A grep of the suite's test files
  and `scripts/check.py` for `conventions.md` finds no test that pins the file's headings or text, so no
  existing test is a row of the proof table.
- H-4 The suite. `docs/conventions.md` is no key of `scripts/test-map.json` and lies outside
  `plugins/`, so `node scripts/test-suite.mjs --own-files` is expected to select no test file; its row
  reads `pass: selected no test file (<n> own files)` with the run's `suite:` line. The run waits for
  the coordinator's slot, never runs while `/var/tmp/devkit-suite/whole-suite.lock` exists, runs as a
  background command of the tool (never a shell `&`), and on macOS takes `env TMPDIR=/var/tmp/devkit-suite`
  before the command; the `evidence.md` row keeps the command as written in 2.2 and names the prefix
  in its result column.

### Proof table

Every check reads the `## Tests` section alone, extracted by
`awk '/^## /{s=($0=="## Tests")} s' docs/conventions.md` (written `<section>` below); each row's
`grep` reads that output on its standard input and prints a count of at least 1.

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | the call: chmod | 1.2, `grep -c -F 'chmod'` on `<section>` |
| AC-1 | the call: delete | 1.2, `grep -c -F 'delete'` on `<section>` |
| AC-1 | the call: rename | 1.2, `grep -c -F 'rename'` on `<section>` |
| AC-1 | the platform: Linux | 1.2, `grep -c -F 'Linux'` on `<section>` |
| AC-1 | the platform: macOS | 1.2, `grep -c -F 'macOS'` on `<section>` |
| AC-1 | the first way: accept every platform's error code | 1.2, `grep -c -F 'error code'` on `<section>` |
| AC-1 | the second way: assert the effect | 1.2, `grep -c -F 'effect'` on `<section>` |
| AC-2 | a test relying on file permissions | 1.2, `grep -c -F 'file permissions'` on `<section>` |
| AC-2 | the one-file Mac run | 1.2, `grep -c -F 'one-file Mac run'` on `<section>` |
| AC-2 | the run's literal command | 1.2, `grep -c -F 'DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>'` on `<section>` |
| AC-2 | before the change boards | 1.2, `grep -c -F 'boards'` on `<section>` |
| AC-3 | the repository with the paragraph passes the checker | gate 1.3, `python3 scripts/check.py` exit 0 |

The section's place and uniqueness (H-1, H-2) are checked in 1.2 too: `grep -c '^## Tests$'
docs/conventions.md` prints `1`, and `grep '^## ' docs/conventions.md` lists `## Tests` right after
`## Content`.

## 1. The paragraph (phase 1)

- [x] 1.1 Add the `## Tests` section and its paragraph to `docs/conventions.md` as H-1 states (or join
  an existing `## Tests` section as H-2 states). Check: `git status --short` lists no changed file
  outside `docs/conventions.md` and `openspec/changes/conventions-fs-error-codes/`. Covers AC-1, AC-2.
- [x] 1.2 Each variant of the proof table and the place checks below it, run one by one on the working
  tree; each command and its output saved as
  `openspec/changes/conventions-fs-error-codes/proof/paragraph-checks.txt`. Check: every grep count is
  at least 1, `grep -c '^## Tests$' docs/conventions.md` prints `1`, and `## Tests` follows `## Content`
  in the heading list. Covers AC-1, AC-2.
- [x] 1.3 Gate: `python3 scripts/check.py` exits 0 on the working tree with the new paragraph; its
  output is its own `pass` row of `evidence.md`. Covers AC-3.

## 2. Validation (the evidence gate)

- [x] 2.1 Gate: `openspec validate conventions-fs-error-codes --strict` passes; its output is its own
  `pass` row of `evidence.md`.
- [ ] 2.2 Gate: `node scripts/test-suite.mjs --own-files` exits 0 after the last merge of the base (H-4:
  the coordinator's slot, expected to select no test file); its `selected` lines, or
  `selected no test file`, and its `suite:` line are their own `pass` row of `evidence.md`, made again
  after every base merge that stales the evidence. Covers AC-1, AC-2, AC-3 (no test of the repository
  breaks).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- Before the review round the conductor merges `origin/main` (no fetch was made for this plan); a merge
  that brings a `## Tests` section to `docs/conventions.md` applies H-2 and redoes 1.2 to 2.2 on the
  merged head.
- The pr-verifier writes `evidence.md`: AC-1 and AC-2 from `proof/paragraph-checks.txt`, AC-3 from gate
  1.3; each gate is its own `pass` row.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
