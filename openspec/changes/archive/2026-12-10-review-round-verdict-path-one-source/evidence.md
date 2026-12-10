<!-- devkit-stage evidence result=passed attempt=1 commit=cd26e33d7f63a6841c7ea81032f7e4e7b1234689 -->
Commit: cd26e33d7f63a6841c7ea81032f7e4e7b1234689

# Evidence

Change: `review-round-verdict-path-one-source`. Proof files are under `openspec/changes/review-round-verdict-path-one-source/proof/`. This verification ran no test and no suite (the machine slot belongs to the session, which ran every command below); it read the proof files and copied their extracted lines. The `review-round.mjs` copy that runs this change's own review bench is the worktree's own copy.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `node scripts/test-suite.mjs --own-files` | pass: run by the session under its slot after the last merge of the base; `evidence-gate-own-files.txt` holds 11 `selected` lines (`plugins/compozy/kit/scripts/devkit-kit.test.mjs`, `plugins/core/skills/review-change/scripts/review-round.test.mjs`, `plugins/openspec/hooks/deliver-check-items.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-records.test.mjs`, `git-seam.test.mjs`, `guard.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`); `suite: 11 files, 1021 tests, 1021 pass, 0 fail, 89.4s, concurrency 10`; exit 0 |
| 1.10 | `python3 scripts/check.py` | pass: `evidence-check.txt`: `all checks passed`, exit 0 |

### Red, mutation, real-run and scope rows

| Step | Proof | Result |
| --- | --- | --- |
| 1.2 red | `proof/red.txt` | pass: red as the plan expects: on the base code `suite: 1 files, 17 tests, 14 pass, 3 fail`, exit 1; the three failing are the `review-round-verdict-path-one-source` AC-1, AC-2 and AC-3 tests; the P15 tests, the seven `review-round-agents-path-input-helper` tests and the five `review-round-inputs-notes` tests (14) pass |
| 1.5 green | `proof/green.txt` | pass: whole `review-round.test.mjs`: the three new AC-1, AC-2, AC-3 tests pass; `suite: 1 files, 159 tests, 159 pass, 0 fail, 6.9s, concurrency 10`; exit 0 |
| 1.6a mutation: writer literal | `proof/mutation-writer-literal.txt` | pass: red as the plan expects: with the `const file` line of `writerPrompt` put back as at the base, only the AC-2 test fails; `suite: 1 files, 17 tests, 16 pass, 1 fail`; exit 1 |
| 1.6b mutation: inputs copy | `proof/mutation-inputs-copy.txt` | pass: red as the plan expects: with the local `verdictFileOf` back in `review-round.mjs`, the AC-1 and AC-3 tests fail; `suite: 1 files, 17 tests, 15 pass, 2 fail`; exit 1. After the restore: `suite: 1 files, 17 tests, 17 pass, 0 fail`, restore exit 0 |
| 1.7 real run | `proof/real-run-same-paths.txt` | pass: scratch round, no agent, base (`origin/main` files) against branch files. Plain case and `verdictDir: 'reviews/resolution'` case: every `outcomes` and `inputs` run exit 0; the `Write your verdict file` line of each prompt and the `file=` of each `check-file-<reviewer>.json` name `<changeDir>/reviews/<reviewer>.md` (plain) and `<changeDir>/reviews/resolution/<reviewer>.md` (verdictDir), for both reviewers, base and branch alike; the four `cmp` per case (two prompts, two check-files) print `identical`, 8 in all |
| 1.8 scope | `proof/scope.txt` | pass: the changed plugin files are exactly `review-round.mjs`, `review-round.test.mjs` and `review-round.workflow.js` under `plugins/core/skills/review-change/scripts/`; `removed test lines: 0`; `Change 'review-round-verdict-path-one-source' is valid` |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `verdictFileOf` is exported from the workflow's rules section, returns the `reviews/` or `<verdictDir>/` path, and `review-round.mjs` holds no copy | The AC-1 test is red in `red.txt` (3 fail) and passes in `green.txt` (159/159); mutation 1.6b (local copy put back) fails it in `mutation-inputs-copy.txt`; the real run shows both path shapes in `real-run-same-paths.txt`, the same as the base | pass |
| AC-2 | `writerPrompt` names the file the rule returns (a marker in a scratch copy shows in the prompt) | The AC-2 test is red in `red.txt`, passes in `green.txt`; mutation 1.6a (literal back in `writerPrompt`) makes only it fail in `mutation-writer-literal.txt`; prompts identical to the base in `real-run-same-paths.txt` for both `verdictDir` cases | pass |
| AC-3 | `inputs` at `finish` writes, as each `check-file` `file`, what the rule returns (a marker in a scratch copy shows in the file) | The AC-3 test is red in `red.txt`, passes in `green.txt`; mutation 1.6b fails it in `mutation-inputs-copy.txt`; `file=` values and `cmp` of each `check-file` identical to the base in `real-run-same-paths.txt`, both cases | pass |
| AC-4 | the P15 test, the seven `inputs` tests of `review-round-agents-path-input-helper` and the five of `review-round-inputs-notes` pass unchanged | The 14 existing tests pass in `red.txt` (base code) and the whole file passes in `green.txt` (159/159) and in gate 1.9 (1021/1021); `scope.txt`: `removed test lines: 0`; real run: prompts and check-files identical to the base | pass |
