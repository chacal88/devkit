<!-- devkit-stage evidence result=passed attempt=1 commit=3be5656d6780a7686b1cfc9835c5ab55843ddac4 -->
Commit: 3be5656d6780a7686b1cfc9835c5ab55843ddac4

# Evidence

Change: `train-join-number-item` (`devkit-lite`). The two selective gates were run by the implementer; their output is kept under `proof/`. The short gates (`check.py`, `openspec validate`, `gen-catalog.py --check`) were run by the verifier at the commit above. The suite was not run again by the verifier: the Mac slot is held elsewhere, so the gate rows below cite the existing proof files.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.8 | `node scripts/test-suite.mjs --own-files --direct` | pass: 22 selected files; `suite: 22 files, 1753 tests, 1753 pass, 0 fail, 173.1s, concurrency 10`; `selected` lines in `proof/phase-1-gate-direct.txt` (run before the merge of the base) |
| 2.7 | `node scripts/test-suite.mjs --own-files` | pass: after the merge of `origin/main` bc03c9b4, 71 selected files; `suite: 71 files, 4777 tests, 4777 pass, 0 fail, 508.2s, concurrency 10`; `selected` lines in `proof/evidence-gate-own-files.txt` |
| 2.7 | `node scripts/test-suite.mjs --own-files` (first run, note) | not a gate row: the first run of this part ended `suite: 71 files, 4777 tests, 4776 pass, 1 fail, 449.1s, concurrency 10`; the one failure is `board-read-fits-pane-limit U7` in `merge-setup.test.mjs`, a 625 ms timeout test this change does not touch; it passed alone (51/51) and in the second run above; lines in `proof/evidence-gate-first-run-flake.txt` |
| 1.8, 2.7 | `python3 scripts/check.py` | pass: printed `all checks passed`, exit 0 |
| 2.7 | `openspec validate train-join-number-item --type change --strict` | pass: printed `Change 'train-join-number-item' is valid`, exit 0 |
| extra | `python3 scripts/gen-catalog.py --check` | pass: printed nothing, exit 0 |
| extra | home-path grep over the change folder (`grep -rn "/Users/\|/home/" openspec/changes/train-join-number-item`) | pass: the only hit is `tasks.md` line 285, the grep command written in task 2.5 itself; no proof file and no other file holds a home path |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | The join writes `- Number: <NNNN>, given by the delivery train at the join of change <id>`, with ` (train <n>)` on `train/<n>` | Tests in `release-merge.test.mjs`: T1 (one-line item becomes the join line), T2 (three-line item with a `  - ` sub-line replaced whole, next item and body byte-equal), T3 (suffix is the train number, none when null), T10 (the three-line item of ADR 0051's shape becomes the join line on a detached HEAD), T11 (on `train/7` the item ends `(train 7)`), T12 (`train-7`, `feature/train/7`, `train/x` write no suffix), T13 (detached HEAD writes no suffix though `DEVKIT_BRANCH` and `GITHUB_HEAD_REF` name `train/9`), T8 (`joinNumberItemOf` reads the line with and without the suffix). Real run in `proof/real-run.txt` (scratch repo, the worktree's own `release-merge.mjs --merge <head> --json`): R1 detached exit 0, `docs/adr/0002-feat.md:5:- Number: 0002, given by the delivery train at the join of change feat`; R1 on `train/7` exit 0, same line ending `(train 7)`. The `deliver-check` side accepts the item: T30 (the real departure writes the item without a suffix and `devkit-reviews` passes), T31, T32 (item ending `(train 1)` on train 1 passes), T33 (item beside a rewritten citation passes), T34 to T37 (wrong number, unboarded change, wrong train, item over an unnumbered form are refused) and T38 in `delivery-train-after-citations.test.mjs`. The last two gate runs passed these tests | pass |
| AC-2 | A header with another `Number:` form, or none, is left as it is | T4 (drafted form, ADR 0037's two-line form and `none` followed by a letter stay), T5 (no item, or `- Number: none` only under a heading, stays), T6 (only the first item of the header block), T7 (empty text, no final newline, CRLF), T14 (the drafted form joins with its item unchanged), T15 (a record with no item joins to the text written before this change), T16 (a record the join does not number keeps its `Number: none` item byte for byte) | pass |
| AC-3 | The give-back returns the item to its original text, so a later merge sees no conflict on it | T9 (`withNumberItemOf` gives the original item back byte for byte, null when the original has none), T18 (a head holding a join's output joins into a train that took its number, renumbered with the item for the new number), T19 (a side whose record the step numbered joins with the item for the new number), T20 and T21 (no commit holds the unnumbered record, or its commit has no `Number: none` item: the join is refused and the tree stays). Real run R2: the head of `joined` joined into a fresh train whose tip holds `docs/adr/0002-other.md`: exit 0, `docs/adr/0003-feat.md:5:- Number: 0003, given by the delivery train at the join of change feat`, `docs/adr/0002-other.md names feat: false`, and `the side's own commit 6cadd28 docs/adr/feat.md item equals the original: true` | pass |
| AC-4 | A test in `release-merge.test.mjs` pins each of AC-1 to AC-3 | AC-1 by T1 to T3, T8, T10 to T13; AC-2 by T4 to T7, T14 to T16; AC-3 by T9, T18 to T21; all in `release-merge.test.mjs`, all green in the two gate rows. The test titles were read at this commit | pass |
| scope | No behaviour changes elsewhere | T17 (`--assign` leaves the `Number: none` item in the numbered record) pins that the step is unchanged; the existing tests named in `tasks.md` passed unedited in both gates (22 and 71 selected files, 0 failures in the recorded runs) | pass |

The `proof/real-run.txt` lines were read and match the claims above: `grep -c "given by the delivery train at the join of change feat"` on it prints 3, and it holds no home path.
