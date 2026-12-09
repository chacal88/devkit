<!-- devkit-stage evidence result=passed attempt=1 commit=7a955928bedc1ddcbb87cfc6a82578853ebdcd1d -->
Commit: 7a955928bedc1ddcbb87cfc6a82578853ebdcd1d

# Evidence

Change: `review-round-agents-path-input-helper`. Proof files are under `openspec/changes/review-round-agents-path-input-helper/proof/`. Every suite run below used `TMPDIR=/var/tmp/ds` (with `--concurrency=3`); the `tasks.md` text says `/var/tmp/devkit-suite`, which is too long for the suite's self-tests. This verification ran no suite; it read the proof files and re-ran only the cheap scope checks.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: run with `TMPDIR=/var/tmp/ds` (not `/var/tmp/devkit-suite`); `phase-1-gate-direct.txt` holds `tier: direct` and 14 `selected` lines (the `review-round.test.mjs` file among them, selected by the four changed files); `suite: 14 files, 1331 tests, 1331 pass, 0 fail, 92.4s, concurrency 3`; exit 0 |
| 1.7 | `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs plugins/openspec/hooks/validate-type.test.mjs` | pass: green run of the two named files with `TMPDIR=/var/tmp/ds` (not `/var/tmp/devkit-suite`); `green.txt`: `suite: 2 files, 163 tests, 163 pass, 0 fail, 13.0s, concurrency 3`, exit 0 |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/ds` (not `/var/tmp/devkit-suite`); `evidence-gate-own-files.txt` holds 14 `selected` lines (the same 14 files as the direct tier); `suite: 14 files, 1331 tests, 1331 pass, 0 fail, 92.6s, concurrency 3`; exit 0 |
| 2.4 | `python3 scripts/check.py` | pass: `evidence-check.txt`: `all checks passed`, exit 0 |

### Red, mutation and real-run rows

| Step | Proof | Result |
| --- | --- | --- |
| 1.x red | `proof/red.txt` | pass: red as the plan expects: before `inputs` existed the 7 `review-round-agents-path-input-helper` tests failed (`suite: 1 files, 7 tests, 0 pass, 7 fail`; errors such as `expected one of stage1, verify, outcomes, consolidate, check-file, tree, owner, got inputs`), exit 1 |
| mutation: write dropped | `proof/mutation-no-write.txt` | pass: red as the plan expects: with the `writeFileSync` of the inputs dropped, `suite: 1 files, 7 tests, 2 pass, 5 fail`; the AC-1, AC-2, AC-3, AC-4 and AC-7 tests fail, the AC-5 (refusals, writes nothing) and AC-6 (SKILL text) tests still pass; exit 1 |
| mutation: mirror dropped | `proof/mutation-no-mirror.txt` | pass: red as the plan expects: with a missing stage-1 answer refused before any write, `suite: 1 files, 7 tests, 6 pass, 1 fail`; only the AC-7 test fails; exit 1. The restore check after the mutation: `suite: 1 files, 7 tests, 7 pass, 0 fail`, exit 0 (7/7) |
| 2.1 real run | `proof/real-run-inputs.txt` | pass: scratch round with two real stage-1 reviewers and two real stage-3 writers, each handed its `promptFile`. V: `inputs` verify exit 0, only `inputs/verify.json` added, `verify` on it identical to the hand-built input (`cmp`), `verify jobs: 0 failed: []`. O: `inputs` outcomes exit 0, `inputs/outcomes.json` added, `outcomes` on it identical to hand-built (`cmp`). F: `inputs` finish exit 0 added `check-file-code-quality-reviewer.json`, `check-file-test-coverage-reviewer.json` and `consolidate.json`; after the writers, `check-file` printed `{"ok":true}` with exit 0 for both reviewers; `consolidate` exit 0, `consensus: PASS`, text starts `# Review: review-round-agents-path-input-helper, round 1`. R (answer copy without `test-coverage-reviewer.json`): `inputs` exit 0, one stderr line `review inputs warning: no stage-1 answer file for test-coverage-reviewer ...`; the written verify identical to hand-built (`cmp`); `failed` holds `test-coverage-reviewer` as `review stage failed: test-coverage-reviewer review`. Refusal: `inputs` with `stage: "write"` exit 3, stderr `review input invalid: stage must be verify, outcomes or finish`, `inputs/` unchanged |
| 2.2 scope | `proof/scope.txt`, re-run now | pass: `git diff --name-only origin/main -- plugins/ docs/ scripts/ openspec/specs/` listed exactly `docs/openspec-flow.md`, `plugins/core/skills/review-change/SKILL.md`, `plugins/core/skills/review-change/scripts/review-round.mjs`, `plugins/core/skills/review-change/scripts/review-round.test.mjs`; `openspec validate review-round-agents-path-input-helper --type change --strict` printed `Change 'review-round-agents-path-input-helper' is valid`, exit 0 |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `inputs` verify writes `inputs/verify.json`; `verify` on it equals the hand-built input | `real-run-inputs.txt` V: file written, `cmp` identical; the AC-1 test passes in `green.txt` (163/163) and fails in the red and no-write runs | pass |
| AC-2 | `inputs` outcomes writes `inputs/outcomes.json`; `outcomes` on it equals the hand-built input | `real-run-inputs.txt` O: `cmp` identical; the AC-2 test passes in `green.txt`, fails in the red and no-write runs | pass |
| AC-3 | finish writes one `check-file-<reviewer>.json` per passed reviewer; `check-file` accepts the writer's verdict and refuses a mismatching one | `real-run-inputs.txt` F: both files written, `check-file` `{"ok":true}` exit 0 for both real writers' verdict files; the AC-3 test passes in `green.txt` and fails in the red and no-write runs. The refusal of a mismatching verdict is covered only by that test's name and result; the real run shows no refusal case | pass |
| AC-4 | finish writes `inputs/consolidate.json`; `consolidate` on it equals the hand-built text | `real-run-inputs.txt` F: `consolidate` exit 0, text starts `# Review: review-round-agents-path-input-helper, round 1`. The real-run file shows no `cmp` of this output against a hand-built input; that comparison rests on the AC-4 test (passes in `green.txt`, fails in the red and no-write runs) | pass |
| AC-5 | unknown `stage` and relative `answerDir` each refused with exit 3 and no file written | `real-run-inputs.txt`: `stage: "write"` exit 3, `inputs/` unchanged; the AC-5 test (unknown stage and bad `answerDir`, writes nothing) passes in `green.txt` and fails in the red run; it still passes under the no-write mutation, as expected for a no-write case | pass |
| AC-6 | `SKILL.md` names `inputs` and its three stages on the agents path; the pinning tests stay green | `scope.txt` lists `SKILL.md` as changed; the AC-6 text test passes in `mutation-no-write.txt`, `mutation-no-mirror.txt` and `green.txt`; `validate-type.test.mjs` (selected by `SKILL.md`) is in the 163/163 green run and in both gates (1331/1331) | pass |
| AC-7 | one answer absent: `inputs` exits 0, keeps the reviewer so the existing command reports it in `failed`, one stderr warning naming it | `real-run-inputs.txt` R: exit 0, one `review inputs warning:` line naming `test-coverage-reviewer`, `cmp` identical to hand-built, `failed` shows `review stage failed: test-coverage-reviewer review`; `mutation-no-mirror.txt`: only the AC-7 test fails with the mirror dropped | pass |
