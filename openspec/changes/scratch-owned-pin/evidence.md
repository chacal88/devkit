<!-- devkit-stage evidence result=passed attempt=1 commit=331295c7851d07ac4aeb884244e732b99b7d7d8c -->
Commit: 331295c7851d07ac4aeb884244e732b99b7d7d8c

# Evidence

Change: `scratch-owned-pin` · Date: 2026-12-06. Outcome: **verified**. The verified head is d80276d9
(the tree was clean at that commit; only this file is new). Nothing was re-run for this file: every
row below reads a saved proof under this change's `proof/` folder, and the numbers were counted from
those files.

## Verification

Paths under `proof/` are relative to this change's folder.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| evidence gate (task 1.4) | `node scripts/test-suite.mjs --own-files` | pass: `proof/own-files.txt` holds 5 `selected` lines, each file `pass` (none `FAIL` or `LEFT`): `git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and `train-head.test.mjs` (all under `plugins/openspec/hooks/`), among them `selected plugins/openspec/hooks/train-head.test.mjs by plugins/openspec/hooks/train-head-scratch-fixtures.mjs, plugins/openspec/hooks/train-head.test.mjs`; `suite: 5 files, 395 tests, 395 pass, 0 fail, 179.8s, concurrency 3`. Fake git. The renamed helper's test (`train-head.test.mjs`, `pass 117.0s`) passed inside this run |
| check (task 1.4) | `python3 scripts/check.py` | pass: printed `all checks passed` (last line of `proof/whole-suite-by-rename.txt`; the gate task's `&&` ran it after the own-files run) |
| evidence gate after merging origin/main | `node scripts/test-suite.mjs --own-files` then `python3 scripts/check.py` | pass: `proof/own-files-after-merge.txt` holds 5 `selected` lines (`git-seam.test.mjs`, `guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and `train-head.test.mjs`, all under `plugins/openspec/hooks/`, each selected by `plugins/openspec/hooks/train-head-scratch-fixtures.mjs` and `plugins/openspec/hooks/train-head.test.mjs`); `suite: 5 files, 427 tests, 427 pass, 0 fail, 165.4s, concurrency 3`; `python3 scripts/check.py` printed `all checks passed` |
| train-head test file alone, fake git (task 1.3) | `node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` | pass: `proof/train-head-fake.txt`, `suite: 1 files, 34 tests, 34 pass, 0 fail, 95.4s, concurrency 3`, S1 listed `✔`. Ran before the helper was renamed to `train-head-scratch-fixtures.mjs`, a pure rename that changes no behaviour; the renamed file's test also passed inside the own-files gate above |
| train-head test file alone, real git (task 1.3) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/train-head.test.mjs` | pass: `proof/train-head-real.txt`, `suite: 1 files, 34 tests, 34 pass, 0 fail, 105.1s, concurrency 3`, S1 listed `✔`. Same note: ran before the rename, no behaviour change |
| validate (task 1.3) | `openspec validate scratch-owned-pin --type change --strict` | pass: `proof/validate.txt`, `Change 'scratch-owned-pin' is valid` (an INFO line says `skip_specs` is set: no spec deltas) |
| whole suite by rename (history, not a gate row of the plan) | `node scripts/test-suite.mjs --own-files` | pass: `proof/whole-suite-by-rename.txt`. Taken while the rename was uncommitted: no map entry covered the old helper name `plugins/openspec/hooks/train-head-scratch.mjs`, so the run printed `selected the whole suite` and ran 87 files; `suite: 87 files, 5149 tests, 5145 pass, 0 fail, 3360.5s, concurrency 3`, then `all checks passed`. Recorded for honesty: 5149 tests but 5145 pass and 0 fail, the 4 others are not named in the file and are not claimed as passes. It is not the own-files gate row above |

### Acceptance criteria

The tests named are in `plugins/openspec/hooks/train-head.test.mjs`.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `owned-pin-case`: the test builds the owned-pin case and reads its approval and its tasked pin | Test `train-head-gate S1 the owned-pin scratch case reads as approved with its pin tasked and tracked by its branch, and a changed readiness.md is no longer approved` (line 578) builds the case with `addOwnedPinChange(p, 'alpha', ...)` and asserts: `approvalState(dir).ok === true`, `status === 'APPROVED'`, `recordedRelease` not null and equal to `release`; a `tasks.md` line matches `- [ ] N.N ... \`pin.test.mjs\``; `git ls-tree -r --name-only alpha` lists exactly `approval.md` and `pin.test.mjs` (the pin is tracked by the branch); `origin/main` does not hold `pin.test.mjs`. S1 is `✔` in `proof/train-head-fake.txt` (line 37) and in `proof/train-head-real.txt`, and the file passes in `proof/own-files.txt` | pass |
| AC-2 | `approval-follows-plan`: a changed `readiness.md` makes `approvalState(...).ok` false | The same test S1 appends `- A new round.` to the case's `readiness.md` and asserts `approvalState(dir).ok === false` and `recorded !== readiness`. Same proofs as AC-1 | pass |
| AC-3 | `map-and-suite`: the map lists the helper under `files`, and `--own-files` selects `train-head.test.mjs` | `scripts/test-map.json` key `files` holds `plugins/openspec/hooks/train-head-scratch-fixtures.mjs` mapped to `["plugins/openspec/hooks/train-head.test.mjs"]` (read at d80276d9; no `direct` entry). `proof/own-files.txt` line 5: `selected plugins/openspec/hooks/train-head.test.mjs by plugins/openspec/hooks/train-head-scratch-fixtures.mjs, plugins/openspec/hooks/train-head.test.mjs`, and that file `pass 117.0s` | pass |
