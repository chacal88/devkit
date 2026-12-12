<!-- devkit-stage evidence result=passed attempt=1 commit=ec03dd1a949e3e859733b48e4c9dac1c5c6ab735 -->
Commit: ec03dd1a949e3e859733b48e4c9dac1c5c6ab735

# Evidence

Change: `unreadable-action-fake-git`

## Verification

The test runs below were made by the conducting session on the shared machine slot, not by the verifier,
which ran no test file: the rows are read from the files under `proof/`. The verifier ran
`python3 scripts/check.py`, `openspec validate`, the `grep` checks and the Git read commands itself. The
only product file in the diff is `plugins/openspec/hooks/roadmap-named.test.mjs`; `ec03dd1a`, the commit
after `9ac5af70` (the test edit), changes only files of the change folder.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files` | pass: run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3`; `suite: 7 files, 802 tests, 802 pass, 0 fail, 122.8s, concurrency 3`, `exit=0`. The 7 `selected` lines, each `by plugins/openspec/hooks/roadmap-named.test.mjs`: `git-seam.test.mjs`, `guard.test.mjs`, `roadmap-named.test.mjs`, `test-map-documents.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs` (all under `plugins/openspec/hooks/`); in `proof/gate-own-files.txt` |
| 1.8 | `python3 scripts/check.py` | train: proven by the train record |

### Task runs and checks

| Task | Command | Result |
|---|---|---|
| 1.1 | the `grep` and `git diff --numstat` checks of the task | pass: the new first line counts `1`, `R-unreadable` counts `0`, `realGit(t)` counts `3`, numstat is 1 added and 2 removed; run again by the verifier |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="action cannot be read"` | pass: on the fake git; `suite: 1 files, 1 tests, 1 pass, 0 fail, 1.5s, concurrency 3`, exit 0 (`proof/fake-run.txt`) |
| 1.3 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="action cannot be read"` | pass: on real git; `suite: 1 files, 1 tests, 1 pass, 0 fail, 2.7s, concurrency 3`, exit 0 (`proof/real-run.txt`) |
| 1.4 | the H-3 command on the fake with the two fixture lines of H-4 removed | pass: red on the fake with a readable `.openspec.yaml` as the plan expects; `suite: 1 files, 1 tests, 0 pass, 1 fail, 4.1s, concurrency 3`, exit 1 (`proof/mutation-readable.txt`) |
| 1.5 | the scope checks of the task | pass: `git diff --name-only origin/main` lists only the test file and the change folder; `scripts/test-map.json` has no diff; no home path under `proof/`; run by the verifier |
| 1.6 | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0; `origin/main` as last fetched is `5728575d`, the plan base (no fetch made) |
| 1.9 | `openspec validate unreadable-action-fake-git --type change --strict` | pass: `Change 'unreadable-action-fake-git' is valid`; run by the verifier |

The verifier also ran `python3 scripts/check.py` in the worktree: `all checks passed`, exit 0. The gate
row above stays `train:` because the command is a part of `devkit.delivery.train` on `origin/main`.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `unreadable-action-on-both-gits`: the test holds no `realGit` call, keeps its name and assertions, and passes on the fake and with `DEVKIT_SUITE_GIT=real` | No call, same name and assertions: the diff against `origin/main` rewrites only the test's first line (parameter `t` dropped) and removes the `realGit(t)` line; the other 3 `realGit(t)` calls belong to other tests (task 1.1 row). Passes on the fake: 1 of 1 (`proof/fake-run.txt`). Passes on real git: 1 of 1 (`proof/real-run.txt`) | pass |
| AC-2 | `unreadable-action-still-goes-red`: on the fake git the test fails when the change's `.openspec.yaml` stays a readable file | With the `unlinkSync` and `mkdirSync` fixture lines removed, the test failed 1 of 1: actual `Waiting for you`, expected `/^Outside the roadmap/` (`proof/mutation-readable.txt`). The lines are back: the diff at this commit does not touch them | pass |

### Notes

- `proof/gate-own-files.txt` holds a `nested run root` notice: `TMPDIR` resolves to
  `/private/var/tmp/ds`, 19 bytes, over the 11 that line asks for. The run still ended with 802 pass,
  0 fail and exit 0, `test-suite.test.mjs` among the selected files.
- `tasks.md` asks for `sysctl -n vm.loadavg` as the first line of each proof file. The first line of each
  of the four files holds the load average the conducting session read with `uptime`, not `sysctl`, just
  before the runs: one reading covers the three lone runs (7.24 7.46 6.67), and the gate run has its own
  (11.66 8.59 7.14). No criterion depends on it.
- No API, UI, integration or deploy surface is touched.
