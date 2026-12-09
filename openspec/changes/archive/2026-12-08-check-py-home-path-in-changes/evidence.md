<!-- devkit-stage evidence result=passed attempt=1 commit=1ba29d87a7e3ee171ab6dd58f9e3b4bbd14d4d86 -->
Commit: 1ba29d87a7e3ee171ab6dd58f9e3b4bbd14d4d86
# Evidence

The proof is text. The conductor ran the red cases, the real run and both gates under the machine
slot at this head (no base merge since: `origin/main` is already merged); the verifier read the
files under `proof/` and ran `python3 scripts/check.py` again on the finished change.

### Gates

| Gate | Command | Result |
|---|---|---|
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files`; `suite: 21 files, 1439 tests, 1439 pass, 0 fail, 243.1s, concurrency 10`, exit 0; the 21 `selected` lines are in `proof/gate-evidence.txt`. The run selected 21 files, not the 20 the plan's H-7 expected: the extra one is `plugins/openspec/hooks/forced-failure-recipe.test.mjs`, selected by `CONTRIBUTING.md` (all its tests passed). |
| 2.4 | `python3 scripts/check.py` | pass: prints `all checks passed`, exit 0 (`proof/gate-check.txt`); run again by the verifier on this change's finished folder, same output, exit 0 |

The red cases of task 2.1 (each a scratch edit of `scripts/check.py`, undone before the next; the
restore `cmp` exits 0), from `proof/red.txt`:

| Case | Edit | Result |
|---|---|---|
| M0 | the base's `check.py` | pass: red on the base as the plan expects: exit 1, `suite: 1 files, 9 tests, 2 pass, 7 fail`; the 7 failing tests are T-1 to T-7 (AC-1 V1 to V4, any extension, two forms on one line, `archive-notes` folder) |
| M1 | the call removed from `main()` | pass: red as the plan expects: exit 1, `suite: 1 files, 9 tests, 2 pass, 7 fail`; the 7 failing tests are T-1 to T-7 |
| M2 | `[A-Za-z0-9]` removed from `HOME_PATH` | pass: red as the plan expects: exit 1, `suite: 1 files, 9 tests, 8 pass, 1 fail`; the one failing test is T-8 (AC-2, the written forms and other text pass) |
| M3 | the `archive` skip removed | pass: red as the plan expects: exit 1, `suite: 1 files, 9 tests, 8 pass, 1 fail`; the one failing test is T-9 (AC-3, the archive and places outside the changes) |

The real run of task 2.2 (`proof/real-run.txt`): `python3 scripts/check.py --root <scratch tree>`
holding `r1.md` to `r4.md` under `openspec/changes/demo/`, an archive file and `docs/notes.md`, each
with a form, exited 1 and printed exactly the four lines `openspec/changes/demo/r<n>.md:1: absolute
home path (write $HOME)` for n = 1 to 4, none for the archive file or `docs/notes.md` (R1 to R6).
R7, `python3 scripts/check.py` on the worktree, printed `all checks passed`, exit 0.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | A file under an active change that holds a refused form fails the check with exit code 1 and `path:line: absolute home path (write $HOME)`, one case per form. | V1 `/Users/<name>/`: T-1 and real run R1 (exit 1, the `:1:` line). V2 `/home/<name>/`: T-2 and R2. V3 `C:\Users\<name>\`: T-3 and R3. V4 `C:/Users/<name>/`: T-4 and R4. A file that is not Markdown: T-5. The line number with two forms on one line: T-6. A folder named `archive-notes` is read: T-7. All of T-1 to T-7 passed in the gate run (`suite: 21 files, 1439 tests, 1439 pass, 0 fail`, `proof/gate-evidence.txt`) and failed on the base in M0 (`proof/red.txt`); the real run is `proof/real-run.txt`. | pass |
| AC-2 | A file that holds `$HOME`, `~` or an angle-bracket placeholder passes. | `$HOME`: T-8 case K1. `~`: T-8 case K2. Placeholder: T-8 cases K3, K4, K5 (one per form). Extra negatives: a bare `/home/` word, an empty file, undecodable bytes (K6 to K8). T-8 passed in the gate run; red in M2 when the name class is removed (`proof/red.txt`). | pass |
| AC-3 | A file under `openspec/changes/archive/`, and a file outside `openspec/changes/`, is not refused. | Archive file: T-9 case I1 and real run R5 (no line). Outside `openspec/changes/`: T-9 cases I2 (`docs/`) and I3 (`plugins/`) and real run R6 (no line). A `node_modules` folder inside a change: I4. T-9 passed in the gate run; red in M3 when the archive skip is removed (`proof/red.txt`). | pass |
| AC-4 | The test of AC-1 is red when the check is removed from `main()`. | M1 (call removed from `main()`): exit 1, 7 of 9 tests fail, exactly T-1 to T-7. M0 (the base's `check.py`, the check absent) gives the same 7 failures. Both in `proof/red.txt`. | pass |
| AC-5 | `python3 scripts/check.py` on this repository ends with `all checks passed`. | Gate 2.4 and real run R7: `all checks passed`, exit 0 (`proof/gate-check.txt`, `proof/real-run.txt`); the verifier's own run on the finished change printed the same. | pass |
