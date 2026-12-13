<!-- devkit-stage evidence result=passed attempt=1 commit=33206a7edadab24eadb3de45f4619df50f305dc4 -->
Commit: 33206a7edadab24eadb3de45f4619df50f305dc4

# Evidence

## Verification

No test file, suite or gate was run by this verification (no suite slot was held): every test result below is read from a recorded run under `proof/`. Run here, at the commit above: `python3 scripts/check.py`, `openspec validate unsent-order-redo --type change --strict` and read-only git commands.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 phase gate | `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: recorded run, `selected` lines and exit 0 in `proof/direct.txt`; `suite: 36 files, 2997 tests, 2997 pass, 0 fail, 573.7s, concurrency 3`. It ran at 0a89c411, before both merges of origin/main (59b3c411, 8c080534) and before tasks 1.9 and 1.10, and was not run again; its 36 files are all among the 88 files of gate 2.4 |
| 2.4 evidence gate | `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --concurrency=3` | pass: recorded run at e4a1dca3 (origin/main 9a7d7a6d merged), `selected` lines and exit 0 in `proof/own-files.txt`; `suite: 88 files, 5910 tests, 5910 pass, 0 fail, 1624.7s, concurrency 3`. From e4a1dca3 to the commit above only `merge-check.json`, `proof/own-files.txt` and `tasks.md` of this change differ |
| 1.8 and 2.4 | `python3 scripts/check.py` | train: proven by the train record |
| 2.4 | `openspec validate unsent-order-redo --type change --strict` | pass: run here at the commit above, exit 0, `Change 'unsent-order-redo' is valid` |

`python3 scripts/check.py` is a part of `devkit.delivery.train`, hence its `train:` row. It was also run during this verification, before this file was written, and exited 0 with `all checks passed`.

### Criteria

Test names are shortened to their id in H-5 of `tasks.md` and their prefix: `sessions T-44 order redo` (R), `sessions T-45 unreadable line` (U), `dispute-delegation AC-4` (D). The files that hold them (`roadmap-loop-sessions`, `roadmap-loop-conductor`, `standing-answers` and `change-loop-declared-rounds`) are all `selected` in `proof/own-files.txt`. That file keeps counts, not the names of passing tests. The gate ran on the suite's default fake git, not on real git.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | a `conduct` 30 minutes or more after an order no session claimed gives the same order again and records its time; a `conduct` under 30 minutes gives none | 30 minutes or more: R "conduct gives the same order again 30 minutes or more after it, records its time, and a next call gives none" and "orderReady gives the unclaimed order to the current session again at 30 minutes and after". Under 30 minutes: R "conduct gives no order again under 30 minutes and leaves orders.a as it was" and "orderReady gives no order again under 30 minutes". The tests of the new behaviour are red before the product change (`proof/red.txt`); the 27 tests of that selection are green after it (`proof/green.txt`, counts only); the file is in gate 2.4. The elapsed time is set by the recorded order time, not waited for | pass |
| AC-2 | `conduct` gives an open line whose next step this checkout cannot read no order and no wake-up, prints why, and orders the next ready line | No order, why printed, next line ordered: U "conduct gives an open line it cannot read no order, says why and orders the next" and "orderReady leaves an id its read gives an error for, takes no place for it and orders the next". No wake-up: U "conduct gives an open line it cannot read no wake-up and leaves its wakes entry" and "wakeDue gives no wake to an id its read gives an error for, and reads only an id whose wake is due". Red before (`proof/red.txt`), green after (`proof/green.txt`), file in gate 2.4. The read failure is injected | pass |
| AC-3 | `item-turn` of such a line answers that it waits and why, and writes no claim | U "item-turn of an open line it cannot read waits, says why and writes nothing": red before (`proof/red.txt`), green after (`proof/green.txt`), file in gate 2.4. The read failure is injected | pass |
| AC-4 | with a `review-round` delegation, a drive that ends `stop-review-deadlock` holds the item `delegated`, its `request` keeps that hold and writes no request file, and `record-delegated` prints the delegated words; with no delegation the owner's line is as before | With a delegation: D "helperEnd: a review dispute with a review-round delegation is the delegated hold of gate dispute and no owner line", "request: ... keeps the delegated hold, writes no request file and no owner line", "record-delegated: the delegated dispute prints the delegated words, writes no answer file, and tick-recorded clears the hold", "a delegated dispute request writes no file and declare review-round passes right after" (the last three red before task 1.10 in `proof/fix-red.txt`, green in `proof/fix-green.txt`). Stale rejection after a fix: D "joined: ...", green and red under one mutation of each half (`proof/joined.txt`). Without one: D "helperEnd: a review dispute with no review-round delegation is the owner's line of gate dispute, as before" and the second root of the `request` test. Gate-name mapping and skill text: D "delegationOf ..." and "the skills: ...". All files in gate 2.4. Real runs (below): delegated, `proof/real-delegated.txt`, shows `request: null`, no `requests/` folder, `record-delegated`, `declare feat review-round` with the printed words, one `review-round` step (round 3) in `declared.json` and no hold left; not delegated, `proof/real-not-delegated.txt`, shows the owner hold and line of gate `dispute` naming `1-dispute` and no `declared.json` | pass |

### Runs and what was not proven

- The real runs of AC-4 are `claude -p` later turns of a run's session (step 5 of `/devkit roadmap`) on scratch projects, at the resolution review's deadlock. No `/devkit roadmap` was typed, and no live item session existed: in the delegated run the wake-up send failed and the session ran `lost`.
- The delegated real run is on 01155d27, before the second merge of origin/main and task 1.9. Its stale-rejection case rests on the tests, not on a real run.
- The not-delegated real run is on the code before task 1.10.
- The first delegated real run failed: the dispute request had written a request file, so `declare review-round` was refused with `declare-not-at-deadlock` (`proof/real-delegated-first.txt`). That led to task 1.10.
- AC-1, AC-2 and AC-3 have no real run of a roadmap run; they rest on the tests.
- The whole suite on real git was not run for this change.
