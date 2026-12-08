<!-- devkit-stage evidence result=passed attempt=1 commit=8a3048ec0086029f0dda631aba39a7c97f6e4b27 -->
Commit: 8a3048ec0086029f0dda631aba39a7c97f6e4b27

# Evidence

Change: `refused-folder-not-staged` (devkit-lite script). Verified at the commit above. The code is `6d2a9ea1` (the guard rule, its six tests, the two documents) joined with the base at `cbac24f1` (merge of `origin/main`, train 99, `merge-check` green); the two later commits (`b2588590`, `8a3048ec`) add only files under `openspec/changes/refused-folder-not-staged/`. The working tree was clean. The saved runs under `proof/` were taken by the conducting session and were read, not re-run, here; the real run of the hook was taken here.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: selected 13 test files (13 `selected` lines in `proof/gate-1.txt`, tier `direct`, no whole-suite line); `suite: 13 files, 1139 tests, 1139 pass, 0 fail, 213.0s, concurrency 3` |
| 1.9 | `python3 scripts/check.py` | train: proven by the train record (the run saved in `proof/gate-1.txt` also reads `all checks passed`, `check 0`) |
| 2.9 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: selected 70 test files (70 `selected` lines in `proof/gate-2.txt`, no whole-suite line), the evidence gate after the last base merge `cbac24f1`; `suite: 70 files, 5060 tests, 5060 pass, 0 fail, 1347.6s, concurrency 3` |
| 2.9 | `python3 scripts/check.py` | train: proven by the train record (the run saved in `proof/gate-2.txt` also reads `all checks passed`, `check 0`) |
| 2.2 | `DEVKIT_SUITE_GIT=real env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^refused-folder-not-staged" plugins/openspec/hooks/guard.test.mjs` | pass: real git, `plugins/openspec/hooks/guard.test.mjs` only, T1 to T6 pass; `suite: 1 files, 6 tests, 6 pass, 0 fail, 1.5s, concurrency 3` (`proof/2.2-real-git.txt`) |

The `selected` lines of the two selective gates are in `proof/gate-1.txt` and `proof/gate-2.txt`; `plugins/openspec/hooks/guard.test.mjs` is selected in both (by `guard.mjs`, `guard.test.mjs`, `docs/openspec-flow.md`). The delivery train's `train` key is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, and this change does not edit it.

### Acceptance criteria

Tests T1 to T6 are the `refused-folder-not-staged T<n>` tests of `plugins/openspec/hooks/guard.test.mjs`. Red run `proof/1.2-red.txt` (rule absent): `suite: 1 files, 6 tests, 3 pass, 3 fail`, T1, T4 and T6 fail, T2, T3 and T5 pass. Green run `proof/1.3-green.txt` (rule in): `suite: 1 files, 269 tests, 269 pass, 0 fail`, T1 to T6 pass. After the base merge `proof/2.1-after-merge.txt`: `suite: 1 files, 6 tests, 6 pass, 0 fail`. Real git `proof/2.2-real-git.txt`: 6 of 6 pass. Scratch-edit reds S1 to S7 in `proof/1.4-S1.txt` to `proof/1.4-S7.txt` (all in `proof/1.4-seams.txt`): each edit fails the tests named below, and the guard diff hash matched after each.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `staged-marker-refused`: a `git commit` whose index holds a path under `.claude/devkit-refused/` is refused with a reason naming the path; red when the rule is removed | T1 (root, subfolder, chain, `cd`, `-C`) and T6 (exact message): red in `proof/1.2-red.txt`, green in `proof/1.3-green.txt`, `proof/2.1-after-merge.txt`, `proof/2.2-real-git.txt`. Seam reds: S1 (call removed) and S2 (commit match broken) and S3 (path filter) each fail T1, T4 and T6; S4 (commit's directory) fails T1 and T5. Real run of the hook, case 2 (`proof/real-run-hook.txt`): marker staged with `git add -f`, exit 2 | pass |
| AC-2 | `unstaged-marker-allowed`: the same path present but not staged does not stop a commit | T2 passes red (rule absent) and green; S6 (`ls-files --cached --others` instead of the index) fails T2 and T1. Real run case 1: marker in the tree, `a.txt` staged, exit 0, empty stderr | pass |
| AC-3 | `opt-out-allowed`: in a project not opted in the staged path is not refused | T3 (`schema: spec-driven` root, and `git -C <that root>` from an opted-in repository): green in `proof/1.3-green.txt`, `proof/2.1-after-merge.txt`, `proof/2.2-real-git.txt`; S5 (opt-in check dropped from the commit's target) fails T3 | pass |
| AC-4 | `bypass-allowed`: with `DEVKIT_BYPASS=1` the staged path is not refused | T4: `DEVKIT_BYPASS` in the hook env exits 0, a command prefix does not reach the hook and exits 2; first half green and second red without the rule (`proof/1.2-red.txt`), both green in `proof/1.3-green.txt` and `proof/2.2-real-git.txt`. Real run case 3: marker staged, `DEVKIT_BYPASS=1` in the hook env, exit 0. The bypass is the dispatch's, so it has no seam run | pass |
| AC-5 | `unreadable-allowed`: a directory that is not a git repository, or a failing `git diff --cached`, does not refuse | T5 (an opted-in folder with no git; `git -C <root>/missing commit`): green in `proof/1.3-green.txt`, `proof/2.2-real-git.txt`; S7 (the `git diff` through the raw `execGit` without the catch) fails T5, and S4 fails T5. Real run case 4: marker staged, `git -C <root>/missing commit -m x`, exit 0 | pass |
| AC-6 | `reason-names-path`: the reason is English and names the staged path and the rule | T6: exit 2 and stderr exactly `devkit guard: blocked: a refusal marker is staged: <MARKER>, <MARKER2>; a path under .claude/devkit-refused/ is never committed (ADR 0055): unstage it with git restore --staged -- <path>. If you really need it, ask the user to run it.`, all ASCII, built from `REFUSED_MARKERS`; red in `proof/1.2-red.txt`, green in the other runs; S1 to S3 fail T6. Real run case 2 stderr reads the same sentence with `.claude/devkit-refused/abc123`. The README and flow document name the refusal (`python3 scripts/check.py` passes in both gates) | pass |

### Real run of the hook

Taken at `8a3048ec` in a scratch repository under `/var/tmp` (opted in by `openspec/config.yaml` `schema: devkit-lite`, an `openspec/changes/archive` folder, one base commit, a marker `.claude/devkit-refused/abc123`), with `node plugins/openspec/hooks/guard.mjs bash` fed a PreToolUse JSON whose `tool_input.command` is `git commit -m x`. The scratch repository was removed afterwards. Output in `proof/real-run-hook.txt`, with no home path.

| Case | Setup | Observed | Result |
| --- | --- | --- | --- |
| 1 | marker in the tree, not staged; `a.txt` staged | exit 0, stdout and stderr empty | pass |
| 2 | marker staged with `git add -f` | exit 2; stderr `devkit guard: blocked: a refusal marker is staged: .claude/devkit-refused/abc123; a path under .claude/devkit-refused/ is never committed (ADR 0055): unstage it with git restore --staged -- <path>. If you really need it, ask the user to run it.` | pass |
| 3 | marker staged; `DEVKIT_BYPASS=1` in the hook env | exit 0, empty stderr | pass |
| 4 | marker staged; command `git -C <root>/missing commit -m x` | exit 0, empty stderr | pass |

### Defects

None found.
