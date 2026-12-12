<!-- devkit-stage evidence result=passed attempt=1 commit=b4439225bab594ae720a7727849ac5506a709b07 -->
Commit: b4439225bab594ae720a7727849ac5506a709b07
# Evidence

No test suite was run while this file was written: the test, `check.py` and validate results are read from the files under `proof/`. The paths and the proof folder (tasks 2.1 and 2.2) were checked with git, `grep` and `ls` at b4439225.

The evidence gate ran at 3ece31d3, after the merge of `origin/main` 719ab3d5. From 3ece31d3 to b4439225 git shows changes only in `proof/own-files.txt`, `proof/validate.txt` and `tasks.md` of this change. The other files under `proof/` record no commit.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| Task 1.2, red run before H-1 | `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions T-43 wake bound:" --concurrency=3` | pass: red on the base as the plan expects. 10 tests, 6 pass, 4 fail, 0.8s, exit 1, load 0.86. Failing: W2 (same key again at 30 minutes), W3 (time that does not parse), W6 (`WAKE_REDO_MS`), C2 (conduct prints the wake again). Passing: W1, W4, W5, C1, C3, C4. `proof/red.txt` |
| Task 1.4, green run after H-1 | `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions T-43 wake bound:" --concurrency=3` | pass: `suite: 1 files, 10 tests, 10 pass, 0 fail, 0.9s, concurrency 3`, exit 0, load 1.06. `proof/green.txt` |
| Task 1.5, touched test file, before the merge of 719ab3d5 | `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3` | pass: `suite: 1 files, 144 tests, 144 pass, 0 fail, 75.2s, concurrency 3`, exit 0. `proof/sessions-file.txt` |
| Task 1.5, `check.py`, before the merge of 719ab3d5 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0. `proof/sessions-file.txt` |
| Task 1.5, touched test file, after the merge of 719ab3d5 | `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3` | pass: `suite: 1 files, 144 tests, 144 pass, 0 fail, 83.7s, concurrency 3`, exit 0. `proof/sessions-file.txt` |
| Task 1.5, `check.py`, after the merge of 719ab3d5 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0. `proof/sessions-file.txt` |
| Task 2.3, evidence gate | `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 77 files, 5144 tests, 5144 pass, 0 fail, 1303.2s, concurrency 3`, exit 0, at 3ece31d3. The `selected` lines are in `proof/own-files.txt`. The run selected 77 files against the 69 the plan counted (the plan was counted before the merge of main 719ab3d5) |
| Task 2.3, `check.py` | `python3 scripts/check.py` | pass: `all checks passed`, exit 0. `proof/validate.txt` |
| Task 2.3, strict validate | `openspec validate unsent-wake-redo --type change --strict` | pass: `Change 'unsent-wake-redo' is valid`, exit 0. `proof/validate.txt` |
| Task 2.1, changed paths | `git diff --name-only origin/main` | pass: names only `run-file.mjs`, `roadmap-loop-sessions.test.mjs` (both under `plugins/openspec/hooks/`) and files under `openspec/changes/unsent-wake-redo/`; `origin/main` is 719ab3d5 as last fetched |
| Task 2.1, working tree, before this file was written | `git status --porcelain` | pass: printed nothing |
| Task 2.1, test map | `git diff --stat origin/main -- scripts/test-map.json` | pass: printed nothing |
| Task 2.2, no home path in the proof | `grep -rnE "/(Users\|ho[m]e)/" openspec/changes/unsent-wake-redo/proof/` | pass: printed nothing (`grep` exit 1). The same search as task 2.2 writes it, spelled so that this file holds no home path |
| Task 2.2, proof files | `ls openspec/changes/unsent-wake-redo/proof/` | pass: lists `green.txt`, `mutations.txt`, `own-files.txt`, `red.txt`, `sessions-file.txt`, `validate.txt` |

### Mutations of the new condition of `wakeDue`

Each mutation was applied alone and the ten `sessions T-43 wake bound:` tests were run; each run exited 1 (`proof/mutations.txt`).

| Mutation | Observed | Failing tests |
|---|---|---|
| Key condition: `key !== wake?.key` replaced by `!wake` | 8 pass, 2 fail | C3, W4 |
| 30-minute condition removed | 8 pass, 2 fail | C2, W2 |
| Boundary: `>=` replaced by `>` | 9 pass, 1 fail | W2 |
| Condition for a time that does not parse removed | 9 pass, 1 fail | W3 |

### Acceptance criteria

W1 to W6 are the tests of the pure `wakeDue`, C1 to C4 the tests of a real `conduct` call, as `tasks.md` H-3 names them. All ten are listed as passing in `proof/green.txt`, and their file passed again in the evidence gate; what each asserts is read from the test file and `tasks.md`.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | A `conduct` run 30 minutes or more after the recorded wake, with the item still due and the same key, prints the `wake` action again and rewrites `wakes.<id>.at`. | Exactly 30 minutes and 90 minutes old: W2. Through `conduct`, 31 minutes old, action printed, `wakes.a.at` rewritten and the next call silent: C2. Recorded time that does not parse (`not-a-time` and empty): W3. Bound of 30 minutes: W6. W2, W3, W6 and C2 failed before H-1 (`proof/red.txt`) and passed after it (`proof/green.txt`). | pass |
| AC-2 | A `conduct` run less than 30 minutes after the recorded wake, with the same key, prints no wake for that item and leaves `wakes.<id>` unchanged. | Through `conduct`, 29 minutes old, no action and the record unchanged: C1. In `wakeDue`, one second under 30 minutes and one minute old: W1. Both passed after H-1 (`proof/green.txt`). | pass |
| AC-3 | A due item whose key differs from the recorded one is woken at once, whatever the age of the record. | Fresh record (1 minute) and old record (90 minutes), each in `wakeDue` (W4) and through `conduct` (C3). Both passed after H-1 (`proof/green.txt`); the mutation of the key condition fails both (`proof/mutations.txt`). | pass |
| AC-4 | An item with a live claim, a hold that is not ready, no order, no open session, or already archived gets no wake, however old its record. | Live claim: W5, C4. Hold not ready: `blocked` in W5 and C4, `github` not due in W5. No order: W5, C4. No open session: lost session in W5 and C4, no session in W5. Archived: W5, C4. W5 records are 90 minutes old or unreadable, C4 records 90 minutes old. Both passed after H-1 (`proof/green.txt`). | pass |
