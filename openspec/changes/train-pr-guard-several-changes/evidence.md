<!-- devkit-stage evidence result=passed attempt=2 commit=589cbcdf0d28e372856f0121ec243a7fa626efeb -->
Commit: 589cbcdf0d28e372856f0121ec243a7fa626efeb

# Evidence: train-pr-guard-several-changes

Verified at HEAD `589cbcdf` with a clean working tree. Commit `589cbcdf` only added two tests to
`plugins/openspec/hooks/guard.test.mjs` after review round 1's test-coverage finding; `guard.mjs` is unchanged since `7a651dc9`. Proof files are under
`openspec/changes/train-pr-guard-several-changes/proof/`. No fetch was made; the whole suite and `--own-files` were not re-run
by the verifier (the recorded `--own-files` run is `proof/own-files-gate.txt`, run on `guard.mjs` as it is at this HEAD; the only change since that run is the two tests added to `guard.test.mjs` by `589cbcdf`, a file the run already selected).

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files` | pass: `proof/own-files-gate.txt` holds the 65 `selected` lines (guard.mjs and docs/openspec-flow.md map to them) and `suite: 65 files, 4523 tests, 4523 pass, 0 fail, 690.7s, concurrency 10`, exit 0; run on the same `guard.mjs` as HEAD `589cbcdf`, before the two test additions of `589cbcdf` in `guard.test.mjs` (already selected), not re-run |
| 1.9 | `python3 scripts/check.py` | train: proven by the train record |

Other runs by the verifier (not gate rows):

| Run | What | Result |
| --- | --- | --- |
| lone test file | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/guard.test.mjs`, no `whole-suite.lock`; `proof/guard-test-verify.txt` | pass: `tests 220`, `pass 220`, `fail 0`, exit 0 at `7a651dc9` (the implementer's `proof/guard-test-alone.txt` shows the same 220/220) |
| check.py | the repository's `scripts/check.py` run, `proof/check-py.txt` | pass: `all checks passed`, exit 0 (names, descriptions, links, language) |
| lone test file, round 2 | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/guard.test.mjs` at `589cbcdf`, `proof/guard-test-round2.txt` (read by me, not re-run) | pass: `tests 222`, `pass 222`, `fail 0`, exit 0 |
| conductor train pr tests | the `conductor train pr:` tests in `proof/guard-test-round2.txt` (lines 198 to 211) | pass: 14 of 14 `✔`, including the two added by `589cbcdf` |
| real case | `sh both.sh` from the change's worktree root, `proof/real-case-train-65-verify.txt` | pass: confirms `proof/real-case-train-65.txt` (see AC-1, AC-5) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | No live claim, outside a tick, two active changes, valid record for `train/<n>`: `gh pr create --head train/<n>` is let through | `proof/real-run-after.txt` (real git, real hook, `train/3` with a valid record of train 3, two active change folders on `main`): at the clone and in the worktree, exit 0, empty stderr; the same input on the plan-base guard (`proof/real-run-before.txt`) is exit 2 with `several active OpenSpec changes (item-g, item-k)` at the clone. The REAL case, `proof/real-case-train-65.txt` and my re-run `proof/real-case-train-65-verify.txt`: origin/main `guard.mjs` refuses `gh pr create --head train/65` at the root checkout and in the train-65 worktree (exit 2, several-changes message), the edited guard gives exit 0 at both. Unit tests T0 to T6 in `plugins/openspec/hooks/guard.test.mjs`, red before the edit (`proof/red.txt`: `conductor train pr: with no live train claim, a session that is no tick's opens ...` fails with actual 2, expected 0), green after (222/222 lone run at `589cbcdf`, 4523/4523 own-files run) | pass |
| AC-2 | No record, a record of another number, or a record `parseTrainRecord` reports an error for is refused with a message naming the missing or invalid record, not the several-changes one | `proof/real-run-after.txt`: `train/4` with no record, exit 2 at the clone and in the worktree, stderr `the pull request of train/4 needs its train record: the branch train/4 holds no openspec/trains/4.md`. `proof/real-run-async-refusals.txt` (read by me, 75 lines, real hook runs, all exit 2 with the rule's own message on stderr): `train/4` no record (`... holds no openspec/trains/4.md`); `train/5` record of another number (`openspec/trains/5.md on train/5 is the record of train 3`); `train/6` unreadable record (`openspec/trains/6.md on train/6 cannot be read (the train record does not start with the <!-- devkit-train n=<n> base=<base> result=<result> --> line)`). None names several active changes. Async-branch invariant, same file: a train `gh pr create` with a valid record followed by `git push --force origin main`, and one with no record followed by the same force push, both exit 2 with `blocked: force push (use --force-with-lease on your own branch)`, so the other rule's refusal still comes when the train branch is judged asynchronously | pass |
| AC-2b | A train pull request outside a tick is judged after the other segments of the command, and with two train heads the first wrong record is refused, in the order given | `proof/guard-test-round2.txt`, the tests added by `589cbcdf`: `conductor train pr: a train pull request outside a tick is judged after the other segments: a force push in the same command is refused with its own message, with a valid record and with none` and `conductor train pr: a command with two train heads is refused for the first one whose record is wrong, in the order given`, both `✔` in the 222/222 run. This is the refusal-order proof; the earlier real runs in `proof/real-run-async-refusals.txt` show the same force-push order | pass |
| AC-3 | A head that is not `train/<n>`, with several active changes, is still refused with the several-changes message | Unit tests (T-tests for `feat` and `train/x` heads, K tests) in `plugins/openspec/hooks/guard.test.mjs`, green in `proof/guard-test-verify.txt` (220/220, and 222/222 in `proof/guard-test-round2.txt`) and in the own-files run. Real run: the plan-base real case shows the several-changes message for a train head only because it was one; no separate real run of a non-train head was kept, so the real proof for AC-3 is the green unit test that spawns the hook on `--head feat` and `--head train/x`. The unrelated-rule real runs `proof/real-run-unrelated.txt` show the force-push refusal unchanged before and after the edit | pass |
| AC-4 | A train head with a live claim held by another session, or in a tick without the claim, is still refused as today | Unit tests for the claim and tick rules (the test `conductor train pr: train/<n>'s pull request is refused to another session and to an agent of the holder while the train claim is live, and to a tick's session with no train claim ...`) pass in the lone run at HEAD (`proof/guard-test-verify.txt`), unchanged from before the edit (it is also green in `proof/red.txt`, run before any guard edit). No separate real hook run of a held claim was kept | pass |
| AC-5 | The same verdict at the root checkout and in the train's worktree | `proof/real-run-after.txt`: `train/3` (valid record) exit 0 at the clone and in the `train/3` worktree; `train/4` (no record) exit 2 with the same message at both. Before the edit (`proof/real-run-before.txt`) the clone refused (exit 2) and the worktree let it through (exit 0), the reported defect. The REAL case at the root checkout and in the train-65 worktree: both exit 0 after, both exit 2 before (`proof/real-case-train-65-verify.txt`). Unit test T7 covers the same pair | pass |

### Notes and limits

- The after-edit real runs in `proof/real-run-after.txt`, `proof/real-run-unrelated.txt` and `proof/real-run-async-refusals.txt` are
  recorded by the implementer; the verifier re-ran the lone guard test file, `scripts/check.py` and the real-case script, and read the
  other files. The real-run files print the working tree on `e32690c2` (the edit was uncommitted then); HEAD `7a651dc9` holds that
  edit and the tree was clean at verification.
- `proof/scope.txt`: outside the change folder only `docs/openspec-flow.md`, `plugins/openspec/hooks/guard.mjs` and
  `plugins/openspec/hooks/guard.test.mjs` differ; `scripts/test-map.json` is untouched.
- The `train head` row: the hand-off named no `trainHead`, so none was run.
- No defect found.
