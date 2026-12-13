<!-- devkit-stage evidence result=passed attempt=1 commit=d6f813215ad15e6fb06401e4a7a56128b735eb55 -->
Commit: d6f813215ad15e6fb06401e4a7a56128b735eb55

# Evidence: panel-null-stages-sentence

## Verification

Outcome: verified. The test results below are read from the extracted outputs under `proof/`; the verifier ran no test.
At this commit the verifier ran `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check` and
`openspec validate`. The code at this commit equals the code of the merge `e2550ff1323fb46d138c69e5c7e82c1ed9a8946b`
(origin/main `af08db81` merged in): the later commits change only files of this change's folder.

`claude plugin test plugins/panel` and the red, mutation and focused runs ran on the working tree before the fix commit,
so their proof headers name the approval commit `57117ee7`. The merge of the base brought no file under `plugins/panel`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 | `claude plugin test plugins/panel` | pass: 500 pass, 0 fail, 500 tests across 4 files, exit 0 (`proof/panel.txt`, run at `57117ee7` with the fix in the working tree) |
| 2.13 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: at `e2550ff1`, with `env TMPDIR=/var/tmp/pn` and `--concurrency=3`, exit 0; `suite: 73 files, 4719 tests, 4719 pass, 0 fail, 1533.3s, concurrency 3`; its 73 `selected` lines are in `proof/own-files.txt`. The conducting session reports load average 0.12 at the start and 5.64 at the end, another session's gate running beside it (the proof file does not hold the load) |
| 2.14 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names it as a part and this change does not edit that key; the verifier also ran it at this commit: `all checks passed`, exit 0) |
| 2.15 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at this commit |
| 2.16 | `openspec validate panel-null-stages-sentence --type change --strict` | pass: `Change 'panel-null-stages-sentence' is valid`, exit 0, run by the verifier at this commit |

### Red and mutation runs

| Task | Run | Result |
| --- | --- | --- |
| 1.2 | panel tests before the panel fix (`proof/panel-red.txt`) | pass: red on the base as the plan expects: 492 pass, 8 fail of 500, exit 1; the failing tests are the six `null-stages AC-1` tests and the edited D-8 and D-9 tests |
| 1.4 M-1 | the archived line of `noStagesLine` replaced by `if (false) return n.archived` (`proof/mutations.txt`) | pass: red under the mutation as the plan expects: 499 pass, 1 fail, exit 1; the failing test is `null-stages AC-1 archived` |
| 2.2 | `null-stages AC-2` tests before the archive fix (`proof/archive-red.txt`) | pass: red on the base as the plan expects: 2 tests, 0 pass, 2 fail, exit 1 |
| 2.5 | `check-local-identity.test.mjs` before the `check.py` rule (`proof/identity-red.txt`) | pass: red on the base as the plan expects: 4 tests, 2 pass, 2 fail (the two example-address tests), exit 1 |
| 2.8 M-2 | end anchor of `EXAMPLE_DOMAIN` removed (`proof/mutations.txt`) | pass: red under the mutation as the plan expects: 4 tests, 3 pass, 1 fail (the near-miss test), exit 1 |
| 2.8 M-3 | start boundary of `EXAMPLE_DOMAIN` removed (`proof/mutations.txt`) | pass: red under the mutation as the plan expects: 4 tests, 3 pass, 1 fail (the near-miss test), exit 1 |

`proof/mutations.txt` holds no sha256 of the restore (tasks 1.4 and 2.8 ask for one to be compared). What was checked
here: the committed line of `noStagesLine` and the committed pattern of `EXAMPLE_DOMAIN` are the unmutated ones of the
plan.

### Other task runs

| Task | Run | Result |
| --- | --- | --- |
| 2.7 | the two test files of AC-2 and AC-3 together (`proof/green.txt`) | pass: 2 files, 41 tests, 41 pass, 0 fail, exit 0 |
| 2.9 | `test-tmp.test.mjs` (`proof/test-tmp.txt`) | pass: 1 file, 12 tests, 12 pass, 0 fail, exit 0 |
| 2.10 | test file count (`proof/file-count.txt`) | pass: 111 on the plan base `9e941496`, 112 on the branch; the verifier counted 112 at this commit |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The change panel and the stage detail say, in pt-BR and en, a sentence for each cause of an absent stage list; with no known cause, a sentence that names none | Each test renders both screens in both languages, expects the cause's sentence and none of the other four. Folder on another branch: `null-stages AC-1 wrong branch`. Previous script: `... previous script`. Lost marker: `... lost marker`. Archived, by state and by the change's own archive branch, judged before the reason code: `... archived` (red under M-1). No known cause (run fact, unknown code, another change's archive branch): `... no known cause`, and the edited D-8 and D-9 tests. Stage detail with stages listed but not the current one: the sixth `null-stages AC-1` test. All red before the fix (`proof/panel-red.txt`), all in the 500 of 500 green run (`proof/panel.txt`) | pass |
| AC-2 | `project-loop.mjs archive <slice>` on a slice whose stage check ends `marker-missing` or reads the previous script exits 2 with `archive-refused`, gives the checker's reason, and leaves the folder | `marker-missing`: `null-stages AC-2 archive: ... lost its marker ...`; previous script: `null-stages AC-2 archive: ... previous script ...`. Each asserts, in en and pt-BR, exit 2, the whole body with `archive-refused` and the rendered reason, the folder present and nothing archived. Both red before the fix (`proof/archive-red.txt`), green after (`proof/green.txt`) and in the evidence gate (`proof/own-files.txt`). The tests call `PL.main`, the entry of the command line | pass |
| AC-3 | `python3 scripts/check.py` fails on a checkout whose local git config names a `user.name` or `user.email` with an example address, printing the command that removes it; a real-looking address and no local value pass | Tests run `check.py` as a process on scratch repositories on real git. Example address in `user.email` (five forms) and in `user.name` (alone, and both keys): exit 1 and the exact line with both `--unset-all` commands. Real-looking address, the fixtures' address and near-miss domains: exit 0. No local value, no `.git`, a `.git` that is no repository: exit 0. The two failing-address tests were red before the rule (`proof/identity-red.txt`); the near-miss test is red under M-2 and M-3; all four are in `proof/green.txt` and the evidence gate. In this worktree `git config --local --get user.email` exits 1 and `check.py` prints `all checks passed` | pass |

### Notes

- Not exercised: the panel was not opened in a live session. Its two screens are proven by the rendered lines of the
  plugin tests.
- Changed paths: `git diff --name-only origin/main...HEAD` names only the files listed at the top of `tasks.md` and
  files of this change's folder.
- Task 2.11's search for home paths under `proof/` now prints one line of `proof/own-files.txt`, added after that task:
  the `selected` line of the home-path check's own test, whose file name contains the searched text. It is a false
  match, not a home path; `check.py` passes.
- Task 2.14 asks for a `pass` row. The row above is a `train:` row because `python3 scripts/check.py` is a part of the
  train's command (`docs/openspec-flow.md`, "Gate parts proven by the train").
- No defect was found in the diff against AC-1, AC-2 and AC-3.
