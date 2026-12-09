<!-- devkit-stage evidence result=passed attempt=1 commit=543a9f9ffd8a01d407ef18830db4a1080751a054 -->
Commit: 543a9f9ffd8a01d407ef18830db4a1080751a054

# Evidence: lite-skip-specs-upfront

## Verification

Verified at `543a9f9f`, attempt 1. The working tree was clean. No test file or suite was run in this verification (the machine slot is not this step's): the test rows below read the conductor's runs, saved under `openspec/changes/lite-skip-specs-upfront/proof/`. This step ran only `openspec validate lite-skip-specs-upfront --type change --strict` (valid; INFO: `skip_specs` is set in `.openspec.yaml`, zero deltas accepted), `python3 scripts/check.py` (`all checks passed`, exit 0), `cmp` of the two schema copies (identical, exit 0) and `git diff --name-only origin/main`.

The change touches three product files: `plugins/openspec/schemas/devkit-lite/schema.yaml` (the sentence), `openspec/schemas/devkit-lite/schema.yaml` (its byte-identical copy) and `plugins/openspec/hooks/validate-type.test.mjs` (test T-1). It is a pack-text and test change with no API, UI, worker or deploy surface; the proofs are the schema text as the CLI renders it and the test runs.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct` line, 8 `selected` lines (change-loop-declared-ends, change-loop-declared-rounds, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations and validate-type, all under `plugins/openspec/hooks/`, each selected by the lite schema or `validate-type.test.mjs`), `suite: 8 files, 593 tests, 593 pass, 0 fail, 111.3s, concurrency 3`, exit 0; in `proof/phase-gate-own-files-direct.txt` |
| 1.8 phase gate | `python3 scripts/check.py` | train: proven by the train record (this step also ran it at `543a9f9f`: `all checks passed`, exit 0; the phase-gate proof file ends `all checks passed`, `check exit 0`) |
| 2.4 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the same 8 `selected` lines, `suite: 8 files, 593 tests, 593 pass, 0 fail, 107.4s, concurrency 3`, exit 0; in `proof/evidence-gate-own-files.txt`, run after the last merge of the base |
| 2.4 evidence gate | `python3 scripts/check.py` | train: proven by the train record (this step also ran it: `all checks passed`, exit 0; the evidence-gate proof file ends `all checks passed`, `check exit 0`) |
| merge check | `merge-check.json` | pass: `result` green, against the merge of the base at `80cef2ed` (an ancestor of `543a9f9f`), recorded at 2026-12-09T03:40:34Z |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The `proposal` instruction of the `devkit-lite` schema names `skip_specs: true` before its Sections list, saying that a change whose requirements settle no new spec requirement sets it in the change's `.openspec.yaml` and writes no capability | `proof/instructions.txt`: `openspec instructions proposal --change lite-skip-specs-upfront --json` exits 0; in the rendered instruction the sentence starts at index 543 and `Sections:` at index 812, so the sentence is before the list. `proof/scope.txt`: the diff against the base holds the two schema copies and the test, nothing else of `plugins/`, `scripts/`, the map, specs, flow or versions. This step: `cmp` of the pack copy and `openspec/schemas/devkit-lite/schema.yaml` is identical; the flow-check copy-identity test is 1/1 pass in `proof/green.txt` | pass |
| AC-2 | A test in `plugins/openspec/hooks/validate-type.test.mjs` fails when that sentence is missing or placed after the Sections list | T-1 `lite-skip-specs-upfront AC-1 AC-2 the devkit-lite proposal instruction names skip_specs before its Sections list`. Missing: `proof/red.txt`, on the base: 1 test, 0 pass, 1 fail, failing at assertion (b) (`holds the skip_specs sentence exactly once`, `0 !== 1`). Placed after the list: `proof/mutation-after-sections.txt`, the sentence moved after the Impact bullet: 1 test, 0 pass, 1 fail, `the skip_specs sentence comes before the Sections list`; then restored (`cmp: identical`) and green, 1 pass, 0 fail. Present and in place: `proof/green.txt`, whole file 12 tests, 12 pass, 0 fail | pass |

### Runs recorded

| Run | Result |
| --- | --- |
| T-1 red on the base (task 1.2), `proof/red.txt` | pass: red on the base as the plan expects (1 test, 0 pass, 1 fail, failing at assertion (b)) |
| Green after the sentence and the copy (task 1.5), `proof/green.txt` | pass: `validate-type.test.mjs` 12 tests, 12 pass, 0 fail, T-1 included; flow-check copy identity 1 test, 1 pass, 0 fail |
| Mutation of the order assertion (task 1.6), `proof/mutation-after-sections.txt` | pass: red as the plan expects with the sentence after the Sections list (1 test, 0 pass, 1 fail), restore checked by `cmp` (identical), green again (1 pass) |
| The planner's view (task 1.7), `proof/instructions.txt` | pass: sentence at index 543, `Sections:` at index 812 |
| Plan validation (task 2.3), `proof/validate.txt`, repeated by this step | pass: `openspec validate lite-skip-specs-upfront --type change --strict` is valid, exit 0 |

Defects found: none. Observation for the human: the rows for `python3 scripts/check.py` read `train:` because `devkit.delivery.train` on the base names it as a part and this change does not edit that key; the check was run clean anyway at this commit.
