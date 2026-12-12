<!-- devkit-stage evidence result=passed attempt=1 commit=3aad3b463ee5adf7553fc2f53bd093582aea472a -->
Commit: 3aad3b463ee5adf7553fc2f53bd093582aea472a

# Evidence: request-file-test-barrier-bound

## Verification

The suite runs below were recorded by the conducting session under `proof/`. The verifier read those files and
did not run `scripts/test-suite.mjs` or `node --test` again (the gate slot was closed). The verifier ran
`python3 scripts/check.py`, the strict validation and the scope check at the commit above. The test file
`plugins/openspec/hooks/request-file.test.mjs` last changed in `1b1cfd02`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| Own files (task 1.8) | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/private/tmp/rfb ... --concurrency=3`; `suite: 7 files, 573 tests, 573 pass, 0 fail, 82.9s, concurrency 3`, exit 0; the seven `selected` lines (all by `request-file.test.mjs`) and the `suite:` line are in `proof/gate-own-files.txt`. The run printed the `nested run root:` line (TMPDIR 16 bytes, over 11). The result stands: it ran at HEAD `fe9dfaa7`, and no product or test file changed after it (only plan text and the gate's own proof file) |
| Repository checks (task 1.9) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0 |
| Plan validation (task 1.10) | `openspec validate request-file-test-barrier-bound --type change --strict` | pass: `Change 'request-file-test-barrier-bound' is valid` (`skip_specs` set, zero deltas), exit 0 |

### Recorded runs

| Run | What it showed | Result |
| --- | --- | --- |
| File run (task 1.2), `proof/file-run.txt` | 29 tests, 29 pass, 0 fail; the new barrier test took 527 ms; exit 0 | pass |
| Default bound (task 1.3), `proof/default-bound-run.txt` | scratch edit removing `, bound: 500`: the new test passed in 10030 ms (inside the planned 10000 to 30500 ms), 1 test, exit 0 | pass |
| M1, bound removed (task 1.4), `proof/mutation-m1.txt` | the new test red after 20507 ms (no hang), codes `[null, 3]` against `[2, 3]`, exit 1 | pass: red as the plan expects |
| M2, barrier children exit 1 (task 1.4), `proof/mutation-m2.txt` | both race tests red on the codes assertion, `[1, 1]` against `[0, 0]`, 2 tests, exit 1 | pass: red as the plan expects |
| After the last restore (task 1.5), `proof/file-run-after-restore.txt` | 29 tests, 29 pass, 0 fail; exit 0 | pass |
| Repeats, `proof/repeat-runs.txt` | five consecutive runs, each 29 tests, 29 pass, 0 fail, exit 0; 1-minute load 4.40 to 4.82 | pass |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | When one child of `race()` ends before writing its ready file, the other child stops waiting within 10 seconds and exits non-zero, and the run ends with a failure, never a hang | Sibling exits before its ready file: the new test (`quits: true`) passed with codes `[2, 3]`, output `barrier-timeout` and no requests folder (`proof/file-run.txt`). The 10 s default: the same test without `bound: 500` passed in 10030 ms (`proof/default-bound-run.txt`); `bound = 10_000` is on 1 line. No hang without the bound: M1 ended red after 20507 ms by the parent's kill (`proof/mutation-m1.txt`). A non-zero child fails the race tests: M2 (`proof/mutation-m2.txt`) | pass |
| AC-2 | The two tests that use `race()` assert that both children exit with code 0, and keep their current assertions (the numbers 1 and 2, the files, the titles and the gates) over 15 rounds each | `assert.deepEqual(codes, [0, 0]` is on lines 271 and 288; the diff of the two tests only takes `codes` from `race()` and adds that line, so the other assertions and the 15-round loops stand. Both tests pass (`proof/file-run.txt`, `proof/file-run-after-restore.txt`, `proof/repeat-runs.txt`); M2 turned both red on the codes assertion (`proof/mutation-m2.txt`) | pass |
| AC-3 | No behaviour of product code changes | Scope check (task 1.6): outside the change folder, `git diff --name-only origin/main` lists only `plugins/openspec/hooks/request-file.test.mjs` (33 lines added, 16 removed); the working tree was clean; `git diff --quiet origin/main -- plugins/openspec/hooks/request-file.mjs scripts/test-map.json` exited 0; no home path is in `proof/` | pass |

### Notes

- `origin/main` is at `fdc8897b`, the plan base, and is an ancestor of HEAD (task 1.7): nothing to merge. No
  fetch was made.
- `tasks.md` was corrected in `4c5fed90` to state what `--own-files` selects (seven test files, and the
  `nested run root:` line). `approval.md`, updated in `3aad3b46`, records the delegated approval of the new plan
  digest `sha256:54850308c7d6`.
