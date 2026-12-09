<!-- devkit-stage evidence result=passed attempt=1 commit=eb8af5a2c1007c62c0efdd07bdfd64eb5de4372b -->
Commit: eb8af5a2c1007c62c0efdd07bdfd64eb5de4372b

# Evidence

Change: `refused-commit-auto-merge-budget`. At or above the token cap, `decide` no longer turns the session step `disable-auto-merge` of a held refused commit (`detail.why` `refused-commit`) into the end `waiting-budget`: it hands the step to the session, and every other action keeps the hold (`passesBudgetHold`, `plugins/openspec/hooks/change-loop.mjs`). The proof was gathered earlier and is read from `proof/`; the verifier ran no test suite, only the one-off `decide` call recorded in `proof/observed-decide.txt`.

No live GitHub real run is part of this change: `deliver-check.mjs` is not touched, so the proof is `decide` and `collectState` on fixtures, plus the observed `decide` output below.

### Gates

The runs used `--concurrency=3` and `TMPDIR=/var/tmp/ds` (the `tasks.md` commands have neither).

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: 29 `selected` lines in `proof/gate-1.txt`; `suite: 29 files, 2088 tests, 2088 pass, 0 fail, 545.7s, concurrency 3`; exit 0; load average after the run 1.71, 2.31, 2.80 |
| 1.9 | `python3 scripts/check.py` | pass: all checks passed; exit 0 (`proof/gate-1.txt`) |
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 58 `selected` lines in `proof/gate-2.txt`; `suite: 58 files, 3873 tests, 3873 pass, 0 fail, 1098.9s, concurrency 3`; exit 0 |
| 2.9 | `python3 scripts/check.py` | pass: all checks passed; exit 0 (`proof/gate-2.txt`) |
| 2.1 | `openspec validate refused-commit-auto-merge-budget --type change --strict` | pass: change is valid; exit 0 (`proof/validate.txt`) |
| 2.1 | `claude plugin validate .` | pass: validation passed; exit 0 (`proof/validate.txt`) |
| 2.1 | `python3 scripts/gen-catalog.py --check` | pass: no output; exit 0 (`proof/validate.txt`) |

### Acceptance criteria

Red first: `proof/red.txt` (the tests before the code of task 1.2) shows B-1, B-4, B-7 and B-8 failing, `suite: 2 files, 158 tests, 154 pass, 4 fail`. Mutations M1 to M4 (`proof/mutations.txt`) each turn the named tests red and were restored.

| Id | Slug | What was done and observed | Result |
|---|---|---|---|
| AC-1 | `step-before-wait` | Test B-1: at the cap a `disable-auto-merge` row with `why` `refused-commit`, alone or ahead of a unit-tests stage, gives the session step as with no cap; B-4 pins `passesBudgetHold`; B-7 does it from `collectState` for PR 12. Mutation M1 (drop the `passesBudgetHold` term) turns red B-1 and B-7. Observed: `decide` with cap 2000000 and spent 2000000 gave `kind=session step=disable-auto-merge exit=0` (`proof/observed-decide.txt`). | pass |
| AC-2 | `other-rows-held` | Tests B-2 (no `why`, or another `why`) and B-3 (`enable-auto-merge` with `why` `refused-commit`): the end `waiting-budget`. Mutations M2 (drop the `why` test) turns red B-2, B-4; M3 (drop the step test) turns red B-3, B-4; M4 (drop the kind test) turns red B-4. Observed at the cap: no `why` gave shape `["end","waiting-for-owner","waiting-budget",1]`, and `enable-auto-merge` with `why` `refused-commit` the same shape. | pass |
| AC-3 | `blocked-after` | Test B-5: above the cap (2100000) the `blocked` row with `why` `refused-commit` ends blocked, for the build and the unit-tests parts; B-7 ends blocked once auto-merge is off. Observed: `kind=end`, shape `["end","blocked","refused-commit",2]`. | pass |
| AC-4 | `under-cap-same` | Test B-6: below the cap, with a spend of `null` and with no budget, five row kinds give the action of no cap. Observed: no cap, `disable-auto-merge` with `why` `refused-commit` gave the same session step, exit 0. B-8 and gate 2 cover the flow page text. | pass |

### Defects and notes

- No defect found.
- The gates ran with `--concurrency=3` and `TMPDIR=/var/tmp/ds`, not the bare `tasks.md` commands. The observed `decide` call ran on the committed tree at the commit above; importing the fixtures module started an empty node:test run (0 tests), which is not a suite run.
