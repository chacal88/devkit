<!-- devkit-stage evidence result=passed attempt=1 commit=ee5b9aa4c5e6c98a2b113d3a83558d6c51555f33 -->
Commit: ee5b9aa4c5e6c98a2b113d3a83558d6c51555f33

# Evidence: devkit-skip-specs-upfront

## Verification

Verified at `ee5b9aa4`, attempt 1. The working tree was clean. No test file or suite was run in this verification (the machine slot is not this step's): the test rows read the conductor's runs, saved under `openspec/changes/devkit-skip-specs-upfront/proof/`. This step ran only cheap read-only commands: `cmp` of the two `devkit` schema copies (identical, exit 0), `grep -c "^- devkit-openspec: patch$"` and `grep -c "^## "` on `release.md` (1 and 1), `git diff --numstat origin/main` over `plugins/` and `openspec/schemas/` (2 added lines in each schema copy, 21 in `validate-type.test.mjs`, no deletions) and a `grep` of the proof folder for home paths (none).

The change touches three product files: `plugins/openspec/schemas/devkit/schema.yaml` (the sentence), `openspec/schemas/devkit/schema.yaml` (its byte-identical copy) and `plugins/openspec/hooks/validate-type.test.mjs` (test T-2). It is a pack-text and test change with no API, UI, worker or deploy surface; the proofs are the schema text as the CLI renders it and the test runs.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 phase gate | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct` line, 8 `selected` lines (change-loop-declared-ends, change-loop-declared-rounds, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations and validate-type, all under `plugins/openspec/hooks/`, each selected by `validate-type.test.mjs` or the `devkit` schema), `suite: 8 files, 594 tests, 594 pass, 0 fail, 105.4s, concurrency 3`, exit 0; in `proof/phase-gate-own-files-direct.txt` |
| 1.9 phase gate | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names it as a part and this change does not edit that key; the conductor's run is also saved: `proof/phase-gate-check.txt` reads `check.py exit: 0`) |
| 2.4 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the same 8 `selected` lines, `suite: 8 files, 594 tests, 594 pass, 0 fail, 97.3s, concurrency 3`, exit 0; in `proof/evidence-gate-own-files.txt`, run after the last merge of the base |
| 2.5 evidence gate | `python3 scripts/check.py` | train: proven by the train record (the conductor's run is also saved: `proof/evidence-gate-check.txt` reads `check.py exit: 0`) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | The `proposal` instruction of both `devkit` schema copies holds the sentence once, before its `Sections:` line | Pack copy and repository copy (the two variants): `proof/green.txt`, T-2 passes on both copies in `validate-type.test.mjs` (13 tests, 13 pass, 0 fail); T-2 checks, per copy, the sentence exactly once and before `Sections:`. `proof/instructions.txt`: `openspec instructions proposal --change devkit-skip-specs-upfront --schema devkit --json` exits 0, `schemaName: devkit`, the sentence at index 543 and `Sections:` at index 1139. `proof/scope.txt` and this step's `git diff --numstat`: 2 lines added in each copy, none removed, nothing else of `plugins/`, `scripts/`, the map, specs, flow or `devkit-lite` | pass |
| AC-2 | A test in `plugins/openspec/hooks/validate-type.test.mjs` fails when either copy lacks the sentence or has it after the Sections list | T-2 `devkit-skip-specs-upfront AC-1 AC-2 the devkit proposal instruction names skip_specs before its Sections list, in both copies`. Missing on the base: `proof/red.txt`, 1 test, 0 pass, 1 fail, assertion (b) on the pack copy (`holds the skip_specs sentence exactly once`), exit 1. `proof/mutations.txt`, each case 1 test, 0 pass, 1 fail, exit 1: case A sentence missing in the pack copy (`actual: 0, expected: 1`), case B missing in the repository copy (same, on `openspec/schemas/devkit/schema.yaml`), case C moved after the Sections list in the pack copy and case D in the repository copy (`the skip_specs sentence comes before the Sections list`, `actual: false`); then restored, 1 pass, exit 0. Present and in place: `proof/green.txt`, 13 of 13 pass | pass |
| AC-3 | `cmp` of the two `devkit` schema copies is identical | `proof/copies.txt`: `cmp` exit 0 and `diff` exit 0, nothing printed. This step: `cmp plugins/openspec/schemas/devkit/schema.yaml openspec/schemas/devkit/schema.yaml` exit 0 at `ee5b9aa4`. `proof/green.txt`: the flow-check copy-identity test, 1 test, 1 pass, 0 fail | pass |
| AC-4 | devkit-openspec gets a patch release | `release.md` holds `- devkit-openspec: patch` once under `packs:` and one `## ` title (this step's `grep -c`: 1 and 1; `proof/scope.txt`: `packs patch lines: 1`, `## titles: 1`); no version file or `CHANGELOG.md` is in the diff (`proof/scope.txt`). The row proves the release note; the bump itself is made by the release step at delivery | pass |

### Runs recorded

| Run | Result |
| --- | --- |
| T-2 red on the base (task 1.2), `proof/red.txt` | pass: red on the base as the plan expects (1 test, 0 pass, 1 fail, failing at assertion (b) on the pack copy, exit 1) |
| Green after the sentence and the copy (task 1.5), `proof/green.txt` | pass: `validate-type.test.mjs` 13 tests, 13 pass, 0 fail, T-1 and T-2 included; flow-check copy identity 1 test, 1 pass, 0 fail |
| Mutation cases A to D of T-2 (task 1.6), `proof/mutations.txt` | pass: each case red as the plan expects (A and B sentence missing, C and D sentence after the Sections list; 1 test, 0 pass, 1 fail each), restore green (1 pass) |
| Diff of the two schema copies (task 1.4), `proof/copies.txt` | pass: `cmp` exit 0, `diff` exit 0 and empty |
| The planner's view (task 1.7), `proof/instructions.txt` | pass: sentence at index 543, `Sections:` at index 1139 |
| Scope and release note (tasks 2.1, 2.2), `proof/scope.txt` | pass: the diff against the base holds the two schema copies and the test; one patch line and one title in `release.md` |
| Plan validation (task 2.3), `proof/validate.txt` | pass: `openspec validate devkit-skip-specs-upfront --type change --strict` valid, INFO `skip_specs` is set, exit 0 |

Defects found: none. Observation for the human: the two `python3 scripts/check.py` rows read `train:` because `devkit.delivery.train` on `origin/main` names it as a part and this change does not edit that key; the conductor ran it clean at both gates (`check.py exit: 0`).
