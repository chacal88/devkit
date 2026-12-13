<!-- devkit-stage evidence result=passed attempt=2 commit=d573f236a4f561f990b51d6f55ce4dcb42b2968e -->
Commit: d573f236a4f561f990b51d6f55ce4dcb42b2968e

# Evidence

## Verification

Base: `origin/main` at `af08db81` (also the merge base; no fetch made). After the first evidence and
review round 1, the review-fix commit `32ca6306` added the test `dashed-home-boundary-gaps N-2 a dashed
word after a plain n passes the check` and edited three comments of test files. The later commits change
files under the change folder only. The verifier ran no test file and no test command. The suite runs
are the conducting session's, read from the extracted lines under `proof/`. The verifier ran
`python3 scripts/check.py`, the two `openspec validate` commands, git and grep at this commit.

The first `--direct` run of phase 1 was made before the implementation commit and selected 13 files,
as the conducting session reports (the runner does not count uncommitted files under `openspec/`, so
`specs-strict` was not selected). It has no file under `proof/` and is not counted: row 1.12 below is
the second run. After the base merge, which touched `docs/openspec-flow.md`, task 1.9 was run again on
the merged head (second block of `proof/green.txt`). The files under the red runs' mutations were not
changed by that merge, so no red run was made again. After the review fix, the evidence gate (row 2.3)
was run again. Row 1.12 keeps its recorded run at `9394b02b`: it was not run again, as the loop asks
only the gates it requires, and the evidence gate runs the same files and more.

### Gates

`python3 scripts/check.py` is a part of the project's `devkit.delivery.train` command, so its rows are
`train:` rows. The verifier also ran it at this commit for AC-4: `all checks passed`, exit 0.

| Gate | Command | Result |
|---|---|---|
| 1.12 own files, direct | `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: run at `9394b02b`, exit 0; the `tier:` line and the `selected` lines are in `proof/gate-direct.txt`; `suite: 14 files, 1165 tests, 1165 pass, 0 fail, 136.7s, concurrency 3` |
| 1.12 check | `python3 scripts/check.py` | train: proven by the train record |
| 1.12 specs | `openspec validate --specs --strict` | pass: `Totals: 29 passed, 0 failed (29 items)`, exit 0, run by the verifier at this commit |
| 2.3 own files | `env TMPDIR=/var/tmp/as node scripts/test-suite.mjs --own-files --concurrency=3` | pass: run at `0e515bd0` (the review fix `32ca6306` plus its proof commit), exit 0; the `selected` lines are in `proof/gate-evidence.txt`; `suite: 27 files, 2146 tests, 2146 pass, 0 fail, 873.2s, concurrency 3` |
| 2.3 check | `python3 scripts/check.py` | train: proven by the train record |
| 2.3 specs | `openspec validate --specs --strict` | pass: `Totals: 29 passed, 0 failed (29 items)`, exit 0, run by the verifier at this commit |

`openspec validate check-py-anchor-space-line-test --type change --strict` (task 2.2) exits 0 at this
commit, with zero deltas accepted under `skip_specs`.

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | The anchor test runs four edits, the fourth being the cut text plus a line break and a line of spaces, and passes on the current blank-only condition of `scripts/check.py`. | `git diff origin/main` shows the loop list as `[cut, (t) => cut(t) + '\n', (t) => cut(t) + '\n\n', (t) => cut(t) + '\n   ']`, the loop's assertions unchanged. The anchor test is in the name pattern of the first two blocks of `proof/green.txt` (70 pass, 0 fail, exit 0, the second on `6928bb57`), and `guard.test.mjs` is selected in both gates (0 fail). The diff of `scripts/check.py` holds only `HOME_SLUG` and its comment. | pass |
| AC-2 | With that condition changed from `not any(line.strip() for line in after)` to `not any(line for line in after)`, the anchor test goes red; the line is put back by an edit, and the red run is kept under `proof/`. | `proof/red-anchor.txt`: under that mutation the anchor test run alone exits 1 (1 test, 0 pass, 1 fail) and the assertion input holds `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange` in place of the named problem. Put back: `git diff origin/main -- scripts/check.py` holds only the `HOME_SLUG` line and its comment. | pass |
| AC-3 | In the anchor test, only its comment and its loop's list change. | `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs`: the hunk inside that test removes and adds two lines, the comment (now naming V4) and the loop list. | pass |
| AC-4 | `scripts/check.py` refuses a dashed home folder name after a literal backslash-n and after `[`, `{`, a comma, a pipe and `*`, and a name that starts with a digit; each has a test that goes red when its part of the pattern is removed; `python3 scripts/check.py` still passes on the tree. | Each variant has its own test, and each test its own red run in `proof/red-home.txt` (7 runs, each 8 tests, 7 pass, 1 fail, exit 1): backslash-n B-1; `[` B-2; `{` B-3; comma B-4; pipe B-5; `*` B-6; digit B-7. The backslash of the backslash-n boundary has a further red run, M-23 (last block of `proof/red-home.txt`, at `32ca6306`): the alternative cut to a bare `n` turns N-2 red (9 tests, 8 pass, 1 fail, exit 1). The green side: `dashed-home-boundary-gaps` in `proof/green.txt` (last block, at `32ca6306`: 9 tests, 9 pass, 0 fail, exit 0), and `check-home-path.test.mjs` selected in both gates, 0 fail. Tree: `python3 scripts/check.py` run by the verifier, `all checks passed`, exit 0. | pass |
| AC-5 | The machines example of the `roadmap-coordination` spec and the fixtures of `roadmap-loop-upfront-check.test.mjs` hold no home path with a real login, and the tests that read them stay green. | Spec: `git grep` for a home path in the file, without the neutral one (user `me`, folder `repos/devkit`), prints nothing; the diff rewrites the 4 occurrences. Fixtures: the same command prints nothing for the test file; the diff rewrites 3 strings and no assertion. Readers green: `remote AC-7 machines:` in `proof/green.txt`; `roadmap-loop-upfront-check.test.mjs` and `specs-strict.test.mjs` selected in both gates, 0 fail. | pass |
| AC-6 | The excuse of "the conductor's tick" ends at a word boundary; a case covers the backslash skip of `trailingComment` and a mixed block for "conductor reads"; the header's limits name a trailing comment with no space before it and a template line that starts a block comment; dropping the test from the `docs/openspec-flow.md` entry of `scripts/test-map.json` fails a test; each new pin has a red run by mutation. | `proof/red-prose.txt` (4 runs, each exit 1): word boundary, R-1 red; backslash skip, R-2 red; mixed block, R-3 red; test removed from the map key, the `test-map-hub-links` test red, naming `keeps its reader removed-reader-prose`. Header: `grep` of `removed-reader-prose.test.mjs` finds, at lines 9 and 10, a `//` with no whitespace before it, and a template literal line that starts with `/*`, read as the start of a block comment. Green side: `proof/green.txt` and both gates. | pass |
| AC-7 | The parity test of `conductedOf` and `isConducted` has a case with the malformed item first, red by a mutation of each predicate that reads only the first item. | `proof/red-guard.txt`: a first-item-only read in `conductedOf` turns the T3 test red naming `conductedOf: a malformed item before a whole one`; the same in `readSessions` turns it red naming `isConducted: a malformed item before a whole one`. Green side: `proof/green.txt` and both gates. | pass |
| AC-8 | The root finder of `guard.test.mjs` finds the root declared as a second declarator and after another declaration on the same line, each form with a case that is red by mutation. | `proof/red-guard.txt`: second declarator, `root-constant-same-line` R-1 red under the mutation of the `join` branch and under that of the `new URL` branch; after another declaration, R-2 red with the balanced argument run replaced. Green side: both tests and `split-parts-loose-ends AC-4 live readers` in `proof/green.txt`, and `guard.test.mjs` in both gates. | pass |
| AC-9 | Dropping the `guard.test.mjs` entry under `scripts/test-suite.mjs` in `scripts/test-map.json` fails a test, and the fixtures-key floor reads the `-fixtures.mjs` modules of every suite folder, each pinned with a red run by mutation. | `proof/red-guard.txt`: entry removed, F-1 red; floor reading only the first folder, F-2 and F-3 red; the runner's `SUITE_FOLDERS` gaining a folder, F-4 red naming it; the test's copy losing a folder, F-2, F-3 and F-4 red. `git diff origin/main` names neither `scripts/test-map.json` nor `scripts/test-suite.mjs`. Green side: `proof/green.txt` and both gates. | pass |
| AC-10 | The comment of `guard.test.mjs` cites its record in a form the delivery rewrites or by number; the Troubleshooting row of `docs/openspec-flow.md` says a guard defect may refuse only some commands; the crash tests assert one `devkit guard:` line, red when the prefix is removed. | Comment: `grep` finds `declared limit (ADR 0058)` at line 3722 and 0 lines with the old unnumbered citation; `docs/adr/0058-guard-bash-crash-fails-closed.md` exists. Row: `grep` finds, at line 821 of the flow page, `every one or only some` and `only on the commands that reach it`; its link passes `python3 scripts/check.py`. Crash tests: `proof/red-guard.txt`, prefix removed, the three `guard bash dispatch` tests (adopted project, no project root, project that did not adopt) all red; green in `proof/green.txt` and both gates. | pass |

Scope (task 2.2): outside the change folder, `git diff origin/main --stat` lists
`docs/openspec-flow.md`, `openspec/specs/roadmap-coordination/spec.md`, five test files of
`plugins/openspec/hooks/` and `scripts/check.py`; it names none of `guard.mjs`, `run-file.mjs`,
`scripts/test-suite.mjs` or `scripts/test-map.json`.

No defect found.
