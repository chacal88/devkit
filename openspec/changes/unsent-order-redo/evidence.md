<!-- devkit-stage evidence result=passed attempt=2 commit=654d7373626967dfca72d7170d5d0af382c07ad4 -->
Commit: 654d7373626967dfca72d7170d5d0af382c07ad4

# Evidence

## Verification

No test file or suite was run by this verification: the test results below are read from the runs recorded under `proof/`. The two suite gates ran at 3f9761c1 (origin/main f87627a4 merged); from there to the commit above only `approval.md`, `merge-check.json`, `tasks.md`, `proof/direct.txt` and `proof/own-files.txt` of this change differ. Run here, at the commit above: `python3 scripts/check.py`, `openspec validate unsent-order-redo --type change --strict`, read-only git commands and the real CLI runs of `proof/real-run.txt`.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 phase gate | `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: recorded run at 3f9761c1; the `selected` lines and `exit 0` are in `proof/direct.txt`; `suite: 24 files, 1811 tests, 1811 pass, 0 fail, 449.3s, concurrency 3` |
| 2.4 evidence gate | `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --concurrency=3` | pass: recorded run at 3f9761c1; the `selected` lines and `exit 0` are in `proof/own-files.txt`; `suite: 82 files, 5583 tests, 5583 pass, 0 fail, 1458.2s, concurrency 3` |
| 1.8 and 2.4 | `python3 scripts/check.py` | train: proven by the train record |
| 2.4 | `openspec validate unsent-order-redo --type change --strict` | pass: run here at the commit above, exit 0, `Change 'unsent-order-redo' is valid` |

`python3 scripts/check.py` is a part of `devkit.delivery.train`, hence its `train:` row. It was also run during this verification, after `proof/real-run.txt` was written, and exited 0 with `all checks passed`.

### Criteria

Test names are shortened to their id in H-5 of `tasks.md`: R is `sessions T-44 order redo`, U is `sessions T-45 unreadable line`. All are in `roadmap-loop-sessions.test.mjs`, which is `selected` in both gate runs; those files keep counts, not the names of passing tests. `proof/green.txt` records the 23 tests of R and U passing (counts only). The gates ran on the suite's default fake git, not on real git. "Real run" is `proof/real-run.txt`: the CLI on scratch projects with real git and no injected failure.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | a `conduct` 30 minutes or more after an order no session claimed gives the same order again and records its time; a `conduct` under 30 minutes gives none | 30 minutes or more: real run, an order 31 minutes old gave `[["order","a"]]`, `orders.a.at` moved to the time of the call, `claimedAt` stayed null and a second call gave none; tests R "conduct gives the same order again ..." and "orderReady gives the unclaimed order to the current session again at 30 minutes and after". Under 30 minutes: real run, an order 29 minutes old gave no action on two calls and the record did not change; tests R "conduct gives no order again under 30 minutes ..." and "orderReady gives no order again under 30 minutes". Red before the product change (`proof/red.txt`), green after (`proof/green.txt`). The age is set in the run file, not waited for | pass |
| AC-2 | `conduct` gives an open line whose next step this checkout cannot read no order and no wake-up, prints why, and orders the next ready line | No order, why printed, next line ordered: real run with one place, `x` unreadable with an unclaimed order 0 and 40 minutes old: only `a` was ordered, the line `x stopped: the change cannot be read (...)` named the cause, and `x`'s order record did not change; tests U "conduct gives an open line it cannot read no order, says why and orders the next" and "an unreadable line that holds an unclaimed order takes no place, at 0 and 40 minutes". No wake-up: real run, a claimed order with a wake due gave no action and no `wakes.x`, while the same setup with a readable `x` gave `[["wake","x"]]`; test U "conduct gives an open line it cannot read no wake-up and leaves its wakes entry". The place count, review round 1's finding F1: red, green and mutation runs in `proof/f1.txt` | pass |
| AC-3 | `item-turn` of such a line answers that it waits and why, and writes no claim | Real run: `item-turn` of the unreadable `x` answered `wait: unreadable` with the same line, exit 0, and the run file was byte-identical; the same setup with a readable `x` gave the claim. Test U "item-turn of an open line it cannot read waits, says why and writes nothing": red before (`proof/red.txt`), green after (`proof/green.txt`) | pass |

### Observations and what was not proven

- The printed line, reused from the tick and the board as the plan decides (H-2), ends with "The changes after it wait.", while `conduct` in the same call orders the next ready line. AC-2 is met; the wording is for the human to weigh.
- The real runs call the two verbs directly. No `/devkit roadmap` was typed and no live item session existed; the wake-up and order actions were printed, not sent.
- The real run makes a line unreadable with one cause, a flow version that cannot be parsed. The other failure kind the code handles rests on tests U4 and U8, which inject both.
- `proof/red.txt` was taken before review round 1: its counts include 6 tests of a case since taken out, and U2 has been renamed since.
- The whole suite on real git was not run for this change; the train runs it.
