<!-- devkit-stage evidence result=passed attempt=1 commit=497ff47c4ca24fbf8176b9318e5663df8c954b56 -->
Commit: 497ff47c4ca24fbf8176b9318e5663df8c954b56
# Evidence

The proof is text. The conductor ran the red cases, the scrub, the real run, the name count and both
gates under the machine slot (`env TMPDIR=/var/tmp/devkit-suite`, no other suite running); each file
under `proof/` names the commit it ran at in its first line. The verifier read those files and ran
`python3 scripts/check.py` again on the finished change: it printed `all checks passed`, exit 0. The
verifier ran no test file and no suite.

The commits the proof files name differ from the verified head, and the difference is docs only:
`proof/gate-direct.txt` ran at `42a4a963`, the commit that edited `scripts/check.py`; `git diff
--name-only 42a4a963 HEAD` lists no file outside `openspec/changes/archive-home-path-scrub/`, so the
code, the test file, `CONTRIBUTING.md` and the scrubbed archive are those the gates ran on.
`proof/gate-evidence.txt` and `proof/gate-check.txt` ran at `4a0179e9`; since then the head moved by
the two proof files and the ticks of `tasks.md`. `proof/red-base.txt` and `proof/red.txt` both name
`67a1e5a7` (the head before the code commit; M1 is the scratch edit of the checker at that head).
`proof/scrub.txt` names `fcdd6c79`, the head the scrub ran at.

### Gates

| Gate | Command | Result |
|---|---|---|
| 3.3 | `node scripts/test-suite.mjs --own-files --direct` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct`, exit 0; `suite: 8 files, 552 tests, 552 pass, 0 fail, 135.9s, concurrency 10`; the 8 `selected` lines are in `proof/gate-direct.txt` (`check-home-path`, `forced-failure-recipe`, `git-seam`, `guard`, `test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`, each `plugins/openspec/hooks/<name>.test.mjs`). It selected the 8 files the plan's H-7 expected. |
| 3.4 | `python3 scripts/check.py` | pass: prints `all checks passed`, exit 0 (`proof/gate-check.txt`, at `4a0179e9`); run again by the verifier at this head, same output, exit 0 |
| 4.4 | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files`, exit 0; `suite: 21 files, 1493 tests, 1493 pass, 0 fail, 288.2s, concurrency 10`; the 21 `selected` lines are in `proof/gate-evidence.txt` (`check-home-path`, the ten `deliver-check-*` and `delivery-train-*` files, `forced-failure-recipe`, `git-seam`, `guard`, `release-note`, `test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`, `validate-type`, `version-pin`). It selected the 21 files the plan's H-7 expected. |
| 4.5 | `python3 scripts/check.py` | pass: prints `all checks passed`, exit 0 (`proof/gate-check.txt`); run again by the verifier at this head, same output, exit 0 |

### Red cases

From `proof/red-base.txt` (task 1.2) and `proof/red.txt` (task 4.1); the new tests are the 34 of the
file (28 before, 6 added).

| Case | Edit | Result |
|---|---|---|
| M0 | the unchanged `scripts/check.py`, the archive exclusion still in, tests first (`proof/red-base.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 34 tests, 29 pass, 5 fail`; the 5 failing tests are P-1 to P-5; P-6 and the `archive-notes` test pass |
| M1 | the exclusion put back by a scratch edit, then restored (`proof/red.txt`) | pass: red as the plan expects: exit 1, `suite: 1 files, 34 tests, 29 pass, 5 fail`; the 5 failing tests are P-1 to P-5 |

### The scrub

From `proof/scrub.txt` (tasks 2.1 and 2.2; the scrub script and its check live in the conductor's
scratchpad, outside the repository):

| Command | Output |
|---|---|
| `python3 <scratchpad>/scrub.py --dry-run` | `files=537 lines=3164 replacements=3971`, exit 0 |
| `python3 <scratchpad>/scrub.py` | `files=537 lines=3164 replacements=3971`, exit 0 (same as the dry run) |
| `python3 <scratchpad>/scrub.py --dry-run` (again) | `files=0 lines=0 replacements=0`, exit 0 (idempotent) |
| `git diff --shortstat -- openspec/changes/archive/` | `537 files changed, 3164 insertions(+), 3164 deletions(-)`, exit 0 |
| `python3 <scratchpad>/scrub-check.py` (AC-2) | `files=537 lines=3164 replacements=3971 whole-file=537 line-match=3164 mismatches=0`, exit 0 |

The counts equal the plan's (537, 3164, 3971). The shortstat files equal the dry run's `files` and its
insertions and deletions equal its `lines`.

### The owner's name left in the archive (AC-5)

From `proof/owner-name.txt` (task 4.3): each count is of lines, a line counted in the first form it
matches, run at `42a4a963`, the scrubbed archive. The commands are written there with the
placeholders, and the file holds no name.

| Form | Count | What it is |
|---|---|---|
| N0 every line | 960 | `grep -rIi` of the first name over the archive |
| N1 dashed Claude project slugs | 431 | `-(users\|home)-<user>-`, the folder name a session writes with dashes |
| N2 an ssh user | 0 | `ssh .*<user>` or `<user>@`, not already in N1 |
| N3 the text name | 445 | the capitalised first name as a word, not in N1 or N2; 438 of them are the owner line `Owner: <Owner> (` of a change |
| N4 bare | 84 | the rest: an owner line in lower case, an `ls -l` owner column |
| N5 home folders left | 0 | `/(Users\|home)/` followed by a letter or digit: none |

N1 + N2 + N3 + N4 = 431 + 0 + 445 + 84 = 960 = N0.

Known residuals, not failures (requirements.md, Assumptions and Out of scope): the text name in the
owner line of every change (`Owner: <Owner> (<handle>)`, 438 lines, plus 7 other prose lines) and the
dashed project slugs (431 lines) stay, because the scrub rewrites a home path only and the check does
not flag a dashed slug or a name in prose. A rule for the slugs and the text name is a candidate
follow-up line for the retro, not this change.

### The real run

The real run of task 4.2 (`proof/real-run.txt`): `python3 scripts/check.py --root <scratch tree>`
holding, with the name `alice`, `openspec/changes/archive/2026-01-01-old/proof/r1.txt` to `r4.txt` (R1
the Users form, R2 the home form, R3 the drive form with backslashes, R4 the drive form with slashes,
each after `see `), `r5.md` there holding `see $HOME/x` (R5) and `openspec/changes/archive-notes/r6.md`
holding the Users form (R6), exited 1 and printed exactly the five lines
`<path>:1: absolute home path (write $HOME)` for R1, R2, R3, R4 and R6, none for R5. R7,
`python3 scripts/check.py` on the worktree, printed `all checks passed`, exit 0. The check ran as a
process on the finished code, with the archive read.

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | After the scrub, no file under `openspec/changes/archive/` holds a home folder followed by a name (`python3 scripts/check.py` ends with `all checks passed` with the exclusion dropped). | No `/Users/<name>` and no `/home/<name>` left: the second dry run printed `files=0 lines=0 replacements=0`, and N5, whose alternation holds both prefixes, printed 0 (`proof/scrub.txt`, `proof/owner-name.txt`). The check with the exclusion dropped: gate 3.4 and gate 4.5 printed `all checks passed`, exit 0 (`proof/gate-check.txt`), the verifier's run at this head too, and real run R7 (`proof/real-run.txt`). | pass |
| AC-2 | Each replaced line differs from its old line only by the home folder becoming `$HOME`. | `scrub-check.py` on the working tree before the scrub was staged: `whole-file=537` equal to `files`, `line-match=3164` equal to `lines`, `mismatches=0`, exit 0; its alternation covers the changed lines that already held `$HOME`. Nothing outside the archive changed: the shortstat covers 537 files, all under the archive, and the check fails on any path outside it (`proof/scrub.txt`). | pass |
| AC-3 | A file under the archive that holds a home folder fails the check with its path and line, one case per form; red when the exclusion is back. | Users form: P-1 and real run R1. Home form: P-2 and R2. Drive with backslashes: P-3 and R3. Drive with slashes: P-4 and R4. A proof file of another extension, a stack-trace URL: P-5. `$HOME` passes: P-6 and R5. P-1 to P-6 passed in gates 3.3 and 4.4 (`suite: 8 files, 552 tests, 552 pass, 0 fail` and `suite: 21 files, 1493 tests, 1493 pass, 0 fail`); P-1 to P-5 fail on the base in M0 (`proof/red-base.txt`) and with the exclusion back in M1 (`proof/red.txt`), 5 of 34 each time, P-6 passing in both as the plan says. | pass |
| AC-4 | A folder under `openspec/changes/` whose name starts with `archive` but is not `archive` is still read (the existing `archive-notes` test keeps passing). | The unchanged test `check-py-home-path AC-1 a change folder whose name starts with archive is read` passed in M0, M1 (among the 29 passing) and in both gates; real run R6 printed `openspec/changes/archive-notes/r6.md:1: absolute home path (write $HOME)` (`proof/real-run.txt`). | pass |
| AC-5 | The evidence reports the count of the owner's name left in the archive and where it stays. | The section above: N0 960 lines, by form N1 431, N2 0, N3 445 (438 owner lines), N4 84, N5 0, with N1 + N2 + N3 + N4 = N0 (`proof/owner-name.txt`), and where it stays (the owner line of every change, the dashed project slugs, bare mentions). | pass |
