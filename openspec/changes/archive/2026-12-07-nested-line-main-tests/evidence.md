<!-- devkit-stage evidence result=passed attempt=1 commit=4027379b69fff1ab513a29bcf3d44cf41bc591ab -->
Commit: 4027379b69fff1ab513a29bcf3d44cf41bc591ab

# Evidence: nested-line-main-tests

## Verification

Verified at the head above (clean worktree, no uncommitted work). The change is tests-only: `plugins/openspec/hooks/test-suite.test.mjs` (plus the proof files under `proof/`). In this verification no suite and no `node --test` run was started (a lock/slot rule forbade it): the gate rows and the mutation rows read the proof files the conductor recorded and cite what each holds. The checks I ran myself at this head are `python3 scripts/check.py` (`all checks passed`, exit 0), `git diff --exit-code origin/main -- scripts/test-suite.mjs` (no output, exit 0) and the read of the new tests in `plugins/openspec/hooks/test-suite.test.mjs` (lines 855-862, 897-922, 927-995).

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.3 phase 1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/phase-1-gate.txt` holds the `tier: direct` line and 5 `selected` lines (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`, each `by plugins/openspec/hooks/test-suite.test.mjs`); `suite: 5 files, 453 tests, 453 pass, 0 fail, 55.5s, concurrency 10` |
| 1.3 phase 1 gate | `python3 scripts/check.py` | pass: `check.py: all checks passed` at the end of `proof/phase-1-gate.txt`; run again at the head above: `all checks passed`, exit 0 |
| 2.4 phase 2 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/phase-2-gate.txt`, the `tier: direct` line and the same 5 `selected` lines; `suite: 5 files, 455 tests, 455 pass, 0 fail, 59.1s, concurrency 10` |
| 2.4 phase 2 gate | `python3 scripts/check.py` | pass: `check.py: all checks passed` at the end of `proof/phase-2-gate.txt`; run again at the head above: `all checks passed`, exit 0 |
| 3.4 phase 3 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/phase-3-gate.txt`, the `tier: direct` line and the same 5 `selected` lines; `suite: 5 files, 455 tests, 455 pass, 0 fail, 56.5s, concurrency 10` |
| 3.4 phase 3 gate | `python3 scripts/check.py` | pass: `check.py: all checks passed` at the end of `proof/phase-3-gate.txt`; run again at the head above: `all checks passed`, exit 0 |
| 3.5 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: `proof/evidence-gate.txt`, the same 5 `selected` lines (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`, each `by plugins/openspec/hooks/test-suite.test.mjs`); `suite: 5 files, 455 tests, 455 pass, 0 fail, 58.2s, concurrency 10` |
| 3.5 evidence gate | `python3 scripts/check.py` | pass: `check.py: all checks passed` at the end of `proof/evidence-gate.txt`; run again at the head above: `all checks passed`, exit 0 |

No `trainHead` hand-off was named, so no `train head` row.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The last assertion of T-1 no longer restates the `runRootLimit` formula; the nested numbers are pinned by literals (36 bytes, limit 12), so changing a constant or the formula turns a test red | Read at lines 855-862 of the test file: `NESTED_RUN_ROOT_BYTES` equals the literal 36, `runRootLimit(1)` equals the literal 71, `nestedTmpLimit(1)` and `nestedTmpLimit(100)` equal the literal 12 and `nestedTmpLimit(101)` the literal 11; the one derived assertion compares `NESTED_BASE_BYTES` with the byte length of the folder name `tmpFolder('devkit-b-')` gives, not with the `runRootLimit` formula. `proof/phase-1-mutations.txt`: M1 (`NESTED_BASE_BYTES` 16 to 17) exits 1 with T-1 failing (`37 !== 36`); M2 (`runRootLimit` returns its expression + 1) exits 1 with T-1 failing (`72 !== 71`); the run with no mutation exits 0 with T-1 passing | pass |
| AC-2 | A `main()`-level test runs `--own-files` with a branch whose own file selects the nesting file under a TMPDIR longer than 12 bytes and sees the line once; red when `main()` passes a different `chosen` or file count in that branch | Test `nested-line-main-tests AC-2 T-1` (lines 927-970, read): a tree of 101 suite files, a base TMPDIR of 30 bytes, `--own-files` on a branch that edits the module mapped to the nesting file: `selected` is the nesting file, exactly one `nested run root:` line equal to the whole expected text (`over 11`, the maximum for 101 files), and a second branch whose own file selects `a.test.mjs` prints none. `proof/phase-2-mutations.txt`: M3 (`chosen` to `files`) exits 1, T-1 failing on `no nesting file selected, no line`; M4 (`chosen: []`) exits 1, T-1 failing on the one-line assertion (actual `[]`); M5 (`fileCount: chosen.length`) exits 1, T-1 failing on the line (`over 12` against `over 11`); the run with no mutation exits 0, both tests passing. Variants: line with the nesting file selected (M4, M5 red), no line without it (M3 red) | pass |
| AC-3 | A `main()`-level test runs with a TMPDIR too long for the run root (fallback to the short folder) and a nesting file chosen, and sees no line, the run root under the short folder; red when `main()` passes the TMPDIR instead of the run root's folder | Test `nested-line-main-tests AC-3 T-2` (lines 974-995, read): a base of 60 bytes for 2 files makes `runParent` the real `/tmp`; the run exits 0, prints one `run root: <short>/devkit-suite-` line, no `nested run root:` line, starts both files and leaves the base empty. `proof/phase-2-mutations.txt`: M6 (`runRoot: made.runRoot` to a path under `tmpdir()`) exits 1 with AC-3 T-2 failing on its no-line assertion (`actual: true, expected: false`), AC-2 T-1 passing; the run with no mutation exits 0 | pass |
| AC-4 | T-4 asserts the whole line (its bytes and its limit for the real file count), red when the file count passed changes | Read at lines 897-922: T-4 compares the one printed line with the whole text built from the real folder, its byte length and `over 12`; a second run selecting only `a.test.mjs` prints none. `proof/phase-3-mutations.txt`: M7 (`fileCount: files.length + 100`) on the T-4 of the base exits 0 (the prefix check missed it, the review's finding); the same mutation on the new T-4 exits 1 with the whole-line assertion failing (actual `over 11`, expected `over 12`); the run with no mutation exits 0 | pass |
| AC-5 | No behaviour of `scripts/test-suite.mjs` changes (its diff is empty) | `git diff --exit-code origin/main -- scripts/test-suite.mjs` run in this verification: no output, exit 0. The same command ends `proof/phase-1-mutations.txt`, `proof/phase-2-mutations.txt` and `proof/phase-3-mutations.txt` with `# exit 0` | pass |

### Notes

- The mutation files hold runs of `node --test` with `TMPDIR=/var/tmp/devkit-suite` on the revisions named on each run's first line (`14c3469d`, `de3463ce`, `5fb0f3d1`); the test file's content and `scripts/test-suite.mjs` are unchanged between those revisions and the head above except for the phase commits and the proof commits that follow (the later commits `a6b6657d` and `4027379b` edit the T-4 assertion and record gates). I did not re-run them.
- The 453 tests of the phase 1 gate against 455 for the others are the two tests added in phase 2.
- `release.md` has `packs: []`: no version, no changelog entry, no ADR.

Outcome: verified
