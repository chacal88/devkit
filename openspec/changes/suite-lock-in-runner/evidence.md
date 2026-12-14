<!-- devkit-stage evidence result=passed attempt=1 commit=905d8925469309338e2714bd324231e4c74b0969 -->
Commit: 905d8925469309338e2714bd324231e4c74b0969

# Evidence: suite-lock-in-runner

## Verification

The pr-verifier ran no test file, no `scripts/test-suite.mjs` and no `train-head.mjs` (the machine's test slot was not its to take): every test and real run below is read from `proof/`. It ran static checks and greps at the commit above.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| Phase 1 gate (task 1.9) | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.txt` holds the `tier: direct` line and the 24 `selected` lines; `suite: 24 files, 1817 tests, 1817 pass, 0 fail, 412.7s, concurrency 3`, exit 0. Run at `65f0a0c9` with the 1.4 code uncommitted, before the merge `4cc8e4c1` of the base; the later runs below cover the merged code. |
| Evidence gate (task 2.12) | `node scripts/test-suite.mjs --own-files` | pass: `proof/own-files.txt` holds the 88 `selected` lines; `suite: 88 files, 5972 tests, 5972 pass, 0 fail, 2015.5s, concurrency 3`, exit 0. Run at `92cda273` with `origin/main` `0390a133` merged, `TMPDIR=/var/tmp/d`, `--concurrency=3`, another change's gate running beside it (load 3.19 at start, 7.92 at end). No file outside `openspec/` differs between `92cda273` and the commit above. |
| Static check (tasks 1.10, 2.13) | `python3 scripts/check.py` | pass: run by the pr-verifier at the commit above, `all checks passed`, exit 0 |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `proof/train-head.txt`, `result: passed`, exit 0, head `a247eb8ab40f5693a0be6b7bba06c1270bdf018a`; 88 `selected` lines there; `suite: 88 files, 5972 tests, 5972 pass, 0 fail, 1657.9s, concurrency 3`. The file holds no `numbered` field. (base 0390a13, branch 91d339b) |

### Acceptance criteria

The test ids L-n, P-n, S-n are the `suite-lock-in-runner` tests of `test-slots.test.mjs`, `test-suite.test.mjs` and `roadmap-loop-conductor.test.mjs`; all of those files are `pass` in `proof/own-files.txt` and `proof/train-head.txt`. R-n are the real runs of `proof/real-run.txt` (at `bfd4e388`).

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | A selective run under a held whole suite starts no file until the slot is free and names the holder in one line | S-1: waits with one line naming `w`, starts the file after the release. S-2: `--own-files`, `--own-files --direct` and a named file each wait with one line and start nothing (the named file under the train's suite, with the train's line). S-8: a run that starts no file takes no slot. R-1: B printed `waiting for a whole-suite slot (suite-lock-in-runner)` at 0.5s, A ended at 40.3s, B's first `start` at 45.6s | pass |
| AC-2 | A whole run waits for the selective runs and names them; while it waits no selective run starts | L-2, L-3, S-3: a whole run waits naming `g1, g2`, records `suiteWaiting`, and a selective run started meanwhile waits for it. S-4: an `--own-files` run that selects the whole suite (git cannot tell the own files) waits the same way. R-2: B waited for A's gate, C waited naming B, C's file started only after B had ended | pass |
| AC-3 | Through `test-run`: a gate waits for any whole suite, a whole suite waits for the gates, the train's run goes first | Gate under a whole suite: P-1, L-1. Gate under the train's suite or waiting train: S-10, L-4. Whole suite waits for gates: P-2, L-2. Train first: L-4, S-4, S-10; R-8: the train's runner started its first file at 185.3s, the earlier waiting whole run at 200.2s. R-9 shows the wait lines in order of precedence | pass |
| AC-4 | A runner inside a `test-run` command, or started by a test file of a run, does not wait for its caller; a whole run under a gate holds the whole-suite slot while its files run | Inside a `test-run` command: S-5, S-9, R-3, R-7 (installed 0.72.3 as the caller), R-11. Started by a test file: S-6. Whole run under a gate: S-5, S-9, R-3, R-7 (ledger read during the run holds a `suite` entry and no gate). R-11 is judged from its lines: a file started, `suite: 2 files, 2 tests, 2 pass, 0 fail`, exit 0, no `devkit-test:` line, the ledger seen inside holds the outer suite and the inner gate and no entry of the runner, the ledger after is empty | pass |
| AC-5 | A run that ends, or gets SIGINT or SIGTERM waiting or running, leaves no entry of its own and removes no other's, save the caller's gate of AC-4 | Ends: S-1, S-5 (ledger empty after). SIGINT waiting: S-7, R-5 (exit 130, holder's entry kept). SIGTERM waiting: S-2, S-3, S-4 (exit 143, only the holders' entries left). SIGINT running and SIGTERM running: S-7, for a whole and a selective run, another process's entry kept. SIGHUP, beyond the criterion: S-7, R-5. A ledger that cannot be used or given back: S-11 | pass |
| AC-6 | `CONTRIBUTING.md`, `docs/openspec-flow.md` and `plugins/openspec/README.md` say the runner takes the slot itself and that a whole run and a selective run never overlap | pr-verifier grep at the commit above, per file: `a whole run and a selective run never overlap` counts 1 in each; the sentence that the runner takes the slot counts 1 in each (`The runner takes the slot itself` in CONTRIBUTING.md, `which takes its own slot` in docs/openspec-flow.md, `devkit's own runner take a slot` in the pack's README). `proof/greps.txt` G-1, G-4 | pass |
| AC-7 | A `test-run` inside another's command does not wait for the slot its caller holds | P-3: suite in suite, gate in gate, gate in suite and suite in gate all run under the outer call. P-4: a parent that holds a slot and hands nothing down. R-4: the four combinations, no wait line in any | pass |
| AC-8 | The slot nits are closed | SIGHUP gives the slot back and ends the command's process group: P-5, R-6 (exit 129, no `sleep 30` left). `testRunCmd` resolves the root once: the pr-verifier counted 1 `rootOf(` call in the function's body. The change check says what it tests: 1 `change === ''` in that body, and the test `capacity AC-22 test-run: no -- or an empty command exits 3` passes an empty `--change`. Typed owner name outside the root of a main checkout: P-6 (linked worktree and a folder below it). Two conducted run files: P-7. Whole suite as a background command: 1 match in `CONTRIBUTING.md`. Train first outside a run: 1 `#### Scenario: The train first outside a run` in the change's `specs/roadmap-conductor/spec.md`, and S-10 | pass |

### Static checks by the pr-verifier

- `python3 scripts/gen-catalog.py --check`: exit 0.
- `claude plugin validate .`: `Validation passed`, exit 0.
- `openspec validate suite-lock-in-runner --type change --strict` (2.0.0): `Change 'suite-lock-in-runner' is valid`.
- A search of `proof/` for home paths prints nothing.

### Red runs

- `proof/red-1.txt` (phase 1, before the 1.4 code): pass: red on the base as the plan expects, `ℹ tests 20`, 2 pass, 18 fail (P-6 and P-7 green, and L-9 in the conductor file); the `suite:` line reads 2 files, 21 tests, 3 pass, 18 fail.
- `proof/red-2.txt` (phase 2, before the 2.5 code): pass: red on the base as the plan expects, 11 tests, 1 pass (S-8), 10 fail. `proof/green-1.txt` (21 of 21) and `proof/green-2.txt` (11 of 11) are the green halves.
- `proof/gate-1-red.txt`: an earlier phase 1 gate run, 1816 of 1817, `specs-strict.test.mjs` failing; it preceded the spec split `2e331a7e`, and `proof/gate-1.txt` is the green run.

### Notes for the approver

- After the merge of the base, `proof/touched-2.txt` shows `test-slots.test.mjs` at 55 of 56 (P-7, the `TASK` name the merge removed). Commit `a6456f92` changes seven fixture lines: P-7's run file, and `task: undefined` to `items: undefined` in P-1 to P-6, which had gone on passing while their clone held a run file. The rerun there is 56 of 56.
- The S-8 fixture first committed `CHANGELOG.md`, which `deliver-check.mjs#RELEASE_FILE` excludes from the own files; commit `205b7638` changed that one line to `docs/guide.md`. The conducting session reports that it made this edit itself through a shell script, outside the implementer, that the guard did not stop it, and that the guard refused a later edit of the same kind. The pr-verifier could check the line and the commit, not who typed it or the guard's behaviour.
- R-7, R-10 and R-11 in `proof/real-run.txt` come from a second pass at the same head; the first pass proved nothing (its header says why) and its output is not kept. R-11's printed `CHECK` line is a driver error (`KeyError: 'suiteWaiting'`, a key the installed 0.72.3 does not write). One driver process spawned every command of the real runs.
- `plugins/openspec/hooks/test-suite.test.mjs` alone went from 45.4s (158 tests, `proof/times-before-2.txt`) to 95.7s (168 tests, `proof/touched-2.txt`): 50.3s more, under the 60s that task 2.7 asks to be noted.
- `proof/own-files.txt` does not say that the run had the scratch `DEVKIT_STATE_DIR` of the plan's prefix, its `TMPDIR` is `/var/tmp/d` and not `/var/tmp/sl`, and another gate ran beside it, where tasks.md asks for no other suite.
