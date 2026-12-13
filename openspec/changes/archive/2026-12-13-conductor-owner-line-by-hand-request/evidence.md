<!-- devkit-stage evidence result=passed attempt=2 commit=51e0152743513ab6439c59e5ca10d95ccb1aa496 -->
Commit: 51e0152743513ab6439c59e5ca10d95ccb1aa496

# Evidence

Change: `conductor-owner-line-by-hand-request`. Base: `origin/main` `154ba186` (not fetched in this verification). Machine: avel. Date: 2026-12-13.

## Verification

This verification ran no test suite or test file: the test results below are read from the saved output of the runs under `proof/`. It ran `openspec validate --strict`, git diffs against `origin/main`, and a grep of the change folder for home paths. The direct gate ran at head `7efd598d` and the own-files gate at `f1f6633c`; `git diff --name-only 7efd598d HEAD` names nothing outside this change's folder, so no code changed since `f1f6633c` and the gate runs below are unchanged.

The real tick (AC-5) ran twice, on two fresh scratch items: run 1 on `obh-item` and run 2 on `obh-item2`. In both runs the first `request` exited 3 and the second call passed. The revised and re-approved task 2.2 accepts a refusal that is written again in the same drive, with both calls recorded.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 direct gate (phase 1) | `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: exit 0 at head 7efd598d, load 0.81; the nine `selected` lines are in `proof/direct.txt`; `suite: 9 files, 886 tests, 886 pass, 0 fail, 278.2s, concurrency 3` |
| 2.8 own-files gate (evidence gate) | `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0 at head f1f6633c over origin/main 154ba186, load 0.98; the nine `selected` lines are in `proof/own-files.txt`; `suite: 9 files, 886 tests, 886 pass, 0 fail, 258.0s, concurrency 3` |
| check.py | `python3 scripts/check.py` | train: proven by the train record |
| strict validation | `openspec validate conductor-owner-line-by-hand-request --type change --strict` | pass: exit 0 at 51e01527, `Change 'conductor-owner-line-by-hand-request' is valid` |
| 1.4 mutation (`'draft'` removed from `REQUEST_GATE_IDS`) | `env TMPDIR=/var/tmp/obh node scripts/test-suite.mjs plugins/openspec/hooks/request-file.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^owner-line-by-hand AC-" --concurrency=3` | pass: red under the mutation as the plan expects: exit 1, `suite: 3 files, 7 tests, 3 pass, 4 fail, 0.6s, concurrency 3`; failing T-1, T-4 (`draft is not a request gate`), T-6 and T-7; the sha256 of the diff of `request-file.mjs` after the restore equals the saved one (`489d8fd3...6aab`, the same again at 51e01527); `proof/mutation.txt` |

The green run of the same seven tests without the mutation (task 1.3) is in `proof/green.txt`: exit 0, `suite: 3 files, 7 tests, 7 pass, 0 fail, 0.6s, concurrency 3`.

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `request --gate by-hand` exits 0, writes `requests/<n>-by-hand.md` and names it on the owner line | T-5 runs the command on the line `helper-next` left (exit 0, `requests/1-by-hand.md`, owner line `1-by-hand`, hold `owner`, claim gone), passing in `proof/green.txt`. In real run 1 the second `request` call, after a first one that exited 3, printed `"request":"1-by-hand","delegated":false` with exit 0 (`proof/request-call.txt`; run 2 did the same, `proof/tick-2-request-call.txt`), the file is `proof/1-by-hand.md` and the owner line is in `proof/run-file-after-tick.json` | pass |
| AC-2 | Every gate an owner wait records (`train` aside), and `grill`, is written and read back; a new owner wait whose gate a request refuses fails a test | Variant "each gate written and read back": T-1 writes, parses and lists each of the fifteen request gates; T-4 reads back each gate of the set it derives from `GATE_OF_WHY` plus `grill`; both pass in `proof/green.txt`. Variant "a refused owner-wait gate fails a test": T-4 failed with `draft is not a request gate` under the mutation (`proof/mutation.txt`) | pass |
| AC-3 | `GATE_IDS` holds the same ids, and a request for one of the five gates is a line for the owner, never a delegated hold | Variant "same ids": T-2 pins the ten ids in order, passing in `proof/green.txt`; `standing-answers.mjs` is not in `git diff --name-only origin/main`. Variants `dispute`, `stage`, `by-hand`, `pause`, `draft`: T-6 runs `request` for each, with each listed under `## Delegations`, and asserts `delegated: false`, the owner line and the `owner` hold; passing in `proof/green.txt` | pass |
| AC-4 | A gate in neither list is refused `unknown-gate`, naming the gates a request accepts, and writes nothing | Variants `train` and `coffee`, on write and on read: T-3 (code `unknown-gate`, exit 3, the joined list of request gates, no `requests/` folder, `parseRequest` not ok). The command with `train`: T-7 (exit 3, the fifteen ids literally, no `requests/` folder, no owner line, claim kept). Both pass in `proof/green.txt` | pass |
| AC-5 (case 1, run 1, `obh-item`) | A real tick that ends `waiting-by-hand` leaves the request file and an owner line that names it | The tick's drive ended `waiting-for-owner` / `waiting-by-hand` (`proof/tick-result.txt`). First `request --gate by-hand` call: exit 3, ``missing-heading: the draft lacks its title line, `# Request: <one line>` `` (the draft had no title line). The tick added the line in the same drive; second call: exit 0, `"request":"1-by-hand","delegated":false`. Both calls are in `proof/request-call.txt`. The file is `proof/1-by-hand.md`; the run file has `ownerWaits["obh-item"]` gate `by-hand`, request `1-by-hand`, hold `owner` (`proof/run-file-after-tick.json`); no `create_scheduled_task` call (`proof/no-task.txt`) | pass (of the second call; the first call exited 3) |
| AC-5 (case 2, run 1, `obh-item`) | `owner-waits` lists it | The conducting session's `owner-waits` gave one line: `obh-item`, gate `by-hand`, request `1-by-hand`, `new: true` (`proof/owner-waits.json`) | pass |
| AC-5 (case 3, run 1, `obh-item`) | `answer` for it writes the answer file | `answer --change obh-item --request 1 --by owner` exited 0 and wrote `requests/1-by-hand.answer.md`, first line `<!-- devkit-answer by=owner line=none at=... -->`, then `## Answer` (`proof/answer.txt`) | pass |
| AC-5 (case 1, run 2, `obh-item2`) | A real tick that ends `waiting-by-hand` leaves the request file and an owner line that names it | The tick's drive ended `waiting-for-owner` / `waiting-by-hand`. First `request --gate by-hand` call: exit 3, ``missing-heading: the draft lacks its title line, `# Request: <one line>` `` (the draft had no title line). The tick added the line in the same drive; second call: exit 0, `"request": "1-by-hand"`, `"delegated": false`. The end state and both calls are in `proof/tick-2-request-call.txt`. The file is `proof/tick-2-1-by-hand.md`; the run file has `ownerWaits["obh-item2"]` gate `by-hand`, request `1-by-hand`, hold `owner` (`proof/tick-2-run-file.json`); no `create_scheduled_task` call (`proof/no-task.txt`, the tick 2 line) | pass (of the second call; the first call exited 3) |
| AC-5 (case 2, run 2, `obh-item2`) | `owner-waits` lists it | `owner-waits` gave one line: `obh-item2`, gate `by-hand`, request `1-by-hand`, `new: true` (`proof/tick-2-owner-waits.json`) | pass |
| AC-5 (case 3, run 2, `obh-item2`) | `answer` for it writes the answer file | `answer --change obh-item2 --request 1 --by owner` exited 0 and wrote `requests/1-by-hand.answer.md`, first line `<!-- devkit-answer by=owner line=none at=... -->`, then `## Answer` (`proof/tick-2-answer.txt`) | pass |

### Real-run deviations from the plan (`proof/setup.md`)

Both apply to both runs.

- The scratch's plugin folders are copies of this worktree's, not symlinks, because the install refuses a marketplace path that traverses a link (`diff -r` of the `openspec` copy printed nothing).
- `run.task` and an empty `items` were set by hand in the scratch run file, because a typed run records no task today and `tick` serves only a run that records one.

### Notes on the runs

- `proof/setup.md` and `proof/run.md` describe run 1. Run 2 has no setup or run note of its own: its record is the `proof/tick-2-*` files and its line in `proof/no-task.txt`.
- Run 2's final text says the mobile notification was not sent (Remote Control inactive) although the line is marked as pushed (`proof/tick-2-request-call.txt`). No acceptance criterion of this change covers the notification.
