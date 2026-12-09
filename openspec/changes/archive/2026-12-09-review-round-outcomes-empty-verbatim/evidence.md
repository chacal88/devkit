<!-- devkit-stage evidence result=passed attempt=2 commit=cdb4b993a4bd6c7abc9a403c0b5ea2b83b74daad -->
Commit: cdb4b993a4bd6c7abc9a403c0b5ea2b83b74daad

# Evidence

Change: `review-round-outcomes-empty-verbatim`. All runs below were saved earlier under `proof/`; this verification read them and ran no suite. This is the update after the review-round-1 fix (the `.trim() === ''` guard, so whitespace-only remainders drop the block too).

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| red run (1.2) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-round-outcomes-empty-verbatim" plugins/core/skills/review-change/scripts/review-round.test.mjs` | pass: red on the base code as the plan expects, exit 1, `suite: 1 files, 3 tests, 1 pass, 2 fail`; AC-1 and AC-3 tests failed, AC-2 test passed (`proof/red.txt`) |
| red run after the plan revision (fix) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-round-outcomes-empty-verbatim" plugins/core/skills/review-change/scripts/review-round.test.mjs` | pass: red as expected before the guard, exit 1, `suite: 1 files, 3 tests, 2 pass, 1 fail`; AC-1 failed on the whitespace-only cases, AC-2 and AC-3 passed (`proof/red-round2.txt`) |
| green run (1.4) | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs` | pass: `suite: 1 files, 139 tests, 139 pass, 0 fail, 9.6s, concurrency 3`, exit 0 (`proof/green.txt`) |
| green run after the fix | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs` | pass: `suite: 1 files, 139 tests, 139 pass, 0 fail, 9.6s, concurrency 3`, exit 0 (`proof/green-round2.txt`) |
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: re-run after merging the base; 8 selected files (review-round.test.mjs, deliver-check-items.test.mjs, deliver-check-merge-mode.test.mjs, git-seam.test.mjs, guard.test.mjs, test-suite.test.mjs, test-tmp.test.mjs, unnumbered-adr-citations.test.mjs; `selected` lines in `proof/phase-1-gate-direct.txt`); `suite: 8 files, 888 tests, 888 pass, 0 fail, 86.9s, concurrency 3` |
| 2.1 | `node plugins/core/skills/review-change/scripts/review-round.mjs outcomes --input <json>` (cases S, T and W) | pass: case S (sections hold only the Summary) exit 0, no verbatim block (`has-block: false`), prompt goes from the findings lines straight to `then a blank line, then the line: ### Summary`; case T (sections `### Notes` + `Kept.`) exit 0, block kept (`has-block: true`); case W (whitespace-only sections, round 1 review F1) exit 0, `has-block: false` (`proof/real-run-outcomes.txt`) |
| 2.2 | `git diff --stat origin/main -- openspec/specs/ scripts/test-map.json plugins/core/skills/review-change/SKILL.md` and `git diff --name-only origin/main -- plugins/` | pass: first prints nothing; second, re-run at this commit, lists exactly `review-round.test.mjs` and `review-round.workflow.js`, same as `proof/scope.txt` (not refreshed) |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: re-run after merging the base; same 8 selected files as 1.5 (`selected` lines in `proof/evidence-gate-own-files.txt`); `suite: 8 files, 888 tests, 888 pass, 0 fail, 86.6s, concurrency 3` |
| 2.4 | `python3 scripts/check.py` | pass: exit 0 (`proof/evidence-check.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `empty-block-dropped`: `writerPrompt` with sections holding only the Summary, or whitespace-only text besides it, has no `then a blank line, then this text, verbatim:` and no empty line after it | Test `review-round-outcomes-empty-verbatim AC-1` failed on the base (`proof/red.txt`), failed again on the whitespace-only cases before the guard (`proof/red-round2.txt`) and passes after the `.trim() === ''` guard (`proof/green.txt`, `proof/green-round2.txt`, 139/139); real run case S and case W printed no verbatim block, `has-block: false` (`proof/real-run-outcomes.txt`) | pass |
| AC-2 | `block-kept-with-text`: with text besides the Summary the block stays with that text | Test `... AC-2` passed on the base, after the change and after the fix (red, red-round2 and green runs); real run case T printed the block with `### Notes` / `Kept.`, `has-block: true`; the existing block-pinning tests stay green in the 139-test file run and in the 888-test own-files runs | pass |
| AC-3 | `both-paths`: `outcomes` prompts follow AC-1 and AC-2 on the script path and the workflow path | Test `... AC-3` failed on the base (`workflow code-quality-reviewer`) and passes after; real run of `review-round.mjs outcomes` (agents path) cases S, T and W as above; both paths share `writerPrompt`; scope check shows only the workflow script and its test changed | pass |
