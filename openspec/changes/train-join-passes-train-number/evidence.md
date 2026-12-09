<!-- devkit-stage evidence result=passed attempt=1 commit=1a9cc5e5c7e8c89e5437f010977356b9a64a87e1 -->
Commit: 1a9cc5e5c7e8c89e5437f010977356b9a64a87e1

# Evidence

Change: `train-join-passes-train-number`. The test runs of the gates were made earlier on this branch, with the machine's suite slot held by the coordinator; this verification ran no suite and no test file. It read the files under `proof/` (red, green, seam and gate runs, extracted lines) and ran `python3 scripts/check.py`, `openspec validate ... --strict` and `claude plugin validate .` again at HEAD. The code files have not changed since `39dfaf5a` (the departure's commit); the evidence gate ran at `2782e9f9`, and HEAD differs from it only by `proof/gate-3-own-files.txt` and `tasks.md`.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: phase 1 gate; 6 `selected` lines (`git-seam`, `guard`, `release-merge`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`); `suite: 6 files, 610 tests, 610 pass, 0 fail, 89.9s, concurrency 3`, exit 0; in `proof/gate-1-own-files-direct.txt` |
| 2.7 | `node scripts/test-suite.mjs --own-files --direct` | pass: phase 2 gate; 18 `selected` lines, none `FAIL` or `LEFT`; `suite: 18 files, 1413 tests, 1413 pass, 0 fail, 279.7s, concurrency 3`, exit 0; in `proof/gate-2-own-files-direct.txt` |
| 3.3 | `node scripts/test-suite.mjs --own-files` | pass: the evidence gate; 70 `selected` lines, none `FAIL` or `LEFT`; `suite: 70 files, 4623 tests, 4623 pass, 0 fail, 1215.9s, concurrency 3`, exit 0; in `proof/gate-3-own-files.txt` |
| 3.3 | `python3 scripts/check.py` | train: proven by the train record (the train command of `openspec/config.yaml` on `origin/main` has this part; this change does not edit the key; this verification ran it at HEAD: exit 0, `all checks passed`) |
| 3.3 | `openspec validate train-join-passes-train-number --type change --strict` | pass: `Change 'train-join-passes-train-number' is valid`, exit 0, run again at HEAD with `--no-interactive`; also in `proof/validate.txt` |
| 3.1 | `claude plugin validate .` | pass: `Validation passed`, exit 0, run again at HEAD; also in `proof/validate.txt` |

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A real departure leaves the join's Number item ending ` (train <n>)` with the number of its train, though the join ran in a detached-HEAD worktree. | Test T30 (rewritten: the real departure writes the item for its number with the suffix of its train, and devkit-reviews passes) and D1 (a departure numbered 5 writes `(train 5)`, and devkit-reviews on `train/5` accepts it), both in `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`. Red before the code: `proof/red-2.txt` (T30 and D1 fail, `suite: 2 files, 147 tests, 144 pass, 3 fail`); green after: `proof/green-phase-2.txt` (`147 tests, 147 pass, 0 fail`); the file is in the phase 2 gate (`proof/gate-2-own-files-direct.txt`, 1413/1413) and the evidence gate (`proof/gate-3-own-files.txt`, 4623/4623). | pass |
| AC-2 | `--merge <rev> --train <n>` on a detached HEAD writes ` (train <n>)`; with no `--train` on a detached HEAD no suffix; with no `--train` on a `train/<n>` branch the branch's suffix as before; a non-digit `--train` is refused. | Tests R1 (`--train 12` on a detached HEAD ends the item with `(train 12)`), R2 (`--train 12` on branch `train/7` wins over the branch), R3 (a `--train` that is not digits is a usage error that writes nothing) and R4 (`--train` without `--merge` is a usage error) in `plugins/openspec/hooks/release-merge.test.mjs`; the existing T10 to T13 (no suffix on a detached HEAD, even with `DEVKIT_BRANCH` and `GITHUB_HEAD_REF` set; the suffix from `train/7`; no suffix for other branch names) stay green. Red before the code: `proof/red-1.txt` (R1 to R4 fail, `105 tests, 101 pass, 4 fail`); green after: `proof/green-phase-1.txt` (`105 tests, 105 pass, 0 fail`). Seams in `proof/red-seams.txt`: S1 (`given ??` dropped) reddens R1 and R2; S2 (the order of `given` and the branch swapped) reddens R2; S3 (the digits test dropped) reddens R3; S4 (the `--merge` check dropped) reddens R4. Phase 1 gate: `proof/gate-1-own-files-direct.txt` (610/610). | pass |
| AC-3 | `joinHead` called with a train number runs each join with `--train <n>`; with none it runs without the option (a simulated head leaves no suffix). | Tests P1 (`joinHead` with a train number joins with `--train`, the item ends `(train 7)`), P2 (no `train`, and `train: null`, join without `--train`: no suffix) and P3 (the simulated head passes no train number: its item has no suffix) in `plugins/openspec/hooks/train-head.test.mjs`. Red before the code: `proof/red-2.txt` (P1 fails; P2 and P3 pin the unchanged side and stay green); green after: `proof/green-phase-2.txt` (147/147). Seams in `proof/red-seams.txt`: S5 (the `--train` spread dropped from `joinHead`) reddens P1, T30 and D1; S7 (`onHead` given `train: 1`) reddens P3. | pass |
| AC-4 | The number the departure passes and the number `trainOwnAccepts` reads from the record agree: the item the departure wrote is accepted as the train's own commit. | D1 and T30 in `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` run the real departure, then run `devkit-reviews` on `train/<n>` and assert it accepts the item; D1 uses the number 5 with a local `train/4` branch and no record, so a constant or a number read from elsewhere would be refused. Green in `proof/green-phase-2.txt`, `proof/gate-2-own-files-direct.txt` and `proof/gate-3-own-files.txt`. | pass |
| AC-5 | The test of AC-1 is red when the departure stops passing the flag. | Seam S6 (`make` in `departTrain` passes no `n` to `build`) in `proof/red-seams.txt`: T30 and D1 both red (`suite: 2 files, 147 tests, 145 pass, 2 fail`), the file restored after the run. The same two tests are red in `proof/red-2.txt` before the code. | pass |

### Red, green and seams

Phase 1: red `proof/red-1.txt` (4 fail of 105), green `proof/green-phase-1.txt` (105 pass), seams S1 to S4 each red on exactly the tests design.md names for it. Phase 2: red `proof/red-2.txt` (3 fail of 147), green `proof/green-phase-2.txt` (147 pass), seams S5 (3 fail), S6 (2 fail) and S7 (1 fail), each red on the tests design.md names for it. Every seam file was restored after its run.

Outcome: success
