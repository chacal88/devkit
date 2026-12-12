<!-- devkit-stage evidence result=passed attempt=1 commit=615a6b4851e90c8d31fc5d493f0070fb42114579 -->
Commit: 615a6b4851e90c8d31fc5d493f0070fb42114579

# Evidence: suite-slot-outside-a-run

## Verification

Date: 2026-12-12. No test file and no suite was run by this verification: the test results below are
the runs saved under `proof/`, read here. Run by this verification at the commit above: the greps of
AC-5, `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
`openspec validate suite-slot-outside-a-run --strict` and reading `git diff`.

`devkit.delivery.train` is set on `origin/main`; the one gate below equals none of its parts, so it
was run, and the change does not touch the key.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| own-files, the evidence gate (task 1.11) | `node scripts/test-suite.mjs --own-files` | pass: exit 0, `suite: 85 files, 5654 tests, 5654 pass, 0 fail, 1278.9s, concurrency 3`; run with the prefix `env TMPDIR=/var/tmp/ss` and the flag `--concurrency=3` on HEAD 246f1ccc (base 0c1f10fd, after the last merge); the 85 `selected` lines are in `proof/own-files.txt` |

From 246f1ccc to the verified commit only files under `openspec/changes/suite-slot-outside-a-run/`
changed (`git diff --stat 246f1ccc HEAD`), and `origin/main` as fetched in this clone is still
0c1f10fd.

### Acceptance criteria

The tests T-1 to T-4 are in `plugins/openspec/hooks/test-slots.test.mjs`, T-5 in
`plugins/openspec/hooks/test-suite.test.mjs`. `proof/red.txt` shows T-1, T-2 and T-3 failing before
the code and T-4, T-5 and the edited usage test passing; `proof/green.txt` shows the six selected
tests passing (`6 pass, 0 fail`); `proof/touched-files.txt` shows both files whole
(`suite: 2 files, 197 tests, 197 pass, 0 fail`, exit 0).

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | With no run file, two typed suite calls run one after the other; the second prints the whole-suite wait line and the ledger holds no entry after both end. | T-1 passes (`proof/green.txt`): B waits with the line naming the worktree folder while A holds, the order file reads a-start, a-end, b-start, and `suite`, `trainWaiting` and `gates` are empty at the end. Real run (`proof/real-run.txt`): B printed `devkit-test: waiting for a whole-suite slot (suite-slot-outside-a-run)`, B's time 1797107906 is after A's end 1797107899, both exit 0, the ledger reads `suite` null and `gates` empty. | pass |
| AC-2 | With no run file, two typed gates run at once, a third waits at 2 of 2, and the call adds no `DEVKIT_TEST_CONCURRENCY`. | T-2 passes (`proof/green.txt`): A and B hold a gate slot each, C prints `devkit-test: waiting for a gate slot (2 of 2 in flight)` and never runs its command, A and B read the variable as `unset`, and a caller's own value 7 passes through. | pass |
| AC-3 | With a conducted run on the clone, a typed call waits by the run's `gates` and its command gets the run's `concurrency`. | T-3 passes (`proof/green.txt`), on a run with 1 gate and concurrency 5: the second typed gate waits at 1 of 1; a typed gate and a typed suite both read `DEVKIT_TEST_CONCURRENCY` as 5. | pass |
| AC-4 | With no conducted run, `--change` and `--train` run at once and write no ledger, and a plain suite run starts while another process holds the suite slot and leaves the ledger as it was. | `--change` and `--train`: T-4 passes (`proof/green.txt`), each form in a world with no task and one with a null task, with no ledger file (none is made) and with a held one (no wait line, bytes unchanged). Plain `node scripts/test-suite.mjs`: T-5 passes (`proof/green.txt`), on a synthetic tree with a held suite slot, exit 0, no `devkit-test:` line, ledger bytes unchanged. | pass |
| AC-5 | `CONTRIBUTING.md` names the whole-suite command and says a `test-run` is not nested inside another; `docs/openspec-flow.md` says a typed call takes a slot outside a run. | Run again here at the verified commit, each giving 1: `grep -c` of the whole command in `CONTRIBUTING.md`; of `Never run a .test-run. inside another` in `CONTRIBUTING.md`; of `a typed call that names neither` in `docs/openspec-flow.md`. `grep -rn "records a task is not capped"` over the two files and `plugins/openspec/README.md` prints nothing (exit 1). Also in `proof/greps.txt`. | pass |

### Other checks at the verified commit

- `python3 scripts/check.py`: `all checks passed`, exit 0.
- `python3 scripts/gen-catalog.py --check`: exit 0.
- `openspec validate suite-slot-outside-a-run --strict`: `Change 'suite-slot-outside-a-run' is valid`.
- `git diff origin/main -- plugins/openspec/hooks/test-slots.mjs`: only comment lines are added or
  removed.
- A grep for home paths under `proof/` finds nothing.

### Notes

- `proof/green.txt` is the second green run. As the conducting session reports, the first one failed
  T-1 to T-3 on a test bug (a `t.after` hook writing into a removed folder), fixed before commit
  cd8d6695; that first run is not saved under `proof/`.
- The real run of task 1.6 used `sleep 25` in call A where the task says 5, so that B started while A
  held the slot (stated in `proof/real-run.txt`).
- Two plan checks, of tasks 1.1 and 1.8 (G-4), were reworded in an approved plan revision
  (`sha256:dbe39ec54ca4`, `approval.md`). `proof/greps.txt` shows the old G-4 output (one unrelated
  line of `docs/openspec-flow.md`, about pull-request listing) followed by the two reworded checks,
  both printing nothing.
