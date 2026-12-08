<!-- devkit-stage evidence result=passed attempt=1 commit=f2729b7aed3911febd9db6a219c4e19407bdd3aa -->
Commit: f2729b7aed3911febd9db6a219c4e19407bdd3aa

# Evidence

Change: `fixture-scripts-answer-forms` (tests-only). Verified at HEAD f2729b7a, which holds the merge of `origin/main` (merge commit 4e0b64fc). The test runs were not repeated in this stage: their output was saved under `proof/` by the implementer and is read here file by file. `python3 scripts/check.py` and `openspec validate` were run in this stage. `git diff origin/main --name-only` lists the one test file `plugins/openspec/hooks/fixture-scripts.test.mjs` and files under `openspec/changes/fixture-scripts-answer-forms/` only; `test-fixtures.mjs` and `scripts/test-map.json` are untouched.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 red | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` (old one-form `stdoutWrites`) | pass: red on the base as the plan expects (the TDD red, no defect): both `fixture-scripts-answer-forms AC-1` tests fail (`stdoutWrites flags console.log(` and `stdoutWrites flags process.stdout.end(`), the five other tests pass; `FAIL 2.0s`; `suite: 1 files, 7 tests, 5 pass, 2 fail, 2.0s, concurrency 3`; `proof/red-old-stdoutwrites.txt` |
| 1.4 green | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` (three-form helper) | pass: all 7 tests pass, `pass 1.9s`; `suite: 1 files, 7 tests, 7 pass, 0 fail, 1.9s, concurrency 3`; `proof/green-three-forms.txt` |
| 1.5 phase 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations); every file `pass` (1.8s, 1.5s, 71.2s, 41.0s, 0.6s, 0.2s); `suite: 6 files, 464 tests, 464 pass, 0 fail, 71.2s, concurrency 3`; `proof/gate-direct.txt`. A selective run, not a whole-suite pass |
| 1.5 phase 1 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run in this stage at f2729b7a) |
| 2.1 | `node scripts/test-suite.mjs --own-files` | pass: the same 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations); `suite: 6 files, 464 tests, 464 pass, 0 fail, 75.1s, concurrency 3`; `proof/gate-own-files.txt` (the file holds the `selected` lines and the `suite:` line, not the per-file status lines). A selective run, not a whole-suite pass |
| 2.1 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run in this stage at f2729b7a) |
| 2.1 | `openspec validate fixture-scripts-answer-forms --type change --strict` | pass: `Change 'fixture-scripts-answer-forms' is valid`, exit 0 (run in this stage at f2729b7a) |
| merge-check | `merge-check.json` | pass: `result: green`, `merge: 4e0b64fcf2bb3c73b79dca72f529f983812c41c9` (the base merged; `git merge-base --is-ancestor origin/main HEAD` holds), 0 reds |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `stdoutWrites` flags `console.log(` and `process.stdout.end(` as it flags `process.stdout.write`; the scratch script returns one flagged line, `answer(x, 1);` none | the helper at HEAD tests the three forms in `stdoutForms` (`git diff origin/main` of the test file); each of the two new tests asserts `stdoutWrites('<form>(x);\nprocess.exit(0);').length === 1` and `deepEqual(stdoutWrites('answer(x, 1);'), [])`; both pass in `proof/green-three-forms.txt` (lines 3 and 4 of the file) | pass |
| AC-2 | red on the scratch script when the two new forms are removed, green with them; the red run is kept | `proof/red-old-stdoutwrites.txt`: both new tests marked failed (`✖ ... flags console.log(`, `✖ ... flags process.stdout.end(`), 7 tests, 5 pass, 2 fail; `proof/green-three-forms.txt`: the same file 7 of 7 pass | pass |
| AC-3 | `stdoutWrites(MODULE)` stays empty | the `fake-gh-writes-whole AC-4` test (`deepEqual(stdoutWrites(MODULE), [])`) passes with the widened helper in `proof/green-three-forms.txt` (its first line) and in the gates (464 of 464 pass); `test-fixtures.mjs` is not in the diff | pass |
