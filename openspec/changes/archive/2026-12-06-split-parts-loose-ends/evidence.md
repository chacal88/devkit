<!-- devkit-stage evidence result=passed attempt=1 commit=4b7a64dc7410254e3828b29f23e2c199215248b4 -->
Commit: 4b7a64dc7410254e3828b29f23e2c199215248b4

# Evidence

Change: `split-parts-loose-ends` · Date: 2026-12-06. Branch head `4b7a64dc` (the merge of `origin/main` `5cd90fd8` into
the branch). Plan base of the suite runs: `822dccab`.

## Verification

The suite runs below were made by the implementer and the conducting session; the verification read their proof files
and ran no suite or test file. It read `git diff origin/main...HEAD` outside `openspec/changes/`, `scripts/test-map.json`,
the two new tests in `plugins/openspec/hooks/guard.test.mjs` and the proof files, and ran at `4b7a64dc`: the
import-against-map-key comparison of the four fixtures modules, the `delivery.live` against live-reader comparison,
`python3 scripts/check.py` (exit 0, `all checks passed`) and `openspec validate split-parts-loose-ends --type change --strict`
(exit 0, valid, `skip_specs`).

Heads of the proof runs:

- The proof files `before-counts`, `red-fixtures-key`, `green-fixtures-key`, `greps`, `live-readers`, `gate-phase-1`,
  `after-counts`, `scope`, `gate-evidence` and `check` record head `822dccab` plus the uncommitted working tree of the
  five edited files (08:01 to 08:31). The edits were committed as `d71657c9` (08:26), and `4b7a64dc` (08:26) merged
  `origin/main` after those runs. The merge brought the base's own movement (for example `guard.mjs`, `test-suite.mjs`,
  `guard.test.mjs` and `scripts/test-map.json`, which the base edited too). The gate runs therefore did not run on
  the merged tree; the verification re-read the merged tree for every point it states below, and `python3 scripts/check.py`
  was run again on it.
- `proof/gate-phase-1.attempt1-crash.txt` is the first phase-gate attempt, which crashed; `proof/gate-phase-1.txt` is the
  rerun with `--concurrency=3` and is the one recorded below.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase gate (task 1.7), head `822dccab` + working tree | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0, run as `node scripts/test-suite.mjs --own-files --direct --concurrency=3`; `tier: direct`; 4 `selected` lines (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`); `suite: 4 files, 363 tests, 363 pass, 0 fail, 257.2s, concurrency 3`. Proof: `proof/gate-phase-1.txt` |
| phase gate (task 1.7), head `822dccab` + working tree | `python3 scripts/check.py` | pass: exit 0, `all checks passed`. Proof: `proof/check.txt`; run again at `4b7a64dc` by the verification, exit 0 |
| evidence gate (task 2.5), head `822dccab` + working tree | `node scripts/test-suite.mjs --own-files` | pass: exit 0, run as `node scripts/test-suite.mjs --own-files --concurrency=3`; 7 `selected` lines (`change-loop-remote-jira`, `change-loop-remote-state-budget`, `git-seam`, `guard`, `status-line`, `test-suite`, `test-tmp`); `suite: 7 files, 765 tests, 765 pass, 0 fail, 280.5s, concurrency 3`. Proof: `proof/gate-evidence.txt` |
| evidence gate (task 2.5), head `822dccab` + working tree | `python3 scripts/check.py` | pass: exit 0, `all checks passed`. Proof: `proof/check.txt`; run again at `4b7a64dc` by the verification, exit 0 |

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | the map key of `change-loop-remote-fixtures.mjs` selects exactly the test files that import it | `git diff origin/main...HEAD -- scripts/test-map.json` removes `change-loop-remote-state-locate.test.mjs` and `change-loop-remote-worker.test.mjs` from the key; it now lists `change-loop-remote-jira.test.mjs` and `change-loop-remote-state-budget.test.mjs`. At `4b7a64dc`, `grep -l "from './change-loop-remote-fixtures.mjs'"` over the hooks' test files gives those same two. The three other fixtures keys (`compozy`, `declared`, `remote-state`) equal their importers too. The evidence gate selected `change-loop-remote-jira` and `change-loop-remote-state-budget` and passed. Proof: `proof/gate-evidence.txt`, `proof/green-fixtures-key.txt` | pass |
| AC-2 | the headers of the jira and state-budget parts name the files they really share | Line 2 of `change-loop-remote-jira.test.mjs` now names `test-fixtures.mjs` and `change-loop-fixtures.mjs` as shared by both parts, and says the part also imports `change-loop-remote-fixtures.mjs`, shared with `change-loop-remote-state-budget.test.mjs`. Line 2 of `change-loop-remote-state-budget.test.mjs` names `test-fixtures.mjs`, `change-loop-fixtures.mjs` and `change-loop-remote-state-fixtures.mjs`, and says it also imports `change-loop-remote-fixtures.mjs`, shared with `change-loop-remote-jira.test.mjs`. Line 3 of each now quotes the original's header as it read then, in quotation marks, instead of wording it as the part's own. Proof: `proof/greps.txt`, the diff at `4b7a64dc` | pass |
| AC-3 | a test fails when a fixtures module's map key lists a test file that does not import it, or misses one that does | The new test `split-parts-loose-ends AC-3 fixtures keys` in `guard.test.mjs` (suite `guard`) reads the four fixtures modules' importers from the test files' import lines and compares them with `scripts/test-map.json`. On the map before the edit it failed (exit 1) naming `change-loop-remote-fixtures.mjs lists ...change-loop-remote-state-locate.test.mjs` and `... lists ...change-loop-remote-worker.test.mjs`, "which does not import it". On the edited map it passes. The test also checks, in memory, a map with the worker part added (expects exactly the "lists ... which does not import it" problem) and one with the jira part removed (expects exactly the "misses ... which imports it" problem), so both directions fail. The test runs in both gates (`guard.test.mjs` selected, 0 fail). Proof: `proof/red-fixtures-key.txt`, `proof/green-fixtures-key.txt`, `proof/gate-phase-1.txt`, `proof/gate-evidence.txt` | pass |
| AC-4 | a test fails when a part that reads a live document is missing from `devkit.delivery.live` | The new test `split-parts-loose-ends AC-4 live readers` in `guard.test.mjs` reads `devkit.delivery.live` with `GUARD.readLiveSetting`, finds the parts of the `change-loop-compozy*`, `-declared*` and `-remote*` families whose source holds `readRepo('openspec', 'roadmap.md' or 'config.yaml')`, `readRepo('docs', 'adr'` or the `join(REPO_ROOT, ...)` form of the same, and requires each in the command. At `4b7a64dc` the readers are `change-loop-compozy`, `change-loop-declared-ends`, `change-loop-remote-state-budget` and `change-loop-remote-state-locate`, and the `live` command of `openspec/config.yaml` names all four. The test asserts that both forms are read, then removes `change-loop-remote-state-budget` from the list in memory and expects exactly it as the unlisted reader. It passes in both gates. Proof: `proof/live-readers.txt`, `proof/gate-evidence.txt` | pass |
| AC-5 | no line of the comment in `status-line.test.mjs` passes 140 columns where the nit named it, and the test count of every touched file is unchanged except the two new tests | The comment of line 5 is now two lines (120 and 44 columns, the longest line of the header 129), with the same words. Test counts by the `before-counts` and `after-counts` runs: `guard.test.mjs` 213 and 215 (+2, the two new tests); `^test(` counts at `4b7a64dc` against `origin/main`: `status-line.test.mjs` 50 and 50, `guard.test.mjs` 224 and 222. The jira and state-budget parts changed only on comment lines 2 and 3. Outside `openspec/changes/`, `git diff origin/main...HEAD` lists five files (`change-loop-remote-jira.test.mjs`, `change-loop-remote-state-budget.test.mjs`, `guard.test.mjs`, `status-line.test.mjs`, `scripts/test-map.json`); `change-loop.mjs` is not among them. Proof: `proof/before-counts.txt`, `proof/after-counts.txt`, `proof/scope.txt` | pass |

### Open items for the owner

- The suite runs were made before the merge of `origin/main` (`5cd90fd8`), on `822dccab` plus the uncommitted edits; the
  merged tree was checked by reading and by `python3 scripts/check.py`, not by a new suite run. The train's whole suite
  runs on the merged tree.
- `proof/scope.txt` lists many files in its first section because `origin/main` had moved past the plan base; its
  second section (the working tree against `822dccab`) lists the five files above.
- No UI, API or deploy surface is touched; no proof of those kinds applies.
