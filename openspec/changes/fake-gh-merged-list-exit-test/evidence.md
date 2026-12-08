<!-- devkit-stage evidence result=passed attempt=1 commit=71aa17b070ecd473655f00cdab407b241b84f76e -->
Commit: 71aa17b070ecd473655f00cdab407b241b84f76e

# Evidence

Change: `fake-gh-merged-list-exit-test`. All runs on the branch merged with `origin/main` ae5b1b0a (the sibling changes whole-write-eagain-test and fixture-scripts-answer-forms are in it), with `TMPDIR=/var/tmp/ds` at concurrency 3, one run at a time; each run has a `.load` file next to it.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.2 green | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 2.0s, concurrency 3`, `fake-gh-merged-list-exit-test AC-1` among the passing tests; `proof/green-fixture-scripts.txt`; load 1.29 1.01 0.94 (`proof/green-fixture-scripts.load`) |
| 1.3 red | the same file on a scratch copy of the tree with `fx.exit` dropped from the merged-list line of the copy's `test-fixtures.mjs` only | pass: red on the mutated scratch copy as the plan expects: `fake-gh-merged-list-exit-test AC-1` fails on `actual: 0`, `expected: 4`; the other 7 tests pass; `suite: 1 files, 8 tests, 7 pass, 1 fail, 1.9s, concurrency 3`; `proof/red-merged-list-exit.txt`; load 1.25 1.01 0.94 (`proof/red-merged-list-exit.load`); `test-fixtures.mjs` of the branch is unchanged against `origin/main` |
| 1.5 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct`; 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations); `suite: 6 files, 466 tests, 466 pass, 0 fail, 65.6s, concurrency 3`; `proof/gate-1-own-files-direct.txt`; load before `proof/gate-1-own-files-direct.load` |
| 1.7 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the same 6 `selected` lines; `suite: 6 files, 466 tests, 466 pass, 0 fail, 65.8s, concurrency 3`; `proof/gate-1-own-files.txt`; load before `proof/gate-1-own-files.load`. A selective run, not a whole-suite pass |
| 1.7 evidence gate | `python3 scripts/check.py` | pass: `all checks passed` |
| 1.7 evidence gate | `openspec validate fake-gh-merged-list-exit-test --type change --strict` | pass: `Change 'fake-gh-merged-list-exit-test' is valid` |
| 1.4 / 1.6 | `git diff --name-only origin/main`; `git merge-base --is-ancestor origin/main HEAD` | pass: only `plugins/openspec/hooks/fixture-scripts.test.mjs` and the change folder differ; `scripts/test-map.json` and `test-fixtures.mjs` unchanged; origin/main is an ancestor of HEAD |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | the merged-list answer leaves with the fixture's exit code and the projected array | case `fake-gh-merged-list-exit-test AC-1` green in `proof/green-fixture-scripts.txt` | pass |
| AC-2 | red when `fx.exit` is dropped | `proof/red-merged-list-exit.txt`: `0 !== 4` | pass |
| AC-3 | no file outside the test file and the change folder | row 1.4 / 1.6 | pass |
