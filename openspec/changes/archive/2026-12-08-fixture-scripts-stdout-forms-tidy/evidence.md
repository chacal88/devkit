<!-- devkit-stage evidence result=passed attempt=1 commit=a13dfd312719d4376645f97db9be82925adb02b5 -->
Commit: a13dfd312719d4376645f97db9be82925adb02b5

# Evidence

Change: `fixture-scripts-stdout-forms-tidy` (`devkit-lite`). The selective gates and the mutation runs were made by the implementer; their output is kept under `proof/`. The verifier ran no test and no suite: it read those files, the diff (`git diff origin/main -- plugins`, one file, `plugins/openspec/hooks/fixture-scripts.test.mjs`, 8 insertions and 10 deletions) and ran the short gates (`python3 scripts/check.py`, `openspec validate ... --strict`) at the commit above.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: 6 selected files, all selected by `plugins/openspec/hooks/fixture-scripts.test.mjs` (`fixture-scripts`, `git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`, all under `plugins/openspec/hooks/`); `suite: 6 files, 497 tests, 497 pass, 0 fail, 81.0s, concurrency 3`; the `selected` lines and the exit 0 are in `proof/gate-direct.txt` |
| 1.4 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 2.1 | `node scripts/test-suite.mjs --own-files` | pass: the same 6 selected files; `suite: 6 files, 497 tests, 497 pass, 0 fail, 77.2s, concurrency 3`; the `selected` lines and the exit 0 are in `proof/gate-full.txt` |
| 2.1 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 2.1 | `openspec validate fixture-scripts-stdout-forms-tidy --type change --strict` | pass: `Change 'fixture-scripts-stdout-forms-tidy' is valid`, exit 0, run by the verifier at this commit |

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | The comments above the T-1 guard tests describe the helper as flagging a line that holds one of the forms, with no mention of an exit | The diff rewrites the comment above the AC-4 test to "`stdoutWrites` flags a line holding `process.stdout.write`, does not flag `answer(x, 1);`, and finds no such line in test-fixtures.mjs"; the two form-test comments (the "beside an exit" ones) are replaced by one comment above the table-driven test, "`stdoutWrites` flags a line holding `console.log(` or `process.stdout.end(`, whatever the other lines hold, and does not flag `answer(x, 1);`". None of the three comment lines contains the word exit. The comment above `stdoutForms` is unchanged. The test bodies still hold `process.exit(0)` as sample input, as the plan keeps them | pass |
| AC-2 | One table-driven test covers `console.log(` and `process.stdout.end(`, one row per form, each row asserting the form is flagged and `answer(x, 1);` is not, with the negative assertion written once | The diff replaces the two `fixture-scripts-answer-forms AC-1` tests with `fixture-scripts-stdout-forms-tidy AC-2 stdoutWrites flags a line holding console.log( or process.stdout.end(`: one `assert.deepEqual(stdoutWrites('answer(x, 1);'), [])` before the loop, and a loop over `['console.log(', 'process.stdout.end(']` with one subtest per form asserting `stdoutWrites(...).length === 1`. The AC-4 test keeps its own `process.stdout.write` case. Green in the restored run: `proof/green-restored.txt`, `suite: 1 files, 11 tests, 11 pass, 0 fail` | pass |
| AC-3 | A scratch mutation of the helper that drops one form turns the table-driven test red on that form's row; restored, it is green | Dropping `console.log(` from `stdoutForms` (`proof/red-drop-console-log.txt`): failing subtests are the table test and its `console.log(` row; `suite: 1 files, 11 tests, 9 pass, 2 fail`. Dropping `process.stdout.end(` (`proof/red-drop-stdout-end.txt`): failing subtests are the table test and its `process.stdout.end(` row; the same counts, 9 pass, 2 fail. Pass: red on the mutated helper as the plan expects. Restored (`proof/green-restored.txt`): 11 pass, 0 fail. The diff touches only the test file, so no mutation remains in the tree | pass |
| scope | Only the test file changes | `git diff origin/main -- plugins` lists one file; `stdoutForms` and `stdoutWrites` lines are not in the diff; `git status --short` is clean at this commit before this file | pass |

The proof files were read at this commit; the line counts and `suite:` lines above are copied from them, and `grep` for a home path under the change folder finds none.
