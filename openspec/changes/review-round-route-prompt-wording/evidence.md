<!-- devkit-stage evidence result=passed attempt=1 commit=246a140450ec65a446b8823f4e6e03855b223d5f -->
Commit: 246a140450ec65a446b8823f4e6e03855b223d5f

# Evidence

Verified at `246a1404`, clean tree. The gate ran on the fake git (no `DEVKIT_SUITE_GIT=real`). The whole suite was not run. The test runs were made by the conductor under the machine slot; their output is in `proof/`. The verifier ran only read-only checks (`git status`, `python3 scripts/check.py`).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files` | pass: 8 selected files (review-round.test.mjs, deliver-check-items.test.mjs, deliver-check-merge-mode.test.mjs, git-seam.test.mjs, guard.test.mjs, test-suite.test.mjs, test-tmp.test.mjs, unnumbered-adr-citations.test.mjs); `suite: 8 files, 838 tests, 838 pass, 0 fail, 66.7s, concurrency 10`; the `selected` lines are in `proof/evidence-gate-own-files.txt`; the loop's run-gate also ran 1.7 and reported green |
| 1.7 | `python3 scripts/check.py` | pass: `all checks passed` (re-run here at `246a1404`; the proof file records `check.py exit=0`) |
| 1.2 | `node --test --test-name-pattern route-prompt-wording review-round.test.mjs` | pass: red on the old wording as the plan expects: `AssertionError: the line does not say the delimiter is quoted`, `exit=1` (`proof/red.txt`) |
| 1.5 | `node --test --test-name-pattern route-prompt-wording review-round.test.mjs` | pass: mutation of the heredoc opening (delimiter unquoted) is red once: `pass 0`, `fail 1`, `the heredoc opening is not there exactly once` (`proof/mutation-opening.txt`) |
| 1.5 | `node --test --test-name-pattern route-prompt-wording review-round.test.mjs` | pass: mutation of the closing instruction is red once: `pass 0`, `fail 1`, `the closing instruction is not there exactly once`; file restored, `cmp` of the saved copy exit 0, and the command green after (`pass 1`, `fail 0`) (`proof/mutation-closing.txt`) |
| 1.6 | `git diff --name-only origin/main -- plugins/` | pass: lists exactly `review-round.test.mjs` and `review-round.workflow.js`; spec and `scripts/test-map.json` untouched (`proof/scope.txt`) |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `routeLine(file)` says the route is one heredoc whose delimiter is quoted and whose redirection target is that same path, unquoted; the old "one quoted heredoc to that same path" is gone | `proof/red.txt`: the new structural test fails on the old wording (`the line does not say the delimiter is quoted`, exit 1). The same test is green after the reword (`proof/mutation-closing.txt`, final run `pass 1`, `fail 0`) and inside the 838 pass of the own-files gate (`proof/evidence-gate-own-files.txt`). The scope check lists `review-round.workflow.js` as changed. | pass |
| AC-2 | The self-comparison of `routeLine` with `loadRules().routeLine` is gone; a structural check replaces it and goes red when the heredoc opening or the closing instruction changes | `proof/mutation-opening.txt`: opening mutated, `fail 1`, `the heredoc opening is not there exactly once`. `proof/mutation-closing.txt`: closing instruction mutated, `fail 1`, `the closing instruction is not there exactly once`; after the restore `cmp` exit 0 and the test green. Each variant (opening, closing) has its own run. | pass |
| AC-3 | The position test and every other test of the file stay green; the spec file is not edited | `proof/evidence-gate-own-files.txt`: `selected` includes `review-round.test.mjs`; `suite: 8 files, 838 tests, 838 pass, 0 fail`. `proof/scope.txt`: only the two plugin files changed; `git diff --stat origin/main -- openspec/specs/ scripts/test-map.json` was recorded empty by the conductor (task 1.6). | pass |
