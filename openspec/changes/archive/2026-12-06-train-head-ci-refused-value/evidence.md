<!-- devkit-stage evidence result=passed attempt=1 commit=cb031af91608cde1adf3e718477f384bd19f6d66 -->
Commit: cb031af91608cde1adf3e718477f384bd19f6d66

# Evidence: train-head-ci-refused-value

## Verification

The two selective gates were run by the conductor and saved under `proof/`; this verification read
their lines and re-ran the cheap checks. The filtered test run was not repeated: a whole-suite run
held `/var/tmp/devkit-suite/whole-suite.lock` (change `delivery-train-test-split`, load about 7.4),
so AC-1 and AC-2 are also proven by a direct call of the new function on a scratch folder.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.4 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-direct.txt` holds 20 `selected` lines (the deliver-check and train-head-gate tests among them) and `suite: 20 files, 1566 tests, 1566 pass, 0 fail, 242.2s, concurrency 3` |
| 1.4 phase gate | `python3 scripts/check.py` | pass: `all checks passed` (last line of `proof/gate-direct.txt`; re-run here, exit 0) |
| 2.2 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-own-files.txt` holds 63 `selected` lines and `suite: 63 files, 4424 tests, 4424 pass, 0 fail, 1547.0s, concurrency 3` |
| 2.2 evidence gate | `python3 scripts/check.py` | pass: `all checks passed` (last line of `proof/gate-own-files.txt`; re-run here, exit 0) |
| 2.2 evidence gate | `python3 scripts/gen-catalog.py --check` | pass: re-run here, exit 0, no output |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | ci-refused-fails | Tests `train-head-ci-refused-value AC-1 T1` (unclosed quote and `|`, with and without an added record: exit 1, item 1 open, reason is the local refusal words, text output ends `fail: item 1`), `AC-1 T2` (refusal first, joined with `no passing row ...`) and `AC-1 AC-2 T4` (`trainHeadRefusal`) show `✔` in `proof/gate-direct.txt` (lines 1146-1149) and `proof/gate-own-files.txt` (lines 3702-3705). Also run here: a call of the exported `trainHeadRefusal(root, 'devkit-lite')` on a scratch folder with the train on returned `devkit.delivery.train_head: "node -e 0" opens a quote it never closes` for `"node -e 0` and `devkit.delivery.train_head: "node -e 0 | cat" holds a "\|", which a cell of the evidence table cannot hold` for the piped value. | pass |
| AC-2 | ci-unchanged | Test `AC-2 T3` (train off: exit 0, no mention of the setting) and `AC-1 AC-2 T4` pass in both proof files; the unedited T16 tests (`no key, no train or no added record`, `ciTrainHeadApart is true only with ...`) pass in the same runs. Run here: `trainHeadRefusal` returned `null` for an accepted value, for the train off with a refused value, and for schema `spec-driven`. | pass |
| AC-3 | spec-and-test | Spec delta `specs/delivery-train/spec.md`: scenario "A refused value in CI" says `THEN the check fails, and item 1 is open with a reason that names devkit.delivery.train_head and the value`, and "A value holding a pipe in CI" says the same. The T16 case that asserted exit 0 is replaced by `AC-1 T1`, which asserts exit 1 and the exact reason; the flow page's clause is pinned by the T14 pattern `what CI does with a refused value` (`train-head-gate.test.mjs`), whose test passes in the own-files run. | pass |

### Notes

- `git diff origin/main --stat` in this worktree lists 440 files, because the local `origin/main` ref
  is older than the plan's base (nothing was fetched); the code and test files of the change were
  read at HEAD, not through that diff.
