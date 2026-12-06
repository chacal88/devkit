<!-- devkit-stage evidence result=passed attempt=1 commit=adbc51092ea13f33da7ac688997f11d7bd81a190 -->
Commit: adbc51092ea13f33da7ac688997f11d7bd81a190

# Evidence

Change: `setup-pr-plan-only-seeds`. Run on macOS, fake git, `env TMPDIR=/var/tmp/devkit-suite`,
`--concurrency=3`, no whole-suite lock held and 1-minute load under 8 at each start, `df -h /` showing
273Gi free.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 | `node scripts/test-suite.mjs --own-files --direct` | pass: phase 1 run, saved in `proof/gate-direct.txt` (22 `selected` lines, every file `pass`); `suite: 22 files, 1815 tests, 1815 pass, 0 fail, 242.6s, concurrency 3` |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs` | pass: red run before the code, `proof/red-run.txt`: `suite: 1 files, 116 tests, 113 pass, 3 fail, 24.7s, concurrency 3`; the three failures are exactly the AC-1 seeds tests (default roadmap, named roadmap, `--json`), each on the missing sentence, as 1.2 asks |
| 1.3 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs` | pass: green run of the file alone, re-run at this commit, `proof/green-file-alone.txt`: `suite: 1 files, 116 tests, 116 pass, 0 fail, 27.1s, concurrency 3`, exit 0, no `✖` line |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: `proof/gate-own-files.txt` holds the 63 `selected` lines (every one followed by a `pass` file line, none `FAIL` or `LEFT`) and `suite: 63 files, 4313 tests, 4313 pass, 0 fail, 1281.5s, concurrency 3`, exit 0; `selected plugins/openspec/hooks/deliver-check-cli.test.mjs by plugins/openspec/hooks/deliver-check-cli.test.mjs, plugins/openspec/hooks/deliver-check.mjs` is among them |
| 2.2 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` holds this part; also run here for the language check: `all checks passed`, exit 0) |
| 2.2 | `openspec validate setup-pr-plan-only-seeds --type change --strict` | pass: `Change 'setup-pr-plan-only-seeds' is valid`, exit 0 |

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | Two or more plan-only changes that are open roadmap lines still fail with exit 1, today's text plus the seeds sentence, in the `fail:` line and in `error` of `--json` | Real run on real git in a scratch repository (`proof/real-run-seeds.txt`): `deliver-check --ci` printed `fail: this PR delivers no change: seed-a, seed-b hold only a plan (no ticked task in tasks.md); these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone is refused: add them to the pull request of a change that delivers`, `exit 1`; the `--json` run is in the same file. Tests `setup-pr-plan-only-seeds AC-1` (default roadmap, named roadmap, `--json` error equals the fail line) pass in `proof/green-file-alone.txt` and failed in `proof/red-run.txt` before the code | pass |
| AC-2 | Any other PR that delivers no change fails with today's text, byte for byte (no roadmap line, ticked line, a mix); the existing test is unchanged | Real mix run (`proof/real-run-mix.txt`): with the line of `seed-b` removed, `fail: this PR delivers no change: seed-a, seed-b hold only a plan (no ticked task in tasks.md)`, `exit 1`, no sentence. Tests `AC-2 no roadmap line`, `AC-2 mix`, `AC-2 ticked line` pass; the existing `field-fixes 3 reviews-check: several plan-only changes fail ...` test pass in the same run and was not edited (task 1.1 check) | pass |
| AC-3 | `docs/openspec-flow.md` states the sentence, how to land seeds, and the setup-commit-before-ruleset note | `grep -c "roadmap seeds" docs/openspec-flow.md` printed 2; `grep -c "move the plan-only folders to their own PR"` printed 0; `grep -n "never past a ruleset that is on"` found the error-table row (line 815); `python3 scripts/check.py` printed `all checks passed` (language check included) | pass |
| AC-4 | No other behaviour changes | `proof/scope.txt`: `git diff --name-only` against the merge-base `a2dc26d0` lists only `docs/openspec-flow.md`, `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/deliver-check-cli.test.mjs` and files under `openspec/changes/setup-pr-plan-only-seeds/`; the tree was clean. Tests `AC-4 seed beside a delivered change` and `AC-4 one plan-only seed` pass; the other 4305 tests of the `--own-files` run (63 files, including every `deliver-check-*` and `delivery-models-*` file) pass | pass |

## Outcome

No defect found. The `train head` hand-off was not named in the request, so no `train head` row was run.
