<!-- devkit-stage evidence result=passed attempt=1 commit=f512e01257a0a6247b8891b7117791709fd99c09 -->
Commit: f512e01257a0a6247b8891b7117791709fd99c09

# Evidence

Change: `train-head-output-extracted-lines`. The test runs of the gates were made earlier on this branch, with the machine's suite slot held by the coordinator; this verification ran no suite and no test file. It read the files under `proof/` (every number below is counted in them) and ran `python3 scripts/check.py` once (exit 0, `all checks passed`). `grep -c "$HOME"` over the four proof files prints 0 for each. The hand-off named no `trainHead`, so there is no `train head` row.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: 10 selected files (`review-round`, `git-seam`, `guard`, `refused-commit`, `status-line`, `test-suite`, `test-tmp`, `train-head-gate`, `train-head`, `unnumbered-adr-citations`), every file `pass`; `suite: 10 files, 979 tests, 979 pass, 0 fail, 85.8s, concurrency 3`, exit 0; the `selected` lines are in `proof/gate-1-own-files-direct.txt` |
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: 17 selected files (the 10 of the direct gate plus the seven `delivery-train-*` files `after-citations`, `after-real-run`, `after`, `archives`, `depart-failures`, `depart`, `next`), every file `pass`, none `FAIL` or `LEFT`; `suite: 17 files, 1291 tests, 1291 pass, 0 fail, 248.1s, concurrency 3`, exit 0; the `selected` lines are in `proof/gate-2-own-files.txt` |
| 2.9 | `python3 scripts/check.py` | train: proven by the train record (the train command of `openspec/config.yaml` on `origin/main` has this part; this change does not edit the key; `proof/gate-2-own-files.txt` also holds `check exit 0`, and `all checks passed` at this verification) |
| 2.9 | `openspec validate train-head-output-extracted-lines --type change --strict` | pass: `Change 'train-head-output-extracted-lines' is valid`, exit 0, in `proof/validate.txt` (`validate exit 0` in `proof/gate-2-own-files.txt`) |
| 2.1 | `claude plugin validate .` | pass: `Validation passed`, exit 0, in `proof/validate.txt` |

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A run whose command prints a long log with `selected`, `pass` and `suite:` lines leaves, in the `--output` file, those lines and the result fields, and no other line of the log. | Test O1 (`O1 a long log leaves in --output only its selected, pass and suite: lines, then the result fields`; a 6,500-line log) and the rewritten H11a and H11b (the file holds only the result fields for a log with no summary line, and stderr's summary lines reach it), plus O5, O6 and O7 (result `error` or `interrupted` kept after the lines; an unappendable result leaves the answer and names the file on stderr), all in `plugins/openspec/hooks/train-head.test.mjs`; green in both gates (`train-head` `pass` in `proof/gate-1-own-files-direct.txt` and `proof/gate-2-own-files.txt`) and green 54/54 in `proof/red-green-mutations.txt` (`== green`). Red first: under a stub `summaryLines` that throws, the same file shows `suite: 1 files, 54 tests, 44 pass, 10 fail` (`== red`, O1 among the failures). Mutations M1 (write every line) and M4 (drop `keepResult`) turn O1 red (`6 fail` and `9 fail`); M5 turns O5 and O6 red. | pass |
| AC-2 | A failed run (exit 1) keeps the `FAIL` and `LEFT` lines too, and the result fields hold `result: failed` and the exit code. | Test O2 (`O2 a failed run keeps its FAIL and LEFT lines, and the fields say failed with the exit code`) in `plugins/openspec/hooks/train-head.test.mjs`, green in both gates and at 54/54 in `proof/red-green-mutations.txt`; red under the stub (`== red`) and under M1 and M4 (O2 listed among the failures of M4). | pass |
| AC-3 | Output that arrives in chunks cutting a line in two is still extracted by whole lines, stdout and stderr each. | Tests O3 (`O3 lines cut across chunks reach --output whole, stdout and stderr each`, a process writing `sel`, then `ected a by b\npa`, then `ss 1.0s b.test.mjs\n` to stdout and the same for stderr) and O4 (unit test of the exported `summaryLines`, fed `['sel', 'ected a\npa', 'ss 1.0s b\n# pass 3\nsu', 'ite: 1']`, whole kept lines written and the last line flushed at end), green in both gates and at 54/54. Mutations M2 (drop the carry) and M3 (drop the flush in `end()`) each turn exactly two tests red (`52 pass, 2 fail`, O3 and O4, in `proof/red-green-mutations.txt`); M1 and M4 turn O3 red too. | pass |
| AC-4 | The file of a run whose command never started, and the cases that leave no file, are as before. | The H11 cases of a command that never started (a conflict's and an error's JSON; no file for a usage error, `not-needed`, or a run interrupted before the command started) are unchanged in `plugins/openspec/hooks/train-head.test.mjs` and green in both gates, with `train-head-gate` (T14 pinning the section's words) `pass` in both; H11c (an error after the command ran leaves its extracted lines and the result) is rewritten and green. The edited-files scope (`train-head.mjs` outside `dropHead`, `sweepHeads`, `keepAnswer`, `main`; `train-head.test.mjs`; one sentence of `docs/openspec-flow.md`) is task 1.6, ticked. | pass |

### Red, green and mutations

`proof/red-green-mutations.txt`: red under a stub (`suite: 1 files, 54 tests, 44 pass, 10 fail, 43.0s`), green (`suite: 1 files, 54 tests, 54 pass, 0 fail, 42.6s`), then M1 (6 fail), M2 (2 fail), M3 (2 fail), M4 (9 fail), M5 (2 fail), each of `54 tests, concurrency 3`; every mutation reddens at least the tests design.md names for it.

Outcome: verified — every gate row is `pass` or `train:`, and AC-1 to AC-4 each have a passing proof.
