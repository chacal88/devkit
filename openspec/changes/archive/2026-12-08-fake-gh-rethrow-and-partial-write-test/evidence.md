<!-- devkit-stage evidence result=passed attempt=1 commit=bce37f72512da16922793efe5b2b29e262da4e39 -->
Commit: bce37f72512da16922793efe5b2b29e262da4e39

# Evidence

Change: `fake-gh-rethrow-and-partial-write-test`. The test runs were made under the machine slot, one at a time, with `TMPDIR=/var/tmp/ds` at concurrency 3; each has a `.load` file next to it under `proof/`. The verify step ran no test suite itself; it copied the facts from those files and ran only the checks that need no slot. The branch has `origin/main` as an ancestor.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 green | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` | pass: `suite: 1 files, 10 tests, 10 pass, 0 fail, 2.7s, concurrency 3`, both `fake-gh-rethrow-and-partial-write-test AC-1` and `AC-2` among the passing tests; `proof/green-fixture-scripts.txt`; load 2.76 4.18 4.29 (`proof/green-fixture-scripts.load`) |
| 1.3 red | the same file on a scratch copy of the tree with the rethrow (`if (e.code !== 'EAGAIN') throw e`) dropped from that copy's `test-fixtures.mjs` only | pass: red on the mutated scratch copy as the plan expects: `fake-gh-rethrow-and-partial-write-test AC-1` fails on the `run.steps` assertion (`actual: 'xxxxxxxxxxxxxxxxxxxx'`, `expected: 'x'`), `AC-2` passes; `suite: 1 files, 10 tests, 9 pass, 1 fail, 2.8s, concurrency 3`; `proof/red-rethrow.txt`; load 3.02 4.21 4.30 (`proof/red-rethrow.load`) |
| 1.4 red | the same file on a fresh scratch copy with the resume offset dropped from that copy's `test-fixtures.mjs` only | pass: red on the mutated scratch copy as the plan expects: `fake-gh-rethrow-and-partial-write-test AC-2` fails on the stdout length (`actual: 307200`, `expected: 204800`), `AC-1` passes; `suite: 1 files, 10 tests, 9 pass, 1 fail, 2.3s, concurrency 3`; `proof/red-resume-offset.txt`; load 3.02 4.21 4.30 (`proof/red-resume-offset.load`) |
| 1.6 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct`; 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations, each by `plugins/openspec/hooks/fixture-scripts.test.mjs`); `suite: 6 files, 468 tests, 468 pass, 0 fail, 85.0s, concurrency 3`; `proof/gate-1-own-files-direct.txt`; load 2.78 4.12 4.27 (`proof/gate-1-own-files-direct.load`). A selective run, not a whole-suite pass |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the same 6 `selected` lines; `suite: 6 files, 468 tests, 468 pass, 0 fail, 84.3s, concurrency 3`; `proof/gate-1-own-files.txt`; load 3.62 4.07 4.24 (`proof/gate-1-own-files.load`). A selective run, not a whole-suite pass |
| 1.8 evidence gate | `python3 scripts/check.py` | pass: `all checks passed` |
| 1.8 evidence gate | `openspec validate fake-gh-rethrow-and-partial-write-test --type change --strict` | pass: `Change 'fake-gh-rethrow-and-partial-write-test' is valid` |
| 1.1 / 1.7 | `git merge-base --is-ancestor origin/main HEAD`; `grep -cF "try { at += writeSync(1, bytes, at); } catch (e) { if (e.code !== 'EAGAIN') throw e;" plugins/openspec/hooks/test-fixtures.mjs` | pass: origin/main is an ancestor of HEAD (exit 0); the grep prints `1` |
| 1.5 scope | `git diff --name-only origin/main`; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/test-fixtures.mjs` | pass: only `plugins/openspec/hooks/fixture-scripts.test.mjs` and the change folder differ; the quiet diff exits 0, so `scripts/test-map.json` and `test-fixtures.mjs` are unchanged; `git status --short --untracked-files=all` is empty |
| 1.3 / 1.4 home path | `grep -rn "$HOME" openspec/changes/fake-gh-rethrow-and-partial-write-test` | pass: no match (exit 1) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | the node fake `gh` leaves non-zero on a non-`EAGAIN` write error (`EPIPE`), names it on stderr and tries the write once | case `fake-gh-rethrow-and-partial-write-test AC-1` green in `proof/green-fixture-scripts.txt` (10 of 10 pass) | pass |
| AC-2 | after a half write and one `EAGAIN` the whole answer arrives byte for byte, with code and stderr | case `fake-gh-rethrow-and-partial-write-test AC-2` green in `proof/green-fixture-scripts.txt` | pass |
| AC-3 | AC-1's test is red without the rethrow branch, AC-2's red without the resume offset; both green on the current file | `proof/red-rethrow.txt`: AC-1 fails, `'xxxxxxxxxxxxxxxxxxxx' !== 'x'` on `run.steps`, 9 pass 1 fail; `proof/red-resume-offset.txt`: AC-2 fails, `307200 !== 204800` on the stdout length, 9 pass 1 fail; each mutation edited only the scratch copy's `test-fixtures.mjs`; green run 10 of 10 | pass |
| AC-4 | no file outside the test file and the change folder | row 1.5 scope: the diff against `origin/main` lists only `plugins/openspec/hooks/fixture-scripts.test.mjs` and the change folder; `scripts/test-map.json` and `test-fixtures.mjs` unchanged | pass |
