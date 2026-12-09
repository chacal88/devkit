<!-- devkit-stage evidence result=passed attempt=1 commit=316f8afaa9e61b2d5768114b72cdd39c2cc6b23d -->
Commit: 316f8afaa9e61b2d5768114b72cdd39c2cc6b23d

# Evidence

Change: `refused-commit-auto-merge-test-archive-pr`. While a refused commit is held after the change's merge, in a `two-prs` project `nextStep` reads the archive pull request to the default branch first and the one to the test branch second, and returns `disable-auto-merge` with the number of the first that is open with auto-merge on; with neither it keeps `blocked` with `why: refused-commit`. Before the merge, and with no test branch, nothing changes. This is attempt 1. The proof was gathered earlier and is read from `proof/`; the verifier ran no test suite and no test file, only the cheap checks and the observed run listed below.

No live GitHub real run is part of this change: `deliver-check` never writes to GitHub, so the proof is `nextStep` and `collectState` on fixtures (the simulator case C-1), plus the observed `nextStep` output below (`proof/observed-nextstep.txt`).

### Gates

The selective gate ran with `TMPDIR=/var/tmp/ds` and `--concurrency=3` (the `tasks.md` command has neither), on the fake git, with no base merge due (the branch holds `origin/main` 68a56f0f as its base). Load average at its start was 1.19, 2.91, 3.09 on 8 cores, no other suite running.

| Gate | Command | Result |
|---|---|---|
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 66 `selected` lines in `proof/gate-2.txt`; `suite: 66 files, 4623 tests, 4623 pass, 0 fail, 1217.4s, concurrency 3`; exit 0; `check.py exit: 0` |
| 2.2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 (also in `proof/gate-2.txt`; run again in this verification) |
| 2.1 | `openspec validate refused-commit-auto-merge-test-archive-pr --type change --strict` | pass: `Change 'refused-commit-auto-merge-test-archive-pr' is valid`, exit 0 (`proof/validate.txt`) |
| 2.1 | `claude plugin validate .` | pass: `Validation passed`, exit 0 (`proof/validate.txt`) |
| 2.1 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (`proof/validate.txt`) |

The gate ran at `c0d3ff3c` plus the working-tree edits of this change, as `proof/gate-2.txt` line 1 says; the verified head is the commit above.

### Red and green runs

- Red (`proof/red.txt`): with the old R0, `refused-commit.test.mjs` ran `suite: 1 files, 41 tests, 38 pass, 3 fail`, exit 1; the three failures are Q-1, Q-2 and C-1.
- Green (`proof/green.txt`): after D-1, `suite: 3 files, 130 tests, 130 pass, 0 fail`, exit 0, in both runs recorded there.

### Mutations (`proof/mutations.txt`)

Each of M1 to M5 was applied alone to R0 of `deliver-check.mjs`, run on `refused-commit.test.mjs`, and the file restored and checked with `cmp` (0).

| Mutation | Tests red | Suite line |
|---|---|---|
| M1 | Q-1, Q-2, C-1 (as planned) | `41 tests, 38 pass, 3 fail` |
| M2 | Q-2, C-1 (as planned) | `41 tests, 39 pass, 2 fail` |
| M3 | Q-3 and `refused-commit-auto-merge-on` R-3 (as planned), plus Q-1 | `41 tests, 38 pass, 3 fail` |
| M4 | Q-3 and R-3 (as planned), plus Q-4 and `push-after-refused-commit` T8 | `41 tests, 37 pass, 4 fail` |
| M5 | Q-1, Q-2 (as planned), plus C-1 | `41 tests, 38 pass, 3 fail` |

Note, not a failure: M3, M4 and M5 killed more tests than `design.md` lists. M3 also reddens Q-1 (its "default merged" case: the merged default-branch archive pull request has auto-merge true, so dropping the `OPEN` term picks #13). M4 also reddens Q-4 and push-after-refused-commit T8 (the change pull request has no `autoMerge` key, which `!== false` reads as on). M5 also reddens C-1 (on the simulator the default-branch archive pull request is open with auto-merge off, so it hides the test-branch one). Every planned test is red, so the design's claims hold; the extra reds are more coverage.

### Observed run without the suite

A script in the scratchpad (not in the tree) imports `nextStep` from `plugins/openspec/hooks/deliver-check.mjs` and calls it with the `onArchiveBranch().state()` fixture of `deliver-check-archive-fixtures.mjs`, made a merged `two-prs` archive state (`testBranch: 'develop'`, a refused commit held) as `twoArchiveOf` does in `refused-commit.test.mjs`. The extracted lines are in `proof/observed-nextstep.txt`:

```
default off, test open+on: step=disable-auto-merge number=14 why=refused-commit
both open+on: step=disable-auto-merge number=13 why=refused-commit
default off, test off: step=blocked number=undefined why=refused-commit
default off, test merged: step=blocked number=undefined why=refused-commit
```

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `test-archive-disabled`: default-branch archive pull request not open with auto-merge on, test-branch one open with auto-merge on, a refused commit held: `disable-auto-merge` with the test pull request's number and `why` `refused-commit` | Observed run: default off, test open+on gives `disable-auto-merge`, number 14, `why=refused-commit`. Tests Q-1 (default merged, off or absent) and C-1 (simulator, real git) are green in the gate (`proof/gate-2.txt`, `proof/green.txt`) and red under M1 | pass |
| AC-2 | `default-first`: both on names the default-branch one; once off, the test-branch one; once both are off, `blocked` | Observed run: both on gives number 13; default off, test on gives number 14 (first row); both off gives `blocked`, `why=refused-commit`. Test Q-2 and C-1 green, red under M2 and M5 | pass |
| AC-3 | `test-archive-not-read`: a test-branch archive pull request not open, with auto-merge off, or absent gives `blocked` | Observed run: test off and test merged both give `blocked`. Test Q-3 covers merged, closed, off, unread, null and absent; green in the gate, red under M3 and M4. The absent case is not in the observed run, only in Q-3 | pass |
| AC-4 | `no-archive-same`: with no `state.archive` the rule reads `state.pr` alone; a project without a test branch is unchanged | Test Q-4 (before the merge a `two-prs` change judges its own pull request alone) and the existing `refused-commit-auto-merge-on` R-1 to R-5 are green in the gate (`proof/gate-2.txt`); Q-4 red under M4. Not re-run in the observed run | pass |
