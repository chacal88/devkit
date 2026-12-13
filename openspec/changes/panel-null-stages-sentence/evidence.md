<!-- devkit-stage evidence result=passed attempt=2 commit=9fb6f1badaca72454c3b955cef15ef54749da7ee -->
Commit: 9fb6f1badaca72454c3b955cef15ef54749da7ee

# Evidence: panel-null-stages-sentence

## Verification

Outcome: verified. The test results below are read from the extracted outputs under `proof/`; the verifier ran no test.
At this commit the verifier ran `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check` and
`openspec validate`.

The test runs were not taken at this commit. Each row says where it ran:

- `57117ee7` with the fix in the working tree (before the fix commit `c7c40487`): the panel gate and the red, M-1 to M-3
  and focused runs.
- `c7c40487`: the test file count.
- `e2550ff1` (origin/main `af08db81` merged in): the 2.13 evidence gate, not run again.
- the content committed as `9fb6f1ba`: `proof/identity-review.txt`.

Since `e2550ff1` the only file changed outside this change's folder is
`plugins/openspec/hooks/check-local-identity.test.mjs` (`9fb6f1ba`: two new tests and one more case). The same folder
holds the review round 1 records and the narrowed archived scenario of `specs/devkit-panel/spec.md` (`ce8d9fc8`, plan
approved again in `approval.md`). `git diff c7c40487 HEAD -- plugins/panel` prints nothing.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 | `claude plugin test plugins/panel` | pass: 500 pass, 0 fail, 500 tests across 4 files, exit 0 (`proof/panel.txt`, run at `57117ee7` with the fix in the working tree, not at this commit; no panel file changed since `c7c40487`) |
| 2.13 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: at `e2550ff1`, not at this commit, with `env TMPDIR=/var/tmp/pn` and `--concurrency=3`, exit 0; `suite: 73 files, 4719 tests, 4719 pass, 0 fail, 1533.3s, concurrency 3`; its 73 `selected` lines are in `proof/own-files.txt`. It ran the 4-test version of `check-local-identity.test.mjs`; the 6-test version ran alone (table "Other task runs"). The conducting session reports load average 0.12 at the start and 5.64 at the end, another session's gate running beside it (the proof file does not hold the load) |
| 2.14 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names it as a part and this change does not edit that key; the verifier also ran it at this commit: `all checks passed`, exit 0) |
| 2.15 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at this commit |
| 2.16 | `openspec validate panel-null-stages-sentence --type change --strict` | pass: `Change 'panel-null-stages-sentence' is valid`, exit 0, run by the verifier at this commit |

The plan asks for the evidence gate again after a later merge of the base that stales it (task 2.13). No merge followed
`e2550ff1`, so it was not run again. The other test files that `proof/own-files.txt` shows selected because of
`check-local-identity.test.mjs` (among them `git-seam.test.mjs`, `test-tmp.test.mjs` and `test-suite.test.mjs`) have
not run against its new content.

### Red and mutation runs

| Task | Run | Result |
| --- | --- | --- |
| 1.2 | panel tests before the panel fix (`proof/panel-red.txt`, at `57117ee7`) | pass: red on the base as the plan expects: 492 pass, 8 fail of 500, exit 1; the failing tests are the six `null-stages AC-1` tests and the edited D-8 and D-9 tests |
| 1.4 M-1 | the archived line of `noStagesLine` replaced by `if (false) return n.archived` (`proof/mutations.txt`, at `57117ee7`) | pass: red under the mutation as the plan expects: 499 pass, 1 fail, exit 1; the failing test is `null-stages AC-1 archived` |
| 2.2 | `null-stages AC-2` tests before the archive fix (`proof/archive-red.txt`, at `57117ee7`) | pass: red on the base as the plan expects: 2 tests, 0 pass, 2 fail, exit 1 |
| 2.5 | `check-local-identity.test.mjs`, 4 tests, before the `check.py` rule (`proof/identity-red.txt`, at `57117ee7`) | pass: red on the base as the plan expects: 4 tests, 2 pass, 2 fail (the two example-address tests), exit 1 |
| 2.8 M-2 | end anchor of `EXAMPLE_DOMAIN` removed (`proof/mutations.txt`, at `57117ee7`, 4-test version) | pass: red under the mutation as the plan expects: 4 tests, 3 pass, 1 fail (the near-miss test), exit 1 |
| 2.8 M-3 | start boundary of `EXAMPLE_DOMAIN` removed (`proof/mutations.txt`, at `57117ee7`, 4-test version) | pass: red under the mutation as the plan expects: 4 tests, 3 pass, 1 fail (the near-miss test), exit 1 |
| review 1, A | `.exists()` of `check_local_identity` replaced by `.is_dir()` (`proof/identity-review.txt`) | pass: red under the mutation: only the linked-worktree test fails, the other 5 pass (the file records no exit line for it) |
| review 1, B | `git config` read without `--local` (`proof/identity-review.txt`) | pass: red under the mutation: only the global-config test fails, the other 5 pass (the file records no exit line for it) |

`proof/mutations.txt` holds no sha256 of the restore (tasks 1.4 and 2.8 ask for one to be compared). What was checked
here: the committed line of `noStagesLine` and the committed pattern of `EXAMPLE_DOMAIN` are the unmutated ones of the
plan. For the review mutations, `proof/identity-review.txt` gives the restored sha256 of
`git diff origin/main -- scripts/check.py`, and the verifier got the same value at this commit
(`bea2d3a0ba0c07f66c5c2bbab7fc7c4473605be9e6bdeea2c42c07c27defefeb`).

### Other task runs

| Task | Run | Result |
| --- | --- | --- |
| 2.7 | the two test files of AC-2 and AC-3 together (`proof/green.txt`, at `57117ee7`, 4-test version of the identity file) | pass: 2 files, 41 tests, 41 pass, 0 fail, exit 0 |
| 2.9 | `test-tmp.test.mjs` (`proof/test-tmp.txt`, at `57117ee7`) | pass: 1 file, 12 tests, 12 pass, 0 fail, exit 0 |
| 2.10 | test file count (`proof/file-count.txt`, at `c7c40487`) | pass: the file records 111 on the plan base `9e941496` and 112 on the branch; the verifier counted 111 on `origin/main` and 112 at this commit |
| review 1 | `check-local-identity.test.mjs` alone (`proof/identity-review.txt`, on the content committed as `9fb6f1ba`; the file names no commit) | pass: `suite: 1 files, 6 tests, 6 pass, 0 fail, 3.7s, concurrency 3`, exit 0 |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The change panel and the stage detail say, in pt-BR and en, a sentence for each cause of an absent stage list; with no known cause, a sentence that names none | Each test renders both screens in both languages, expects the cause's sentence and none of the other four. Folder on another branch: `null-stages AC-1 wrong branch`. Previous script: `... previous script`. Lost marker: `... lost marker`. Archived, by state and by the change's own archive branch, judged before the reason code: `... archived` (red under M-1). No known cause (run fact, unknown code, another change's archive branch): `... no known cause`, and the edited D-8 and D-9 tests. Stage detail with stages listed but not the current one: the sixth `null-stages AC-1` test. All red before the fix (`proof/panel-red.txt`), all in the 500 of 500 green run (`proof/panel.txt`, at `57117ee7` with the fix) | pass |
| AC-2 | `project-loop.mjs archive <slice>` on a slice whose stage check ends `marker-missing` or reads the previous script exits 2 with `archive-refused`, gives the checker's reason, and leaves the folder | `marker-missing`: `null-stages AC-2 archive: ... lost its marker ...`; previous script: `null-stages AC-2 archive: ... previous script ...`. Each asserts, in en and pt-BR, exit 2, the whole body with `archive-refused` and the rendered reason, the folder present and nothing archived. Both red before the fix (`proof/archive-red.txt`), green after (`proof/green.txt`, at `57117ee7`) and in the evidence gate (`proof/own-files.txt`, at `e2550ff1`). The tests call `PL.main`, the entry of the command line | pass |
| AC-3 | `python3 scripts/check.py` fails on a checkout whose local git config names a `user.name` or `user.email` with an example address, printing the command that removes it; a real-looking address and no local value pass | Tests run `check.py` as a process on scratch repositories on real git. Example address in `user.email` (five forms) and in `user.name` (alone, in angle brackets, and both keys): exit 1 and the exact line with both `--unset-all` commands. Linked worktree, where `.git` is a file: exit 1. Real-looking address, the fixtures' address and near-miss domains: exit 0. No local value, no `.git`, a `.git` that is no repository, an example address in the global config only: exit 0. The two failing-address tests were red before the rule (`proof/identity-red.txt`); the near-miss test is red under M-2 and M-3; the linked-worktree and global-config tests are red under mutations A and B. All six tests green in `proof/identity-review.txt` (content of `9fb6f1ba`). In this worktree `git config --local --get user.email` exits 1 and `check.py` prints `all checks passed` at this commit | pass |

### Notes

- Not exercised: the panel was not opened in a live session. Its two screens are proven by the rendered lines of the
  plugin tests.
- Archived with no worktree: the narrowed scenario says such an entry keeps the line about the change not being read,
  not "it is archived", so the AC-1 archived sentence is proven only for a state that names a worktree. The existing
  tests with `root: null` use a state that is not archived; no test combines the two.
- Changed paths: `git diff --name-only origin/main...HEAD` names only the files listed at the top of `tasks.md` and
  files of this change's folder.
- Task 2.11's search for home paths under `proof/` prints one line of `proof/own-files.txt`, added after that task:
  the `selected` line of the home-path check's own test, whose file name contains the searched text. It is a false
  match, not a home path; `check.py` passes.
- Task 2.14 asks for a `pass` row. The row above is a `train:` row because `python3 scripts/check.py` is a part of the
  train's command (`docs/openspec-flow.md`, "Gate parts proven by the train").
- No defect was found in the diff against AC-1, AC-2 and AC-3.
