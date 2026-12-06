<!-- devkit-stage evidence result=passed attempt=2 commit=d123f85dfaf7c336335a3367be8277afec756a89 -->
Commit: d123f85dfaf7c336335a3367be8277afec756a89

# Evidence

Change: `setup-pr-plan-only-seeds`. Re-run at the merge of `origin/main` (train 66, which edits
`deliver-check.mjs`) into the branch. Run on macOS, fake git, `env TMPDIR=/var/tmp/devkit-suite`,
`--concurrency=3`, no whole-suite lock held and 1-minute load under 8 at each start (7.70 at the start of the
`--own-files` run, 6.79 at the start of the file-alone run), `df -h /` showing 273Gi free.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 | `node scripts/test-suite.mjs --own-files --direct` | pass: phase 1 run on the earlier commit, saved in `proof/gate-direct.txt` (22 `selected` lines, every file `pass`); `suite: 22 files, 1815 tests, 1815 pass, 0 fail, 242.6s, concurrency 3`. Not re-run after the merge: the evidence gate below runs the wider selection at this commit |
| 1.2 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs` | pass: red run before the code, `proof/red-run.txt`: `suite: 1 files, 116 tests, 113 pass, 3 fail, 24.7s, concurrency 3`; the three failures are exactly the AC-1 seeds tests (default roadmap, named roadmap, `--json`), each on the missing sentence, as 1.2 asks |
| 1.3 | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs` | pass: green run of the file alone, re-run at this commit, `proof/green-file-alone.txt`: `suite: 1 files, 116 tests, 116 pass, 0 fail, 41.5s, concurrency 3`, exit 0, no `✖` line |
| 2.2 | `node scripts/test-suite.mjs --own-files` | pass: re-run at this commit, `proof/gate-own-files.txt` holds the 63 `selected` lines (63 `pass` file lines in the run, none `fail`, `FAIL` or `LEFT`) and `suite: 63 files, 4353 tests, 4353 pass, 0 fail, 1204.3s, concurrency 3`, exit 0; `selected plugins/openspec/hooks/deliver-check-cli.test.mjs by plugins/openspec/hooks/deliver-check-cli.test.mjs, plugins/openspec/hooks/deliver-check.mjs` is among them (`pass 30.1s`) |
| 2.2 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` holds this part; also run here at this commit for the language check: `all checks passed`, exit 0) |
| 2.2 | `openspec validate setup-pr-plan-only-seeds --type change --strict` | pass: re-run at this commit, `Change 'setup-pr-plan-only-seeds' is valid`, exit 0 |

### Acceptance criteria

| Id | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | Two or more plan-only changes that are open roadmap lines still fail with exit 1, today's text plus the seeds sentence, in the `fail:` line and in `error` of `--json` | Real run re-done at this commit on real git in a scratch repository (`proof/real-run-seeds.txt`, scratch script kept in the session scratchpad): `deliver-check --ci` printed `fail: this PR delivers no change: seed-a, seed-b hold only a plan (no ticked task in tasks.md); these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone is refused: add them to the pull request of a change that delivers`, `exit 1`; the `--json` run in the same file has `"pass":false` and the same text in `error`, `exit 1`. Tests `setup-pr-plan-only-seeds AC-1` (default roadmap, named roadmap, `--json` error equals the fail line) pass in `proof/green-file-alone.txt` and failed in `proof/red-run.txt` before the code | pass |
| AC-2 | Any other PR that delivers no change fails with today's text, byte for byte (no roadmap line, ticked line, a mix); the existing test is unchanged | Real mix run re-done at this commit (`proof/real-run-mix.txt`): with the line of `seed-b` removed from the roadmap, `fail: this PR delivers no change: seed-a, seed-b hold only a plan (no ticked task in tasks.md)`, `exit 1`, no sentence; `--json` `error` is the same text. Tests `AC-2 no roadmap line`, `AC-2 mix`, `AC-2 ticked line` pass; the existing `field-fixes 3 reviews-check: several plan-only changes fail ...` test passes in the same run and was not edited | pass |
| AC-3 | `docs/openspec-flow.md` states the sentence, how to land seeds, and the setup-commit-before-ruleset note | Unchanged by the merge (`git diff --name-only origin/main...HEAD` still lists `docs/openspec-flow.md`); `python3 scripts/check.py` printed `all checks passed` at this commit (language check included). The earlier greps (`roadmap seeds` twice, no `move the plan-only folders to their own PR`, the `never past a ruleset that is on` error-table row) were not repeated in this refresh | pass |
| AC-4 | No other behaviour changes | `proof/scope.txt`: the change's own diff, `git diff --name-only origin/main...HEAD` (the merge brought other files from main, so a diff against the merge-base would list them too), lists outside the change folder only `docs/openspec-flow.md`, `plugins/openspec/hooks/deliver-check.mjs` and `plugins/openspec/hooks/deliver-check-cli.test.mjs`. Tests `AC-4 seed beside a delivered change` and `AC-4 one plan-only seed` pass; the rest of the 4353 tests of the `--own-files` run (63 files, including every `deliver-check-*` and `delivery-models-*` file selected) pass | pass |

## Outcome

No defect found. The `train head` hand-off was not named in the request, so no `train head` row was run.
