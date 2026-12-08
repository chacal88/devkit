<!-- devkit-stage evidence result=passed attempt=1 commit=1b7d1472bf74c301fd0dbf63bcaba7e9d9bb7881 -->
Commit: 1b7d1472bf74c301fd0dbf63bcaba7e9d9bb7881

# Evidence

Change: `whole-write-eagain-test` · Date: 2026-12-07 · Verified at `1b7d1472` (product commit `06abce1a`).

The suite runs were made by the conducting session, which holds the machine's suite slot, as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs ...`. The verifier did not run any suite or test file: it read the lines below from the files under `proof/`. The verifier itself ran `python3 scripts/check.py`, `openspec validate`, `git diff --name-only origin/main`, `git status --short` and the `grep` of task 1.2.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.1 green | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`; read from `proof/fixture-scripts-green.txt`: `ℹ pass 5`, `pass 1.7s plugins/openspec/hooks/fixture-scripts.test.mjs`, `suite: 1 files, 5 tests, 5 pass, 0 fail, 1.7s, concurrency 10` (T-1 to T-4 unchanged, T-5 new) |
| 1.2 red | `node scripts/test-suite.mjs --test-name-pattern="^whole-write-eagain-test" plugins/openspec/hooks/fixture-scripts.test.mjs` | pass: red against the copy without the EAGAIN catch, as the plan expects (T-5 `whole-write-eagain-test AC-1 AC-2 ...` failed on its status, `1 !== 3`, actual 1 and expected 3, at `fixture-scripts.test.mjs:110`, after the `throws` assertion (`'x'`) had passed; `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.4s, concurrency 10`, only T-5 selected); read from `proof/red-no-eagain-catch.txt` |
| 1.2 green after red | `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`; read from `proof/fixture-scripts-green-after-red.txt`: `ℹ pass 5`, `suite: 1 files, 5 tests, 5 pass, 0 fail, 1.7s, concurrency 10`; `grep -c "no-retry" plugins/openspec/hooks/fixture-scripts.test.mjs` prints `0` (run by the verifier) |
| 1.3 | `git status --short` and `git diff --name-only origin/main` | pass: `git status --short` prints nothing; the diff lists neither `scripts/test-map.json` nor `plugins/openspec/hooks/test-fixtures.mjs` (run by the verifier) |
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`; read from `proof/gate-direct.txt`: `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations, the first by itself, the other five by `fixture-scripts.test.mjs`); `suite: 6 files, 458 tests, 458 pass, 0 fail, 60.2s, concurrency 10`. A selective run, not a whole-suite pass |
| 1.4 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier at `1b7d1472`) |
| 2.1 | `git diff --name-only origin/main` | pass: lists only `plugins/openspec/hooks/fixture-scripts.test.mjs` and files under `openspec/changes/whole-write-eagain-test/` (`.openspec.yaml`, `approval.md`, `proof/` five files, `proposal.md`, `release.md`, `requirements.md`, `tasks.md`); this `evidence.md` is added to that folder |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: run with `env TMPDIR=/var/tmp/devkit-suite`; read from `proof/gate-own-files.txt`: 6 `selected` lines (fixture-scripts, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations, each by `plugins/openspec/hooks/fixture-scripts.test.mjs`); `suite: 6 files, 458 tests, 458 pass, 0 fail, 61.4s, concurrency 10`. A selective run, not a whole-suite pass |
| 2.2 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier at `1b7d1472`) |
| 2.2 | `openspec validate whole-write-eagain-test --type change --strict` | pass: `Change 'whole-write-eagain-test' is valid` (run by the verifier; info line: `skip_specs is set in .openspec.yaml`) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | A test in `fixture-scripts.test.mjs` runs the node fake `gh` with `fs.writeSync` made to throw `EAGAIN` on its first stdout write, and the answer (a body larger than one write, with the fixture's exit code) arrives whole and byte for byte | T-5 (`whole-write-eagain-test AC-1 AC-2 ...`, 200 KiB body, exit 3) green in `proof/fixture-scripts-green.txt` (5 tests, 5 pass) and again in `proof/fixture-scripts-green-after-red.txt`; green in the direct and `--own-files` gates (458 tests, 0 fail each) | pass |
| AC-2 | The same test shows the throw happened once (the simulation was exercised, not skipped) | the `throws` counter assertion (`'x'`) comes first in T-5: in the red run it passed before the status assertion failed (`proof/red-no-eagain-catch.txt`), so the preload threw; in the green runs it passes with the retry | pass |
| AC-3 | With the `EAGAIN` retry removed from a copy of the fake `gh` script, the same case fails; with the retry it passes (both runs recorded in `evidence.md`) | red: `proof/red-no-eagain-catch.txt`, `1 !== 3`, T-5 only, 0 pass 1 fail; green with the retry: `proof/fixture-scripts-green.txt` and `proof/fixture-scripts-green-after-red.txt`; `grep -c "no-retry"` of the test file prints `0` after the red run | pass |
| AC-4 | `test-fixtures.mjs` and the fake `gh`'s behaviour are unchanged (only the test file, and `scripts/test-map.json` if the suite requires it, are edited) | `git diff --name-only origin/main` lists neither `plugins/openspec/hooks/test-fixtures.mjs` nor `scripts/test-map.json`; the one product file is `plugins/openspec/hooks/fixture-scripts.test.mjs`; the gates accepted the map unchanged | pass |

No defect found. Outcome: verified.
