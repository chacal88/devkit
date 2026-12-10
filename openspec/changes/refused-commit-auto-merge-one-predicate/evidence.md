<!-- devkit-stage evidence result=passed attempt=1 commit=d6ba5a5410928a0bdcb0e18223b2b6ee480a3319 -->
Commit: d6ba5a5410928a0bdcb0e18223b2b6ee480a3319

# Evidence

Change: `refused-commit-auto-merge-one-predicate`. The refused-commit `disable-auto-merge` row is decided by one exported predicate, `isRefusedCommitOff`, in `plugins/openspec/hooks/change-loop.mjs`; `passesBudgetHold` and `buildPart`'s `refusedOff` both call it. The proof was gathered earlier by the conductor under the machine slot and is read from `proof/`; the verifier ran no test file and no suite, only `python3 scripts/check.py`.

No live GitHub real run is part of this change: it alters no text an agent writes and no plan rule reacts to an agent's failure. Per `docs/conventions.md` (one selective gate per product state), the plan has no `--direct` gate; the one selective gate is task 2.9.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 56 `selected` lines in `proof/gate-2-own-files.txt`; `suite: 56 files, 3728 tests, 3728 pass, 0 fail, 577.1s, concurrency 10`; exit 0 |
| 2.2 | `python3 scripts/check.py` | pass: all checks passed; exit 0 |
| 2.1 | `openspec validate refused-commit-auto-merge-one-predicate --type change --strict` | pass: change is valid; exit 0 (`proof/validate.txt`) |
| 2.1 | `claude plugin validate .` | pass: validation passed; exit 0 (`proof/validate.txt`) |
| 2.1 | `python3 scripts/gen-catalog.py --check` | pass: no output; exit 0 (`proof/validate.txt`) |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` | pass: red on the base as the plan expects; `suite: 1 files, 124 tests, 122 pass, 2 fail, 51.7s, concurrency 10`, P-1 and P-2 failing and nothing else, exit 1 (`proof/red.txt`) |
| 1.5 | `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` | pass: mutations M1, M2 and M3, each restored after its run (`proof/mutations.txt`); see the criteria below |

### Acceptance criteria

Red first: `proof/red.txt` (the tests before the code of task 1.3) shows P-1 and P-2 failing, `suite: 1 files, 124 tests, 122 pass, 2 fail`; the other 122 tests pass on the base. Mutations (`proof/mutations.txt`): M1 turns red exactly B-1, B-4, B-7, L-1, L-3, P-1, P-2 and L-4 (8 tests, `suite: 1 files, 124 tests, 116 pass, 8 fail`); M2 and M3 each turn exactly P-2 red (`123 pass, 1 fail`); all three were restored.

| Id | Slug | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `one-predicate` | Test P-1 pins `isRefusedCommitOff`: true only for step `disable-auto-merge` with why `refused-commit`, false for another step, another why or a missing one. Red on the base (`proof/red.txt`), green after task 1.3, and in the gate (`proof/gate-2-own-files.txt`). Mutation M1 (the predicate always false) turns P-1 red among the 8 tests named above. | pass |
| AC-2 | `both-sites-use-it` | Test P-2: `passesBudgetHold` and `refusedOff` answer through `isRefusedCommitOff` and keep no literal of their own. Mutation M1 turns P-1 and P-2 and the behaviour tests of both sites red; M2 and M3 (one site keeps its own literal) each turn exactly P-2 red (`proof/mutations.txt`). | pass |
| AC-3 | `no-behaviour-change` | No behaviour changes: the other 122 tests of `change-loop-next.test.mjs`, B-4, L-1 and L-2 included, pass on the base and in the gate (`proof/gate-2-own-files.txt`, 3728 tests, 0 fail). The existing tests of both call sites are not edited (task 1.1 check: 0 deleted lines). | pass |

### Defects and notes

- No defect found.
- The gate ran with `concurrency 10`; the `tasks.md` command has no concurrency flag. The red and mutation runs exit 1 by design.
