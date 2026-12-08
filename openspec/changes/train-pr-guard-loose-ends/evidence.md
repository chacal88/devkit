<!-- devkit-stage evidence result=passed attempt=1 commit=30aabdf99fb88051fab9dd2d36e8f8738b9e25ee -->
Commit: 30aabdf99fb88051fab9dd2d36e8f8738b9e25ee

# Evidence

Change: `train-pr-guard-loose-ends`. Verified at the commit above; `plugins/` and `scripts/` have no uncommitted change (`git status --short plugins scripts` is empty). The verifier ran no test file: the gate runs were made by the conducting session and their output is saved under `openspec/changes/train-pr-guard-loose-ends/proof/`; the verifier read them with grep. It ran `openspec validate` and `python3 scripts/check.py` itself.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 (own files, real git) | `node scripts/test-suite.mjs --own-files` | pass: run as `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files --concurrency=3`; `proof/own-files-real.txt` line 5707: `suite: 67 files, 4771 tests, 4771 pass, 0 fail, 1368.8s, concurrency 3`; the 67 `selected` lines (file by file, each `pass`) are in that file; it holds the two new tests (lines 443 and 449) |
| 1.4 (guard file alone, real git) | `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` | pass: run with `DEVKIT_SUITE_GIT=real`; `proof/guard-test-real.txt` line 276: `suite: 1 files, 263 tests, 263 pass, 0 fail, 59.3s, concurrency 3` |
| check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (run by the verifier) |
| validate | `openspec validate train-pr-guard-loose-ends --type change --strict` | pass: `Change 'train-pr-guard-loose-ends' is valid`, exit 0 (run by the verifier) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `guard.mjs bash` on `gh pr create --head train/<n>` from a folder outside any git repository exits 2 with the absent-record message | New test `conductor train pr: with no live train claim and outside a tick, a project folder with no readable .git is refused naming the record` (`plugins/openspec/hooks/guard.test.mjs`, in `git diff origin/main`): asserts `commonDirOf(root) === null`, exit 2, and stderr matching `the pull request of train/3 needs its train record: the branch train/3 holds no openspec/trains/3.md`, and no several-changes text. Green: `proof/guard-test-real.txt` line 211 and `proof/own-files-real.txt` line 443. `scripts/test-map.json` is not in the diff. | pass |
| AC-2 | The `bash` dispatch waits for `guardBash`'s promise and exits explicitly; a refused train head still exits 2 with its message, an allowed one exits 0 | `git diff origin/main -- plugins/openspec/hooks/guard.mjs`: the dispatch line `else if (mode === 'bash') guardBash(readStdin());` became `else if (mode === 'bash') Promise.resolve(guardBash(readStdin())).then(() => process.exit(process.exitCode \|\| 0));`, and the comment above `guardBash`'s last line now says the dispatch waits for it and then exits, as for `ci` (2 lines changed in the file). The three existing tests of H-5, all green in `proof/guard-test-real.txt`: deny, `conductor train pr: with no live train claim and outside a tick, no train/<n> branch or a branch with no record is refused naming the record, with two or no active change` (line 210, exit 2 and `holds no openspec/trains/3.md`); deny, `conductor train pr: guard.mjs alone, without deliver-check.mjs, refuses the train's pull request naming the reader` (line 216, exit 2, message on stderr); allow, `conductor train pr: with no live train claim, a session that is no tick's opens train/<n>'s pull request on its record, with two, one or no active change` (line 209, exit 0). New test `conductor train pr: a rejection while judging the train's record does not exit 0` (line 217; `proof/own-files-real.txt` line 449): a stub `deliver-check.mjs` whose `parseTrainRecord` throws gives a status that is neither 0 nor 2, with the error on stderr, so the awaited dispatch turns no rejection into an allow. | pass |
| AC-3 | The `roadmap-conductor` spec has a scenario for `deliver-check.mjs` that cannot be loaded beside `guard.mjs` | `openspec/changes/train-pr-guard-loose-ends/specs/roadmap-conductor/spec.md` line 33: `#### Scenario: The record reader cannot be loaded` (WHEN `deliver-check.mjs` cannot be loaded beside `guard.mjs`; THEN the hook refuses it with a message saying `deliver-check.mjs`, which reads the record, could not be loaded, gives the load error, and names no several active OpenSpec changes). The pinning test, unedited, is at `guard.test.mjs` line 2952 (`... could not be loaded beside guard\.mjs \(`) and is green (`proof/guard-test-real.txt` line 216). `openspec validate ... --strict` passes (gate row above). | pass |

## Outcome

verified: all three criteria have proof and every gate row is a pass.
