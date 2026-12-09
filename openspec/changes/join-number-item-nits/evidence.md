<!-- devkit-stage evidence result=passed attempt=1 commit=dd92f59fce16541a26bf62e8e697165c687c1124 -->
Commit: dd92f59fce16541a26bf62e8e697165c687c1124

# Evidence

Change: `join-number-item-nits` (`devkit-lite`). The three selective gates and the scratch-edit red runs were run by the implementer; their extracted lines are under `proof/`. The verifier did not run any suite or test file: the gate rows cite the proof files, whose counts it read again at this commit. The short gates (`check.py`, `openspec validate`, `claude plugin validate .`) were run by the verifier at the commit above.

The evidence gate (3.3) and gate 2.5 ran at `6162e45b` (the merge of `origin/main` into the branch); gate 1.3 ran at `e9101ec6`, before that merge. HEAD differs from `6162e45b` only by `openspec/changes/join-number-item-nits/` files (the proofs and `tasks.md`; `git diff --name-only 6162e45b HEAD` lists nothing else). The code files (`deliver-check.mjs`, `release-merge.test.mjs`, `delivery-train-after-citations.test.mjs`) are unchanged since the commit of the D-2 edit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.3 | `node scripts/test-suite.mjs --own-files --direct` | pass: 18 selected files; `suite: 18 files, 1414 tests, 1414 pass, 0 fail, 302.5s, concurrency 3`; `selected` lines in `proof/gate-1-own-files-direct.txt` (run at `e9101ec6`) |
| 2.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: 23 selected files; `suite: 23 files, 1955 tests, 1955 pass, 0 fail, 253.4s, concurrency 3`; `selected` lines in `proof/gate-2-own-files-direct.txt` (run at `6162e45b`) |
| 3.3 | `node scripts/test-suite.mjs --own-files` | pass: 66 selected files; `suite: 66 files, 4645 tests, 4645 pass, 0 fail, 1259.1s, concurrency 3`; `selected` lines in `proof/gate-3-own-files.txt` (run at `6162e45b`, the evidence gate after the merge of the base) |
| 3.3 | `python3 scripts/check.py` | pass: printed `all checks passed`, exit 0 (in `proof/gate-3-own-files.txt`; run again by the verifier at HEAD, same output, exit 0) |
| 3.3 | `openspec validate join-number-item-nits --type change --strict` | pass: printed `Change 'join-number-item-nits' is valid`, exit 0 (in `proof/validate.txt`; run again by the verifier at HEAD with `--no-interactive`, exit 0) |
| 3.1 | `claude plugin validate .` | pass: printed `Validation passed`, exit 0 (in `proof/validate.txt`; run again by the verifier at HEAD, exit 0) |
| extra | home-folder grep over the proof folder (`grep -rlF "$HOME" openspec/changes/join-number-item-nits/proof/`) | pass: printed nothing |

No `train head` row: the branch adds no decision record (`tasks.md`, Workflow follow-up).

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | A named test shows that a record whose join item names another change is left as it is by the give-back, red when the `written.id !== id` check is dropped | Test `join-number-item-nits N1 join: a record whose join item names another change than the joined one is left as it is by the give-back` in `release-merge.test.mjs`. `proof/green-1.txt`: the file on arrival is `suite: 1 files, 106 tests, 106 pass, 0 fail`, exit 0. `proof/red-seams.txt` S1 (` \|\| written.id !== id` dropped from `itemBack` in `release-merge.mjs`, restored after): `suite: 1 files, 106 tests, 105 pass, 1 fail`, the one failure is N1 by name, exit 1. `release-merge.test.mjs` is among the selected files of gates 1.3 and 3.3 and green there | pass |
| AC-2 | A named test shows that an item naming a train is refused by `itemGivenBack` when the record's file name has no digits, red when the explicit null check is replaced by `Number(null)` | Test `join-number-item-nits N2: over a train record whose file name has no digits, an item ending (train 0) is refused and an item with no train is accepted` in `delivery-train-after-citations.test.mjs`. `proof/red-2.txt`: on the plan base's `Number(null)` line it fails (`98 tests, 97 pass, 1 fail`, N2 only). `proof/red-seams.txt` S2 (line restored to the `Number(null)` form): the same single failure, N2. S3 (`item.train !== null && ` dropped from the D-2 line): 4 fail, T31, T33, T38 and N2, so the null guard is pinned from both sides. With the D-2 edit the file is green inside gates 1.3 and 3.3 (`delivery-train-after-citations.test.mjs` selected) | pass |
| AC-3 | Every other behaviour of the join and of the own-commit rule is as before: the tests of `train-join-number-item` and `train-join-passes-train-number` still pass | Scope: `git diff --name-only origin/main HEAD` lists, outside `openspec/changes/join-number-item-nits/`, only `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/release-merge.test.mjs` and `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`; `release-merge.mjs`, `train-head.mjs` and `scripts/test-map.json` are not touched. Tests: T18 to T21 (`release-merge.test.mjs`) and T30 to T38 (`delivery-train-after-citations.test.mjs`) are unedited and all in files that passed with 0 failures in gates 1.3 (1414/1414), 2.5 (1955/1955) and 3.3 (4645/4645); T31, T33, T38 fail only under the S3 scratch edit, which was restored | pass |

The `proof/` lines were read and match the claims above. The test titles in the AC rows were read in the proof files, not by running any test here.
