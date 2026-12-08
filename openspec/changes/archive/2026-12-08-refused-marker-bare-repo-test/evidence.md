<!-- devkit-stage evidence result=passed attempt=1 commit=544fc996b9e52bd1a5a8c5bb03e9a1055425fe5a -->
Commit: 544fc996b9e52bd1a5a8c5bb03e9a1055425fe5a

# Evidence

Change: `refused-marker-bare-repo-test` (devkit-lite script). First pass at the commit above: `c0604241` is the implementation (the split of the call and tests T1, T2), `544fc996` the second merge of `origin/main` (train 100, no conflict, `refusedCommits` and the test helpers unmoved, so no correction to `proposal.md` or `tasks.md`). Every run below was made on this machine under the slot, with `TMPDIR=/var/tmp/ds` and `--concurrency=3`, at load average 2.25 at the start of the evidence gate (`proof/gate-evidence-head.txt`).

## Verification

### Task rows

| Task | Check | Result |
| --- | --- | --- |
| 1.1 | `git merge-base --is-ancestor origin/main HEAD` | pass: exit 0 after the merges (`eca74f57` after the coordinator's `GO`, `544fc996` before the evidence gate); no H-6 correction needed |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs` on the base, T1 and T2 written, `deliver-check.mjs` untouched | pass: red on the base as the plan expects; `suite: 1 files, 28 tests, 27 pass, 1 fail, 3.2s, concurrency 3`, the one failure is T1 (`proof/red-at-base.txt`) |
| 1.3 | the same file after the split | pass: `suite: 1 files, 28 tests, 28 pass, 0 fail, 3.6s, concurrency 3` (`proof/refused-commit-green.txt`) |
| 1.3 | the same file with `DEVKIT_SUITE_GIT=real` | pass: `suite: 1 files, 28 tests, 28 pass, 0 fail, 5.7s, concurrency 3` (`proof/refused-commit-green-real.txt`) |
| 1.4 | scratch edit: the shared call put back, the file run | pass: red against the shared call as the plan expects; `suite: 1 files, 28 tests, 27 pass, 1 fail, 3.4s, concurrency 3`, T1 fails alone (`proof/red-shared-call.txt`) |
| 1.4 | the same with `DEVKIT_SUITE_GIT=real` | pass: red against the shared call as the plan expects; `suite: 1 files, 28 tests, 27 pass, 1 fail, 6.1s, concurrency 3`, T1 fails alone (`proof/red-shared-call-real.txt`); the fix was restored by copying the saved fixed file back, and `c0604241` holds the H-2 lines only |
| 2.1 | `git diff --name-only origin/main` | pass: `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/refused-commit.test.mjs` and files under `openspec/changes/refused-marker-bare-repo-test/` only (`proof/scope.txt`) |

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.5 | `node scripts/test-suite.mjs --own-files --direct` | pass (run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct`): selected 21 test files (21 `selected` lines in `proof/gate-direct.txt`, no whole-suite line); `suite: 21 files, 1699 tests, 1699 pass, 0 fail, 220.4s, concurrency 3` |
| 1.5 | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/check-phase1.txt`) |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass (run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files`): selected 66 test files (66 `selected` lines and 66 `pass` file lines in `proof/gate-evidence.txt`, no whole-suite line); `suite: 66 files, 4567 tests, 4567 pass, 0 fail, 1253.6s, concurrency 3`, `suite exit 0`; at `544fc996`, the evidence gate |
| 2.2 | `python3 scripts/check.py` | pass: `all checks passed`, `check exit 0` (`proof/gate-evidence-checks.txt`) |
| 2.2 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, `gen-agents exit 0` (`proof/gate-evidence-checks.txt`) |
| 2.2 | `python3 scripts/gen-catalog.py --check` | pass: `catalog exit 0` (`proof/gate-evidence-checks.txt`) |
| 2.2 | `openspec validate refused-marker-bare-repo-test --type change --strict` | pass: `Change 'refused-marker-bare-repo-test' is valid`, `validate exit 0` (`proof/gate-evidence-checks.txt`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `bare-repo-keeps-common-marker`: a bare repository with a marker in its git directory still lists the unpushed commit with its lines, red when the shared call is back | T1 red on the base and with the shared call put back, on the fake git and on real git, green after the split on both (`proof/red-at-base.txt`, `proof/red-shared-call.txt`, `proof/red-shared-call-real.txt`, `proof/refused-commit-green.txt`, `proof/refused-commit-green-real.txt`) | pass |
| AC-2 | `not-a-repository-still-empty`: a folder that is no repository gives `[]` | T2 green on the base and after the split (the one failure of `proof/red-at-base.txt` is T1), on both gits | pass |
| AC-3 | `existing-hold-unchanged`: with a working tree every earlier judgement is unchanged | the other 26 tests of `refused-commit.test.mjs` pass in every run above; the `--own-files --direct` and `--own-files` gates pass with 0 failures | pass |

No real run of a stage agent is owed: the change alters no agent text and no rule that reacts to an agent's failure.
