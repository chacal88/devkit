<!-- devkit-stage evidence result=passed attempt=1 commit=82c84ee1866a688285aec143a2a282af4fe6c481 -->
Commit: 82c84ee1866a688285aec143a2a282af4fe6c481

# Evidence

Change: `hold-since-keeps-first-at`. Surfaces touched: the hooks of devkit-openspec and `docs/openspec-flow.md`; no UI, API or deploy surface.

## Verification

This verification ran no test file and no suite: the test runs below are the conducting session's, read from the files saved under `proof/`. `git diff --stat 6d6ce062 HEAD` names only files of this change folder, so the product state of the own-files run is the one at the commit above. This verification ran `python3 scripts/check.py` and `openspec validate` itself.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.2 red run at the plan base | `node scripts/test-suite.mjs plugins/openspec/hooks/change-state-since.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^hold-since "` | pass: red on the base as the plan expects; with `TMPDIR=/var/tmp/hs` and `--concurrency=3`, plan base with tests only: 3 files, 16 tests, 7 pass, 9 fail, exit 1; the nine failing names are S-2, S-4, C-1, C-2, C-4, C-6, C-9, I-1 and I-2 (`proof/red.txt`) |
| 1.5 green run | `node scripts/test-suite.mjs plugins/openspec/hooks/change-state-since.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^hold-since "` | pass: with `TMPDIR=/var/tmp/hs` and `--concurrency=3`: before the base merge 16 tests, 16 pass, 0 fail, exit 0 (`proof/green.txt`); on the merged tree 16 tests, 16 pass, 0 fail, exit 0 (`proof/green-merged.txt`) |
| 1.6 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: with `TMPDIR=/var/tmp/hs` and `--concurrency=3`, at 6d6ce062 with main 0c1f10fd merged: `suite: 88 files, 5839 tests, 5839 pass, 0 fail, 1463.0s, concurrency 3`, `exit 0`; its 88 `selected` lines are in `proof/own-files.txt` |
| 1.7 content check | `python3 scripts/check.py` | train: proven by the train record |
| 1.8 mutation of the `helperNext` line | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^hold-since AC-2 helper-next: a start printed between"` | pass: red without the line as the plan expects; with `TMPDIR=/var/tmp/hs` and `--concurrency=3`: 1 tests, 0 pass, 1 fail, exit 1 (`proof/start-mutation.txt`) |
| 2.4 change validation | `openspec validate hold-since-keeps-first-at --type change --strict` | pass: run in this verification, exit 0, "Change 'hold-since-keeps-first-at' is valid" |

Notes on the rows:

- 1.7: `python3 scripts/check.py` is a part of `devkit.delivery.train` on the default branch, so its row is the train's. It also ran in this verification at the commit above and exited 0 ("all checks passed").
- 1.8, as it happened: the scratch edit (the inserted `helperNext` line removed) was undone with `git checkout -q -- plugins/openspec/hooks/roadmap-loop.mjs` instead of editing the line back, a destructive Git command the change forbids. The session records that the file had no uncommitted edit before the scratch edit and that its diff against HEAD was empty afterwards. At this verification `git status --porcelain` was empty before this file was written.
- Base merge: `origin/main` (0c1f10fd, with tick-skips-unreadable-line) merged without a textual conflict (d607dc0a). It joins that change's read before claim with this change's claim lines in `tickCmd`, so two tests named `tick-join hold-since: ...` were added to `roadmap-loop-conductor.test.mjs`, one per side. Their names do not match `^hold-since `, so the 1.5 runs do not include them; the 1.6 run selects their whole file and has 0 failures.
- Counts: the plan counts sixteen new tests; the branch adds eighteen against `origin/main` (`change-state-since` 4, `roadmap-loop-conductor` 11, `roadmap-loop-sessions` 3; task 1.1 counted 9 for the conductor file before the merge). The diff of the three test files removes no line.
- Merge check of the loop: `merge-check.json` reads `green` for d607dc0a.

Changed paths (tasks 2.1 to 2.3), re-read here: `git diff --name-only origin/main` names `docs/openspec-flow.md`, `change-loop.mjs`, `roadmap-loop.mjs`, `run-file.mjs`, the three test files and files of this change folder; `scripts/test-map.json` is unchanged; no message line is added (count 0); `proof/` holds no home path.

### Acceptance criteria

The tests named below are in the three test files, which the 1.6 run selected and passed (0 failures).

| Criterion | What it says | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | After two ticks record one hold at two different times, `state --change` gives the first record's time, for a claim taken by `tick` and by `item-turn` | Claim by `tick`: "hold-since AC-1 tick: a load hold recorded again across ticks keeps its first time in state --change" runs two rounds of `tick` and `helper-next` and reads the first time each round; "AC-1 helper-next: the same pair of load records with no start in between" reads it too; "AC-1 AC-4 helperEnd" keeps it for `place`, `load` and `after`. Claim by `item-turn`: "hold-since AC-1 item-turn: a ready load hold's claim carries its time" reads the first time through `state --change`; "D-1 item-turn" keeps the mark of this session's own live claim. Red at the base (`proof/red.txt`), green after (`proof/green-merged.txt`, `proof/own-files.txt`) | pass |
| AC-2 | When the second record is of another kind or dependency, or follows work handed to the session, `since` is the second record's time | Another kind and another dependency: "hold-since AC-2 helperEnd: a hold of another kind, or an after hold of another dependency" asserts each, no `since` and `at` of the record; "AC-3 changeState" shows such a hold reads its `at`. Work handed, a stage or a grill: "AC-2 helperEnd: work handed to the session drops the mark" asserts each. Work handed, the change's `start`: "AC-2 helper-next: a start printed between two records of the same load hold" reads the second time through `state --change`, and fails without the inserted line (`proof/start-mutation.txt`) | pass |
| AC-3 | A `place`, `load` or `after` hold with no `since` gives `since` equal to its `at` | "hold-since AC-3 changeState: a place, load or after hold with no since gives since equal to its at" asserts each of `place`, `load` and `after`; the second AC-3 test covers an unreadable `since` for each; "D-2 readRun" shows a hold without the key is read without it | pass |
| AC-4 | A hold recorded again still has `at` equal to the last record's time, and `wakeDue` gives the key it gave before | `at`: "hold-since AC-1 AC-4 helperEnd" asserts `at` equal to the record's time for `place`, `load` and `after`; "AC-1 tick" asserts it later than the first. Wake key: "hold-since AC-4 wakeDue: a hold recorded again gives the key of its last record" asserts the same key with and without `since`; `wakeDue` is not edited in the diff | pass |

Outcome: verified. Every criterion has a test that ran; no defect found.
