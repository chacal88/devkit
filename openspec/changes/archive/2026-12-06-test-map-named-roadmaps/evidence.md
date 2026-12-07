<!-- devkit-stage evidence result=passed attempt=2 commit=5d63b047cf882db47df719b90098114777244224 -->
Commit: 5d63b047cf882db47df719b90098114777244224

# Evidence

Change: `test-map-named-roadmaps` · Head verified: `5d63b047cf882db47df719b90098114777244224` · No pull
request exists yet. The proof files are under `openspec/changes/test-map-named-roadmaps/proof/`; this
verification ran no suite and read the files the implementation and the conductor saved.

Head history: the code commit is `4adef48d` (`scripts/test-map.json` and
`plugins/openspec/hooks/test-suite.test.mjs`); `0aa8ab8d` merges `origin/main` at `5cd90fd8` (train 66)
into it; `3eadcd9e` and `0c01980e` edit only files of this change; `5ec97de0` records review round 1 (PASS, four reviewers, `review.md` and `reviews/`); `5d63b047` merges `origin/main` at `60df7b2b` (train 67) again. `git diff --stat origin/main HEAD -- scripts plugins`
names only those two files (93 insertions, 2 deletions). The runs of the two phase gates (`gate-1.txt`,
`gate-2.txt`), the red/green runs and the roadmap-named measures were made on the plan base `20996c7b`
with the working tree's edits, before the merge; the probe files and `gate-final.txt` were made after
the merge (`gate-final.txt` at 11:12, the merge at 11:07), so that evidence gate proved the code merged at `0aa8ab8d`; `gate-final-merge2.txt` proves the code merged at `5d63b047`, the head verified.
Every run was made on the fake git with `TMPDIR=/var/tmp` and `--concurrency=3` on a machine of 8 cores.
The final gate file carries no `# exit` line; its last two lines are the `suite:` line and
`all checks passed`.

## Verification

### Gates

`openspec/config.yaml` on `origin/main` sets `devkit.delivery.train` to
`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`; this change does not edit
that key, so `python3 scripts/check.py` is a train part. The two selective parts are not train parts, so
each has its own `pass` row. The gate files ran the selective part with `--concurrency=3` added, as the
plan's run rules say; the selection and the result are the part's.

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-1.txt`, exit 0; `tier: direct (the phase gates; the full --own-files runs at the evidence gate)`; `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`, `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `suite: 4 files, 362 tests, 362 pass, 0 fail, 73.6s, concurrency 3` |
| 1.9 | `python3 scripts/check.py` | train: proven by the train record (the gate file prints `all checks passed`, exit 0) |
| 2.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-2.txt`, exit 0; the same `tier:` line and the same four `selected` lines as gate 1.9 (no `roadmap-named.test.mjs` line: it stays in `slow`, see AC-3); `suite: 4 files, 363 tests, 363 pass, 0 fail, 70.9s, concurrency 3` |
| 2.9 | `python3 scripts/check.py` | train: proven by the train record (the gate file prints `all checks passed`, exit 0) |
| 3.9 | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-final.txt`, after the merge `0aa8ab8d`; `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`, `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `suite: 4 files, 395 tests, 395 pass, 0 fail, 85.5s, concurrency 3`; no `selected the whole suite` line |
| 3.9 | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-final-merge2.txt`, taken again after the merge `5d63b047` of `origin/main` (train 67; its merge changes no file of this change, and among test files it changes `roadmap-named.test.mjs` by 7 lines and `guard.test.mjs`, one of the four selected files, by 20 lines, which this run covers); load 7.97 on 8 cores; `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`, `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`, `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `suite: 4 files, 397 tests, 397 pass, 0 fail, 110.3s, concurrency 3`; `all checks passed` |
| 3.9 | `python3 scripts/check.py` | train: proven by the train record (the gate file prints `all checks passed` after the `suite:` line) |
| 3.1 | probe, `GITHUB_BASE_REF=probe-base node scripts/test-suite.mjs --own-files` in a scratch clone whose one commit touches only `plugins/openspec/skills/devkit/templates/config.yaml` | pass: `proof/probe-own-files.txt`, exit 0; the diff line names only that path; the four lines `selected <reader> by plugins/openspec/skills/devkit/templates/config.yaml` for `plugins/openspec/hooks/deliver-check-cli.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/skills/devkit/scripts/github-setup.test.mjs`, `plugins/openspec/skills/devkit/scripts/setup-block.test.mjs`; `suite: 4 files, 400 tests, 400 pass, 0 fail, 107.8s, concurrency 3` |
| 3.1 | probe, the same with `--own-files --direct` | pass: `proof/probe-own-files-direct.txt`, exit 0; `tier: direct (the phase gates; the full --own-files runs at the evidence gate)` and the same four `selected` lines; `suite: 4 files, 400 tests, 400 pass, 0 fail, 105.5s, concurrency 3` |
| 3.2 | `openspec validate test-map-named-roadmaps --type change --strict` | pass: `Change 'test-map-named-roadmaps' is valid`, exit 0 (`proof/validate.txt`) |

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `selectTests` for the template path gives `kind: files` with exactly the four readers, in the full and the direct tier, never `kind: whole` | The new test `test-map-named-roadmaps AC-1 AC-4 the devkit template selects exactly its four readers in the full and the direct tier, never the whole suite` failed before the map edit and passed after it: `proof/red-1.txt` (2 tests, 0 pass, 2 fail, exit 1) and `proof/green-1.txt` (2 tests, 2 pass, exit 0); it passes again in `proof/gate-final.txt` after the merge. `git diff origin/main -- scripts/test-map.json` adds the key `plugins/openspec/skills/devkit/templates/config.yaml` to `files` and to `direct`, each with the four tests. | pass |
| AC-2 | `scripts/test-map.json` passes `mapProblems` (M1 to M8) with the new entries | `fast-suite AC-8 the repository's map gives each hook script its direct entry` passes in `proof/green-1.txt` and `proof/green-2.txt`; `proof/test-suite-alone-1.txt` and `proof/test-suite-alone-2.txt` run `test-suite.test.mjs` alone, exit 0; the three gates select and pass that file; the map's diff shows both lists sorted, one test per line | pass |
| AC-3 | `roadmap-named.test.mjs` is placed by its measured time alone: 120 s or less leaves `slow`; above that it stays, and a test pins the placement | The measures: the first, `proof/roadmap-named-alone.txt`, 303.9 s at concurrency 6 with the load at 19 to 27 on 8 cores, did not count (the load was above the core count). `proof/roadmap-named-alone-idle.txt` (172.8 s, 283 tests, 283 pass, concurrency 3; load 6.77 before, 4.39 after, no other suite running after) is the retake counted; `proof/roadmap-named-alone-idle-retaken-1.txt` (212.4 s, load 6.93 before and 8.58 after, other suites running) is a second retake that confirms it; both are above 120 s, so the branch is STAY: the file stays in `slow` and `scripts/test-map.json` has no edit for it. The pin `test-map-named-roadmaps AC-3 roadmap-named.test.mjs sits in the tier its measure alone gives` passes in `proof/red-2.txt` and `proof/green-2.txt` (2 tests, 2 pass, exit 0; STAY writes no map edit) and is in the file `gate-2.txt` and `gate-final.txt` select. | pass |
| AC-4 | `--own-files` and `--own-files --direct` on a change touching only the template select the four tests and no more | `proof/probe-own-files.txt` and `proof/probe-own-files-direct.txt`: a scratch clone with one commit that touches only the template; each run prints exactly the four `selected ... by plugins/openspec/skills/devkit/templates/config.yaml` lines, no `selected the whole suite` line, `suite: 4 files, 400 tests, 400 pass, 0 fail`, exit 0. Before the change the template had no key and rule S7 selected the whole suite. | pass |
