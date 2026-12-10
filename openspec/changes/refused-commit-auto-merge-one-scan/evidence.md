<!-- devkit-stage evidence result=passed attempt=1 commit=7b99297ee64f43bc3c5472ab15521b854c5c937e -->
Commit: 7b99297ee64f43bc3c5472ab15521b854c5c937e

# Evidence

Change: `refused-commit-auto-merge-one-scan`. `deliver-check.mjs` reads the remote-tracking refs once per run: the post-merge narrowing of the refused commits (`heldOnHead`) filters the result of the early `refusedCommits` scan instead of scanning again. The proof was gathered earlier by the conducting session under the machine slot and is read from `proof/`; the verifier ran no test file and no suite, only `python3 scripts/check.py`.

No live GitHub real run is part of this change: it alters no text an agent writes and no `nextStep` or `decide` step (`tasks.md`, Workflow follow-up). The plan has one gate only (`docs/conventions.md`, line 69).

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 67 `selected` lines in `proof/gate-2-own-files.txt`; `suite: 67 files, 4670 tests, 4670 pass, 0 fail, 830.7s, concurrency 10`; exit 0; run after merging `origin/main` (`b16e4f2d`) |
| 2.2 | `python3 scripts/check.py` | pass: all checks passed; exit 0 (run by the verifier at this commit) |
| 2.1 | `openspec validate refused-commit-auto-merge-one-scan --type change --strict` | pass: change is valid; exit 0 (`proof/validate.txt`) |
| 2.1 | `claude plugin validate .` | pass: validation passed; exit 0 (`proof/validate.txt`) |
| 2.1 | `python3 scripts/gen-catalog.py --check` | pass: no output; exit 0 (`proof/validate.txt`) |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` | pass: red on the base as the plan expects: O-1 and O-4 failing, `suite: 1 files, 53 tests, 51 pass, 2 fail, 36.7s, concurrency 10`; exit 1 (`proof/red.txt`) |
| 1.4 | `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` | pass: `suite: 1 files, 53 tests, 53 pass, 0 fail, 34.2s, concurrency 10`; exit 0 (`proof/green.txt`, fake git; no `selected` line because a file was named) |
| 1.4 | `env DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` | pass: `suite: 1 files, 53 tests, 53 pass, 0 fail, 82.1s, concurrency 10`; exit 0 (`proof/green.txt`, real git; no `selected` line because a file was named) |

### Acceptance criteria

Red first: `proof/red.txt` (the tests before the code, task 1.2) shows O-1 and O-4 failing, the other 51 tests passing. Mutations (`proof/mutations.txt`), each restored afterwards: M1 (second scan back) turns exactly O-1 red; M2 (filter dropped) turns exactly O-2 and refused-commit-auto-merge-pr-mode P-5 red; M3 and M4 turn exactly O-4 red.

| Id | Slug | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `one-scan-per-run` | Test O-1: after the merge with a refused commit held on HEAD, the run reads the remote-tracking refs once and the commit still holds. Red on the base (`scans` 2 against 1, `proof/red.txt`), green after the change on fake and real git (`proof/green.txt`). Mutation M1 (second scan back) turns exactly O-1 red. | pass |
| AC-2 | `same-narrowing` | Tests O-2 (the narrowing gives what `refusedCommits` on HEAD gives, a commit held on the support branch alone holds nothing, commits on HEAD hold oldest first), O-4 (`heldOnHead` keeps the commits the head reaches in their order, holds nothing with no head or nothing held, throws when git cannot answer) and refused-commit-auto-merge-pr-mode P-5. M2 (filter dropped) turns exactly O-2 and P-5 red; M3 and M4 turn exactly O-4 red (`proof/mutations.txt`). | pass |
| AC-3 | `no-narrowing-scans-once` | Test O-3: a run with no narrowing (no merge of the base) scans once. Green at the base by design and green after the change, 53 of 53 on fake and real git (`proof/green.txt`). | pass |
| AC-4 | `no-behaviour-change` | The T1 tests and the other 49 tests of `plugins/openspec/hooks/refused-commit.test.mjs` pass unchanged on fake and real git (53/53, `proof/green.txt`). The evidence gate `node scripts/test-suite.mjs --own-files` passes over 67 files, 4670 of 4670 tests (`proof/gate-2-own-files.txt`). | pass |

### Defects and notes

- No defect found.
- The verifier ran no test file and no suite; the test results above were recorded by the conductor under the machine slot. The runs used `concurrency 10` as the suite chose it.
- `proof/green.txt` has no `selected` line because a file was named on the command line.
