<!-- devkit-stage evidence result=passed attempt=1 commit=6c5e86a19c1849cb220f1c66e37006b2fe7c69b5 -->
Commit: 6c5e86a19c1849cb220f1c66e37006b2fe7c69b5

# Evidence

Change: `slow-files-split-2` · Date: 2026-12-05. Base: `d71e7644` (`git merge-base origin/main HEAD`, equal to the
local `origin/main`; no fetch was made).

## Verification

The suite runs below were made by the implementer and the conducting session; the verification read their proof
files and ran no suite or test file. It re-ran at `6c5e86a1` the AC-2 name comparison, the AC-5 `bodies.mjs` block
comparison, the old-name search, a read of `scripts/test-map.json` and
`openspec validate slow-files-split-2 --type change --strict` (exit 0, valid, `skip_specs`).

The heads of the proof runs, checked with `git diff --name-only <head> HEAD`:

- `2c3bcad1` (phase gate) and `9decde2e` (pair, two whole runs): outside `openspec/changes/`, only
  `CONTRIBUTING.md` and `docs/openspec-flow.md` differ from `6c5e86a1` (the restated minutes).
- `454fff82` (evidence gate): only files under `openspec/changes/slow-files-split-2/` differ.
- The part logs under `proof/parts/` record no head. Their clock times (13:19 to 13:31) fall between the plan commit
  `9e599885` (13:16) and the split commit `2c3bcad1` (13:33), so they ran on the tree before that commit.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase gate (task 1.8), head `2c3bcad1` | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0; `suite: 34 files, 1933 tests, 1933 pass, 0 fail, 127.7s, concurrency 10`; the 34 `selected` lines are in `proof/gate-phase1.txt` |
| evidence gate (task 2.4), head `454fff82` | `node scripts/test-suite.mjs --own-files` | pass: exit 0; `suite: 35 files, 2064 tests, 2064 pass, 0 fail, 127.5s, concurrency 10`; the 35 `selected` lines are in `proof/gate-own-files.txt` |
| check (tasks 1.8 and 2.4) | `python3 scripts/check.py` | train: proven by the train record |

- The evidence gate selected one file more than the phase gate: `plugins/core/skills/review-change/scripts/review-round.test.mjs`,
  selected by `docs/openspec-flow.md`, which was edited after the phase gate.
- `python3 scripts/check.py` is a part of `devkit.delivery.train` on `origin/main`, and this change edits only the
  `live` key of that block, so the verification did not run it. The conducting session reports it green after each
  gate run; the two gate proof files hold no output of it.

### Acceptance criteria

| Id | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `parts-under-two-minutes`: every part, run alone on an idle machine on the fake git, takes at most 120 s | Nine runs, one part each, all `# exit 0`, 0 fail, 0 skipped, 1-minute load before each between 1.41 and 1.98. Seconds from each `suite:` line: `change-loop-compozy` 73.1 s (151 tests), `change-loop-compozy-record` 76.8 s (30), `change-loop-compozy-triage` 62.1 s (38), `change-loop-declared-ends` 66.0 s (62), `change-loop-declared-rounds` 54.9 s (12), `change-loop-remote-state-budget` 50.0 s (165), `change-loop-remote-state-locate` 55.5 s (78), `change-loop-remote-worker` 59.3 s (20), `change-loop-remote-jira` 48.1 s (20). Largest 76.8 s. Proof: `proof/parts/<part>.log`, `proof/parts/summary.txt` | pass |
| AC-2 | `same-tests-per-file`: `change-loop-compozy.test.mjs` | Sorted test names of the base log against those of the logs of its three parts (`compozy`, `-record`, `-triage`), re-run with the `names.awk` of the proof: base 219, parts 219 (151 + 30 + 38), `diff` empty. Proof: `proof/same-tests.txt`, `proof/base/change-loop-compozy.log` | pass |
| AC-2 | `same-tests-per-file`: `change-loop-declared.test.mjs` | Same comparison with `-declared-ends` and `-declared-rounds`: base 74, parts 74 (62 + 12), `diff` empty. Proof: `proof/same-tests.txt`, `proof/base/change-loop-declared.log` | pass |
| AC-2 | `same-tests-per-file`: `change-loop-remote-state.test.mjs` | Same comparison with `-remote-state-budget` and `-remote-state-locate`: base 243, parts 243 (165 + 78), `diff` empty. Proof: `proof/same-tests.txt`, `proof/base/change-loop-remote-state.log` | pass |
| AC-2 | `same-tests-per-file`: `change-loop-remote.test.mjs` | Same comparison with `-remote-worker` and `-remote-jira`: base 40, parts 40 (20 + 20), `diff` empty. Proof: `proof/same-tests.txt`, `proof/base/change-loop-remote.log` | pass |
| AC-3 | `map-names-the-parts`: the map, the stem tests and `delivery.live` name the parts, and `--own-files` passes | `scripts/test-map.json` read at `6c5e86a1`: no name of the three deleted files, 55 `slow` entries including the nine parts, the `direct` entry of `change-loop.mjs` lists the nine parts, each of the three new fixtures modules has a key with its parts. The `live` line of `openspec/config.yaml` names `change-loop-compozy`, `-declared-ends`, `-remote-state-budget` and `-remote-state-locate`. The old-name search at `6c5e86a1` gives 20 hits, all on header comment lines (lines 2 or 3 of test files, line 1 of two new fixtures modules, the latter a form H-3 prescribes and task 1.7's list of classes does not name). The evidence gate (row above) exited 0, with `test-suite`, `guard`, `deliver-check-archive-summary`, `status-line` and `change-state-stages` each `pass`. Proof: `proof/gate-own-files.txt`, `proof/old-names.txt`, `proof/live-readers.txt` | pass |
| AC-4 | `direct-pair-measured`: the pair measured, seconds and largest selected file recorded; above 180 s becomes a roadmap line | Head `9decde2e`, two probe worktrees started 2 s apart under the whole-suite lock, fake git, load 2.07 before and 8.84 after, both exit 0. probe-a (`change-loop.mjs`, the figure): `suite: 24 files, 1430 tests, 1430 pass, 0 fail, 142.1s, concurrency 10`, largest selected file `change-loop-compozy.test.mjs` 91.3 s. probe-b (`deliver-check.mjs`): `suite: 15 files, 1105 tests, 1105 pass, 0 fail, 133.2s, concurrency 10`, largest `delivery-models-rows.test.mjs` 108.6 s. 142.1 s is below 180 s, so no roadmap follow-up line is due, and rounded up it is 3 minutes, so the documented direct figure stays. Proof: `proof/gate-pair.txt` | pass |
| AC-5 | `no-behaviour-change`: no product script changes, no test renamed, removed or with a changed body | `bodies.mjs` of the proof re-run at `6c5e86a1` against `d71e7644`: blocks identical, 206 and 206 (compozy), 74 and 74 (declared), 148 and 148 (remote-state), 40 and 40 (remote). `git diff --name-only d71e7644 HEAD -- plugins scripts` lists 18 files, each a `*.test.mjs`, a `*-fixtures.mjs` or `scripts/test-map.json`. Test names equal per original (AC-2). Both whole-suite runs at `9decde2e` exit 0 with 87 files and 5134 tests, 0 fail, 4 skipped (table below). Proof: `proof/same-bodies.txt`, `proof/same-tests.txt`, `proof/whole-default-env.txt`, `proof/whole-leaked-env.txt` | pass |

### Whole suite, base against branch

One run per column, fake git, `node scripts/test-suite.mjs`, concurrency 10. The base run was asked by the
coordinator and used the same command and environment as the branch's default-environment run, in a scratch worktree.

| Figure | Base `d71e7644`, default environment | Branch `9decde2e`, default environment | Branch `9decde2e`, developer settings left set |
| --- | --- | --- | --- |
| Test files | 82 | 87 | 87 |
| Tests | 5134 | 5134 | 5134 |
| Pass | 5130 | 5130 | 5130 |
| Fail | 0 | 0 | 0 |
| Skipped | 4 | 4 | 4 |
| Files with status `pass` | 82 | 87 | 87 |
| Seconds (`suite:` line) | 433.5 (7:14) | 453.5 (7:34) | 426.3 (7:06) |
| Exit | 0 | 0 | 0 |
| 1-minute load before and after | 5.05, 6.35 | 5.60, 5.98 | 5.98, 5.68 |
| Largest file | `delivery-train-after` 393.4 s | `delivery-train-after` 385.9 s | `delivery-train-after` 389.7 s |
| Proof | `proof/whole-base.txt` | `proof/whole-default-env.txt` | `proof/whole-leaked-env.txt` |

- The 4 skipped tests are the same on all three runs: the `compozy-loops <loop>: compozy loop validate accepts the raw
  template (skipped without a reachable daemon)` tests of `devkit-change`, `devkit-review`, `devkit-roadmap` and
  `devkit-train`, in `plugins/compozy/kit/scripts/loop-templates.test.mjs`. No test is `todo` or cancelled.
- The documented whole-suite figure moves from about 6 to about 8 minutes in `CONTRIBUTING.md` (line 48) and
  `docs/openspec-flow.md`. That growth is already present on the base (433.5 s, which rounds up to 8 minutes), so it
  came from round 33, before this change, and not from this split. The documents keep 8. One run per side does not
  separate the branch's two figures (453.5 s and 426.3 s) from the base's 433.5 s.
- The whole run's wall clock is not shortened here: its largest files are not among the split ones. In the base run
  the four original files took 207.5, 126.0, 104.9 and 115.4 s; in the branch's default-environment run the nine parts
  took between 48.1 and 76.2 s.

### Open items for the owner

- `CLAUDE.md` still states about 6 minutes for the whole suite. This change does not edit it; the coordinator carries
  the stale figure to the owner.
- No UI, API or deploy surface is touched; no proof of those kinds applies.
