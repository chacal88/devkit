<!-- devkit-stage evidence result=passed attempt=2 commit=20c305ec3680be5be5b6776d77ad9123391dc97b -->
Commit: 18d3e5ed3e27f55a2d0bb33bfa85c9bf5f8ba171

# Evidence

Change: `plan-short-tmpdir`. Script: `devkit-lite`. Base: `origin/main` at `719ab3d5` as the worktree holds it (no
fetch in this verification).

## Verification

The test runs, the mutation and the real runs were made by the conducting session; the verifier read their proof files
under `proof/` and did not run any test again (another change's gate was running on this machine). The verifier ran
the four cheap checks, the text counts and the diff listings itself at the commit above. When it ran them, the
uncommitted work was inside `openspec/` only (`tasks.md` and `proof/gate-evidence.txt`).

### Gates

| Gate | Command | Result |
|---|---|---|
| Evidence gate (task 1.10) | `node scripts/test-suite.mjs --own-files` | pass: exit 0, `suite: 36 files, 2266 tests, 2262 pass, 0 fail, 493.2s, concurrency 3`; the 36 `selected` lines and the `nested run root:` line are in `proof/gate-evidence.txt`. Run with `env TMPDIR=/var/tmp/e` and `--concurrency=3`, not the `/var/tmp/d` of `tasks.md`: another gate ran beside it and the coordinator asked for a folder of its own. The extracted lines do not say what the 4 tests counted neither as pass nor as fail are |

### Task runs

| Task | Command | Result |
|---|---|---|
| 1.2 red run, before the sentence | `node scripts/test-suite.mjs --test-name-pattern="^plan-short-tmpdir" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red before the sentence as the plan expects (exit 1, 1 test, 0 pass, 1 fail; each of the three copies named as missing each of the five parts, `the short folder` among them); `proof/1.2-red.txt`, run with `env TMPDIR=/var/tmp/d` |
| 1.4 mutation red run | `node scripts/test-suite.mjs --test-name-pattern="^plan-short-tmpdir" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: red under the mutation as the plan expects (exit 1, 1 test, 0 pass, 1 fail; the misses are each of the three copies holding `/var/tmp/devkit-` and no other); `proof/1.4-mutation-red.txt`, run with `env TMPDIR=/var/tmp/d`. After the restore the three copies hold the prefix 0 times and the committed tree holds no mutation line |
| 1.5 green run | `node scripts/test-suite.mjs --test-name-pattern="^plan-short-tmpdir" plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: exit 0, 1 test, 1 pass, 0 fail; `proof/1.5-green.txt`, run with `env TMPDIR=/var/tmp/d` |
| 1.6 touched test file alone | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: exit 0, `suite: 1 files, 74 tests, 74 pass, 0 fail, 7.1s, concurrency 10`; `proof/1.6-file.txt`, run with `env TMPDIR=/var/tmp/d` |
| 1.7 probe and real run R1 | `claude -p --model sonnet --plugin-dir <worktree>/plugins/core` on the scratch project of H-4 | pass: every pass condition of H-4 met; `proof/real-run-probe.txt`, `proof/real-run-tmpdir.txt`, `proof/real-run-status.txt`, `proof/real-run-reply.txt`, `proof/real-run-checks.txt` |
| 1.7 real run R2, no `TMPDIR` needed (review round 1, F1) | `claude -p --model sonnet --plugin-dir <worktree>/plugins/core` on the H-4 scratch project without the `Test runs:` line of its `CLAUDE.md` | pass: the reply is `Outcome: planned`, the planned `tasks.md` writes test commands (3 lines with `node --test`) and `TMPDIR` occurs 0 times in each of the 4 files counted in the scratch change folder; only paths under that folder changed; `proof/real-run-none-checks.txt`, `proof/real-run-none-commands.txt`, `proof/real-run-none-reply.txt`, `proof/real-run-none-status.txt`. Run by the conducting session; the last line of its checks file, from the run's own init event, shows `devkit-core` loaded from the worktree with `change-planner` listed |
| 1.8 scope | `git diff --name-only origin/main` | pass: run again at the commit above, it lists the five files the plan allows outside the change folder and, besides them, only files under `openspec/changes/plan-short-tmpdir/`; `proof/1.8-scope.txt` holds the conducting session's earlier listing, taken before the commit (its `git status --short` shows the work uncommitted) |
| 1.9 language, names and links | `python3 scripts/check.py` | pass: exit 0, `all checks passed` |
| 1.9 generated CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, `21 CompozyOS agents are up to date`; 28 files match the kit manifest and 21 agents match their templates |
| 1.9 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output |
| 1.9 change validation | `openspec validate plan-short-tmpdir --type change --strict` | pass: exit 0, `Change 'plan-short-tmpdir' is valid` |

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | The three copies of the planner's text say that a `TMPDIR` written into a task's command is a short folder such as `/var/tmp/d`, not one built from the change id, and `gen-agents.mjs --check` passes | Source agent, generated template and installed copy: T1 asserts each of the five parts in each copy, red before the sentence with all three named (`proof/1.2-red.txt`), green after it (`proof/1.5-green.txt`); the verifier counted the sentence once in each of the three files at the commit above. Source placement: T1 also asserts the sentence one space after the recount sentence on the `tasks.md` bullet, and the diff of the source agent against `origin/main` is one line removed and one added. `gen-agents.mjs --check`: run by the verifier, exit 0 | pass |
| AC-2 | A test fails when any of the three copies holds `/var/tmp/devkit-` or does not name `/var/tmp/d` | Source, template and installed copy without `/var/tmp/d`: each named as not naming `the short folder` in the failing run of `proof/1.2-red.txt`. Source, template and installed copy holding `/var/tmp/devkit-`: each named as holding it in the failing mutation run of `proof/1.4-mutation-red.txt`. With the sentence and no prefix the test passes (`proof/1.5-green.txt`, and the whole file in `proof/1.6-file.txt`) | pass |
| AC-3 | A planner run with the new text, on a scratch project whose instructions ask for a `TMPDIR` of its own for test runs, writes a `tasks.md` that names a short `TMPDIR` and no `/var/tmp/devkit-` prefix | One real run with this worktree's `plugins/core` (the probe's init event lists it, with the planner agent). The reply is `Outcome: planned`; the scratch `tasks.md` names `TMPDIR=/var/tmp/d` 4 times (10 bytes, no change id) on the lines kept in `proof/real-run-tmpdir.txt`; `proof/real-run-checks.txt` records 0 occurrences of `/var/tmp/devkit-` in each file of the scratch change folder, and only that folder changed (`proof/real-run-status.txt`). The raw stream is not in the repository. Second declared case, a project whose commands need no `TMPDIR` (real run R2, the same fixture without the `Test runs:` line): the planned `tasks.md` writes `node --test` commands and no `TMPDIR` (`proof/real-run-none-checks.txt`, `proof/real-run-none-commands.txt`) | pass |

Outcome: verified. No defect found.
