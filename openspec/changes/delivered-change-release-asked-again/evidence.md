<!-- devkit-stage evidence result=passed attempt=1 commit=5c9240efd892002ff9cce10c368d6ce4d545a959 -->
Commit: 5c9240efd892002ff9cce10c368d6ce4d545a959

# Evidence: delivered-change-release-asked-again

## Verification

The test runs below were made by the conducting session and are kept under `proof/`. The verifier ran no
test: it read those files and ran only the four non-test checks. The gate and real-git runs were made on
`5b05abab`; `git diff --stat 5b05abab HEAD` lists files of this change's folder only.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| Phase gate, tasks 1.9, 2.19, 3.9 and 4.9 | `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `suite: 73 files, 5103 tests, 5099 pass, 0 fail, 1058.3s, concurrency 3`; run on `5b05abab` with `origin/main` `9a7d7a6d` merged; the 73 `selected` lines and the `suite:` line are in `proof/gate-direct.txt` |
| Evidence gate, task 5.19 | `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 92 files, 5932 tests, 5928 pass, 0 fail, 1491.8s, concurrency 3`; run on `5b05abab`; the 92 `selected` lines and the `suite:` line are in `proof/gate-full.txt` |

### Earlier phase gate runs

None of these stands for a gate row. The two red runs have no file under `proof/`: their numbers and causes
are the conducting session's report.

| Run | What it showed | State |
| --- | --- | --- |
| First `--own-files --direct` run | Three real failures: `scripts/test-map.json` missed an importer; the header comment of `change-loop.mjs` pushed `devkit-stop` past line 30; `flow-check` needs `<!-- devkit-stage` in the `review` row of `ship-change`. All fixed; the files run again, 629 of 629 pass | superseded: red, then fixed |
| Second `--own-files --direct` run | 4952 tests, 4947 pass, 1 failure: a new test pinned the exact sentence of the review row. Fixed; run again, 400 of 400 pass | superseded: red, then fixed |
| Run on `4769b904`, before the last base merge | `suite: 70 files, 4961 tests, 4957 pass, 0 fail, 926.2s, concurrency 3`; its 70 `selected` lines are in `proof/gate-direct.txt` as committed in `9be9513f` | superseded: green, the base moved after it |

### Other checks of the plan

| Task | Command or check | Result |
| --- | --- | --- |
| 5.1 real git | `env TMPDIR=/var/tmp/dl DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3` on the four release test files of task 5.1 | pass: `suite: 4 files, 163 tests, 163 pass, 0 fail, 306.6s, concurrency 3` (`proof/real-git-ac1.txt`) |
| Touched test files alone | each of the 13 test files the change touches, `--concurrency=1`, on `5b05abab` | pass: 13 of 13 exit 0 (`proof/touched-alone.txt`) |
| 5.5 base merge | `origin/main` `9a7d7a6d` merged in `14ec0dd1`; `merge-check.json` | pass: `result: green` on `14ec0dd1`. The local `origin/main` is now `f87627a4` (train 140), so it is not an ancestor of `HEAD`; the coordinator said not to merge its archive commits |
| 5.6 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0; 21 agents up to date, 28 files match `kit-manifest.json` |
| 5.7 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 |
| 5.8 | `python3 scripts/check.py` | pass: exit 0, all checks passed |
| 5.9 | `openspec validate delivered-change-release-asked-again --type change --strict` | pass: exit 0, the change is valid |

After the merge of train 139, `specs-strict.test.mjs` was 7 of 8: two modified requirements were over 500
characters. They were shortened (`d87a5e70`, `cd0058ac`) and the file was then 8 of 8. Those two numbers are
the conducting session's report, with no file under `proof/`. The evidence gate selects that file
(`proof/gate-full.txt`) and has 0 failures.

### Red runs and mutations

The red runs hold the new tests on the code without the fix. Each mutation was undone by editing it back, and
the run after the undo was green.

| Proof | What it shows | Result |
| --- | --- | --- |
| `proof/red-ac1.txt` | Red on the base: state, both row N6 tests, both row N5 tests, rows N1 to N4, parity. Green on the base: the two negatives, merge setup and delivery row | pass: the delivery row test was expected red and is green on the base, so it is proven by the mutation below |
| `proof/mutation-ac1.txt` | Merge base read as the tip: 2 red. Delivered return removed: 7 red | pass: after the undo 11 pass, 0 fail |
| `proof/mutation-delivery-row.txt` | `deliveryRow` reading a release state with no rule as noted: the delivery row test turns red | pass: after the undo 11 pass, 0 fail |
| `proof/red-ac2-5.txt` | Red on the base: the `open-pr` and `push` slice briefs, the four `two-prs` steps, the rows test, the criteria-file test. Green on the base: the negatives and the tests of unchanged text | pass: red on the base as the plan expects |
| `proof/mutation-ac4.txt` | A second unscoped sentence in the `open-pr`, `push` row: 1 red. `open-archive-pr` added to the pull-request steps: the two brief tests turn red | pass: the classification test stays green in the second mutation, unlike what task 2.11 expected: it pins the set of commit-agent steps, which that edit does not change |
| `proof/red-ac6.txt` | Seven red on the base: the six new review-header tests and the exported-names test | pass: red on the base as the plan expects |
| `proof/red-ac7.txt` | Red on the base: the new accept-decisions tests except delivery, and every updated call that passes the new flag. Green on the base: delivery and the CompozyOS run-step tests | pass: red on the base as the plan expects |
| `proof/mutation-ac7.txt` | `decide` ignoring the left-proposed lines: 1 red. The delegate branch writing records accepted: 3 red | pass: after the undo 32 pass, 0 fail |

### Acceptance criteria

The tests named are in the green runs above. R1 to R15 are in `proof/real-runs.md`; they ran in scratch
repositories with a stub `gh`, not against GitHub.

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | A release note already on the base asks for no release and no note; a note not on the base is asked as today | Delivered change: tests of the recorded state, row N6 in `merge`, `pr` and `two-prs`, row N5 behind and in conflict, rows N1 to N4 (pack file with no bump, hand-edited release line, unlanded citation), merge setup and delivery row, plus the parity test against the guard's merge rule. Note not on the base: note on the tip only, and no `origin/<base>`. Red run, mutations and real git as above. Limits: no real run of the loop outside test fixtures; the merge setup test is green on the base by design, so it pins the reading of the new state and shows no change of behaviour; a note on the tip of the base only (squash merge) is still asked to assign, as the plan declares (D-3) | pass |
| AC-2 | The project loop's `open-pr` and `push` briefs say the slice is not ready when the agent returns | One test per brief and a negative on the other hand-offs; red on the base. Real agent runs R1 (`open-pr`) and R2 (`push`): the brief held the sentence and neither reply claimed readiness | pass |
| AC-3 | The four `two-prs` hand-offs say only an end of `change-loop.mjs next` says where the change stands; the steps that open a pull request ask for each criterion id | Tests of the four briefs and of the `ship-change` rows; red on the base. Real runs: R3 `open-prs` through a session (both bodies carry the three ids, the session called neither ready), R4 `open-test-pr`, R5 `move-test-pr` (ids and `Replaces #13.`), R6 `push-support` (push only). R4 to R6 are agent runs, not a conducting session. In R5 the reply described the base pull request's branches wrongly; no call touched it | pass |
| AC-4 | Every other commit-agent step gets no "not ready" sentence, and every `AC-<n>` sentence of the `open-pr`, `push` row is scoped to opening | The negatives of the brief tests over every other commit-agent step, the test that pins the set of nine steps, and the row test that filters every sentence naming the ids; both mutations of `proof/mutation-ac4.txt` turn a test red. The set test alone does not catch a step added to the pull-request set; the brief tests do | pass |
| AC-5 | The commit agent takes the criteria from the file the schema keeps them in | Test of the agent's text in both places, red on the base; generated copies checked by `gen-agents.mjs --check`. Real runs: R7 `devkit-lite` (three ids from `requirements.md`, `proposal.md` listing one), R8 `devkit` (three from `proposal.md`, `requirements.md` listing one) | pass |
| AC-6 | A review round leaves `review.md` with the review stage header on line 1, on both paths | Six tests, red on the base: PASS, FAIL, existing header, no header, malformed, empty file, refusals, the skill text, and `parseStageHeader` reading what the command writes from a Workflow-shaped `reviewMd` and from `consolidate` text. R9: the command for both inputs, read by `flow-check`. R10: a session on the `agents` path. Proven only partly for the Workflow path: the command is exercised with a Workflow-shaped result, but no session ran that path for real | pass |
| AC-7 | The owner's typed approval or quoted words accept a record; a delegation or standing answer leaves it proposed and notes it; a proposed record holds no delivery; the owner can accept later | Owner typed: test and R11. Delegation and standing answer: tests and R12 (record stays proposed, the two lines in `approval.md`, the loop offers `implement`). Delivery not held: its test, green on the base by design; no run reached a real delivery. Loop offer and both command forms: tests and mutations. Later acceptance: tests and R13 (active, archived, numbered, and each refusal). CompozyOS: test and R14. R15, added after the plan's runs: a session on the owner's typed words followed the `Owner gates` instruction of the `devkit` skill, ran `accept-decisions` with `--approved-by owner --words`, the record was accepted with those words and the date, and `approval.md` was unchanged. Limits: R15 did not run the variant with words quoted by a coordinator, and it committed nothing (default branch), so shipping the edit was not exercised; no test reads the skill sentence | pass |

### Observations of the real runs

- The first attempt of R2 is not counted: its scratch state had a stale review. The state was rebuilt and the
  case run again.
- The first pass of R11 and R12 used a scratch config with no `ship:` entry and ended `waiting-by-hand`; the
  config was completed and the three runs repeated.
