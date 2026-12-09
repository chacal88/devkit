<!-- devkit-stage tasks result=passed attempt=1 commit=9ecaa6420ece2913c38c55a6c2cb1281a9cf00ed -->
# Tasks

Change: `lite-skip-specs-upfront` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`9ecaa642`, cut from `origin/main` at `3784d582` (train 105). Script: `devkit-lite` (no `design.md`: the how
is H-1 to H-4 below). No spec delta: no spec states the instruction's text, and the change's `.openspec.yaml`
sets `skip_specs: true`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the sentence.** In `plugins/openspec/schemas/devkit-lite/schema.yaml`, `proposal` artifact
  (`  - id: proposal`, line 43), the `instruction: |` block holds at line 56 the line
  `      Create the proposal document that establishes WHY this change is needed.`, then a blank line (57), then
  `      Sections:` (58). Insert, after the blank line 57, one line (indented six spaces, as the block's other
  lines, the whole sentence on that one line; the fence below shows it with the list's two extra spaces) and
  one blank line after it:

  ```yaml
        Before writing Capabilities, decide whether the requirements settle any new spec requirement; if none does, write no capability and set `skip_specs: true` in the change's .openspec.yaml now, because `openspec validate --strict` refuses a zero-delta change without it.
  ```

  so the sentence is its own paragraph and `Sections:` moves to line 60. No other line of the file changes:
  the paragraph "Every change must either declare ..." and the "Copy the acceptance criteria ..." paragraph,
  which name `skip_specs` after the Sections list, stay. The `devkit` schema
  (`plugins/openspec/schemas/devkit/schema.yaml`) is not touched.
- **H-2, the copy.** `bash plugins/openspec/skills/devkit/scripts/install-schemas.sh`, run from the worktree
  root (its default form: the git top level), replaces `openspec/schemas/devkit`, `devkit-lite` and
  `devkit-project` with the pack's copies; only `openspec/schemas/devkit-lite/schema.yaml` differs, so it is
  the one copy file that changes, byte-identical to the pack's. It needs the `openspec` CLI (major 2) on
  `PATH` (where it is not on `PATH`, put the Node manager's bin first).
- **H-3, the test.** In `plugins/openspec/hooks/validate-type.test.mjs`, after the last test (line 208,
  `openspec-type-flag AC-3 the repository's own files pass the check`), a new test T-1,
  `lite-skip-specs-upfront AC-1 AC-2 the devkit-lite proposal instruction names skip_specs before its Sections list`,
  with its `// Invariant: ... Layer: ... Suite: validate-type.` comment (invariant: the short script's
  proposal instruction tells the planner about `skip_specs: true` before the sections it drafts; layer: the
  shipped schema text; suite: validate-type). It declares the constant `SKIP_SPECS_SENTENCE` holding the
  sentence of H-1 exactly (without the indent), reads `plugins/openspec/schemas/devkit-lite/schema.yaml`
  through the file's `linesOf`, and with `start = lines.indexOf('  - id: proposal')`,
  `end = lines.indexOf('  - id: specs')`, `at = lines.indexOf('      ' + SKIP_SPECS_SENTENCE)`,
  `opening = lines.indexOf('      Create the proposal document that establishes WHY this change is needed.')` and
  `sections = lines.indexOf('      Sections:', start)` asserts, each with its own message: (a) `start` and
  `end` are found and `start < end`; (b) the sentence line occurs exactly once in the file (filter count 1)
  and `at !== -1`; (c) `start < at && at < end` (inside the proposal instruction); (d) `opening < at`;
  (e) `at < sections` (before the Sections list). The sentence holds `skip_specs: true` and "write no
  capability", so (b) carries AC-1's wording. The test reads only the pack copy: the byte identity of the
  `openspec/schemas/` copy is pinned by `flow-check schema: the openspec/schemas copies are byte-identical`
  in `plugins/openspec/hooks/flow-check.test.mjs`. No other test changes; no new import.
- **H-4, files checked and left as they are** (grep at the plan base of `skip_specs`, `Sections:`,
  `establishes WHY`, `Before writing Capabilities`, `zero-delta` and `devkit-lite/schema.yaml` over `plugins/`
  and `scripts/`, test files and `scripts/check.py`):
  - No test pins the words `Sections:`, `establishes WHY`, `Before writing Capabilities` or `zero-delta`.
  - The tests that read `devkit-lite/schema.yaml` read other parts of it and stay green:
    `change-loop-declared-ends.test.mjs` (line 577, `SCHEMA_SENTENCE` in the four schema copies, joined to
    one line); `test-suite.test.mjs` (line 2142, the `unit-tests` stage's description and gate);
    `flow-check.test.mjs` (line 194, the copies byte-identical; line 241, the first line of each
    instruction, `Role: change-planner. ...`, unchanged; line 671, each stage file the `generates` of its
    artifact, unchanged); `validate-type.test.mjs` AC-1 (line 56, three typed `Gate:` lines, unchanged).
  - `openspec validate --strict` in the sentence names no id and puts a flag first, which the
    `validate-type` check passes (`openspec-type-flag AC-3 a command that names no id passes: --all, the
    bare name, a flag first`, line 178); `openspec-type-flag AC-3 the repository's own files pass the check`
    (line 208) and `python3 scripts/check.py` prove it on the edited file.
  - `skip_specs` in other test files (`guard.test.mjs`, `project-loop-start.test.mjs`,
    `changes-under-way.test.mjs`) is a fixture's `.openspec.yaml` key, never the schema's instruction.
  - `scripts/test-map.json`: no script or test file is added or moved; `files` of
    `plugins/openspec/schemas/devkit-lite/schema.yaml` lists `validate-type.test.mjs`, and `direct` has no
    entry for any changed file, so the map is not edited.
  - `flow.json`, `flows/`, `scripts/released-flows.json`, `FLOW_VERSIONS` in `plugins/openspec/hooks/guard.mjs`,
    the templates and the catalog: nothing they read changes.

Two phases: phase 1 lands the test and the sentence under the phase gate; phase 2 checks the scope and the
validation and ends with the evidence gate. Every suite run below runs with `env TMPDIR=/var/tmp/ds` (12
bytes, so `test-suite.test.mjs`'s nested run root fits) and holds the coordinator's machine slot; proof files
hold the extracted lines only (the `selected`, `suite:`, `# pass`/`# fail` and failing assertion lines), home
paths redacted.

## Tests

| Test or run | Invariant | Layer | Suite | AC (variant) |
| --- | --- | --- | --- | --- |
| T-1, assertions (b), (c), (d) | the sentence, naming `skip_specs: true` and "write no capability", is in the proposal instruction once, after its opening line | the pack's `devkit-lite` schema text | `validate-type.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 (the sentence present) |
| T-1, assertion (e) | the sentence's line is before the `Sections:` line | same | same | AC-1 (before the Sections list) |
| Run 1.2, T-1 on the base schema | T-1 fails at (b) before H-1 | the schema at the base | real run, `proof/red.txt` | AC-2 (red when the sentence is missing) |
| Run 1.6, the sentence moved after the Sections list (scratch edit) | T-1 fails at (e) | the schema, scratch edit | real run, `proof/mutation-after-sections.txt` | AC-2 (red when the sentence is placed after the Sections list) |
| Run 1.5, `validate-type.test.mjs` whole and the flow-check copy test | every test of the file passes; the two schema copies are byte-identical | the file; the copies | real run, `proof/green.txt` | AC-1, AC-2 |
| Run 1.7, `openspec instructions proposal --change lite-skip-specs-upfront --json` | the instruction the planner receives holds the sentence before `Sections:` | the CLI rendering the repository's schema copy | real run, `proof/instructions.txt` | AC-1 (what the planner reads) |
| `change-loop-declared-ends.test.mjs`, `test-suite.test.mjs`, `flow-check.test.mjs` tests of H-4 | they read other parts of the schema | the schema text | their suites | AC-1 (nothing else changed) |
| Check 2.1, the diff's file list | only the four files named there change | the branch | command, `proof/scope.txt` | AC-1, AC-2 |

## 1. The sentence, under its test (phase 1)

- [x] 1.1 Write T-1 in `plugins/openspec/hooks/validate-type.test.mjs` as H-3 says (AC-2). Check: `grep -c "^test('lite-skip-specs-upfront AC-1 AC-2" plugins/openspec/hooks/validate-type.test.mjs` prints `1`; `grep -c "const SKIP_SPECS_SENTENCE" plugins/openspec/hooks/validate-type.test.mjs` prints `1`.
- [x] 1.2 Conductor: red run of T-1 on today's schema, before H-1 (AC-2). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --test-name-pattern="^lite-skip-specs-upfront" plugins/openspec/hooks/validate-type.test.mjs` exits non-zero with one failing test, T-1, failing at assertion (b); the extracted lines saved as `openspec/changes/lite-skip-specs-upfront/proof/red.txt`, recorded in `evidence.md` as "pass: red on the base as the plan expects" with the measured counts.
- [x] 1.3 Insert the sentence and its blank line in `plugins/openspec/schemas/devkit-lite/schema.yaml` as H-1 says (AC-1). Check: `grep -c "Before writing Capabilities, decide whether the requirements settle any new spec requirement" plugins/openspec/schemas/devkit-lite/schema.yaml` prints `1`; `git diff --numstat origin/main -- plugins/openspec/schemas/devkit-lite/schema.yaml` prints `2	0`; `git diff --stat origin/main -- plugins/openspec/schemas/devkit/` prints nothing.
- [x] 1.4 Copy the schema with `bash plugins/openspec/skills/devkit/scripts/install-schemas.sh` as H-2 says (AC-1). Check: `cmp plugins/openspec/schemas/devkit-lite/schema.yaml openspec/schemas/devkit-lite/schema.yaml` exits 0; `git status --short openspec/schemas/` lists only `openspec/schemas/devkit-lite/schema.yaml`.
- [x] 1.5 Conductor: green runs after H-1 and H-2 (AC-1, AC-2). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/validate-type.test.mjs` exits 0 with no failing test, T-1 included; `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --test-name-pattern="^flow-check schema: the openspec/schemas copies are byte-identical" plugins/openspec/hooks/flow-check.test.mjs` exits 0; the extracted lines of both saved as `openspec/changes/lite-skip-specs-upfront/proof/green.txt`.
- [x] 1.6 Conductor: mutation proof of T-1's order assertion (AC-2). Copy `plugins/openspec/schemas/devkit-lite/schema.yaml` to a folder outside the repository under `/var/tmp`; in the pack copy move the sentence line (and its blank line) to right after the `      - **Impact**: Affected code, APIs, dependencies, or systems.` line of the proposal instruction; run the command of 1.2: it exits non-zero with T-1 failing at (e); copy the saved file back. Check: the run's extracted lines saved as `openspec/changes/lite-skip-specs-upfront/proof/mutation-after-sections.txt` and recorded once in `evidence.md`; after the restore, `cmp` of the saved copy and the pack file prints nothing and the command of 1.2 exits 0 (its lines appended to the same proof file as the restore check).
- [x] 1.7 Conductor: the planner's view (AC-1). Check: `openspec instructions proposal --change lite-skip-specs-upfront --json` exits 0 and its `instruction` field holds the sentence of H-1, at an index before the index of `Sections:`; the command and the two indexes saved as `openspec/changes/lite-skip-specs-upfront/proof/instructions.txt`.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run with `env TMPDIR=/var/tmp/ds`, output (the `tier: direct` line, the `selected` lines, the `suite:` line and the check's result) saved as `openspec/changes/lite-skip-specs-upfront/proof/phase-gate-own-files-direct.txt`; its own `pass` row in `evidence.md`; covers AC-1 and AC-2.

## 2. Scope, validation and the evidence gate (phase 2)

- [x] 2.1 Scope check (AC-1, AC-2). Check: `git diff --name-only origin/main -- plugins/ openspec/schemas/ scripts/ CHANGELOG.md .claude-plugin/` lists exactly `openspec/schemas/devkit-lite/schema.yaml`, `plugins/openspec/hooks/validate-type.test.mjs` and `plugins/openspec/schemas/devkit-lite/schema.yaml`; `git diff --stat origin/main -- scripts/test-map.json openspec/specs/ plugins/openspec/schemas/devkit-lite/flow.json plugins/openspec/schemas/devkit-lite/flows/ scripts/released-flows.json plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md` prints nothing; output saved as `openspec/changes/lite-skip-specs-upfront/proof/scope.txt`.
- [x] 2.2 The release note (ADR 0034). Check: `openspec/changes/lite-skip-specs-upfront/release.md` holds the line `- devkit-openspec: patch` under `packs:` and one `## ` changelog title; no task of this plan bumps a version or edits `CHANGELOG.md` (2.1's second command prints nothing).
- [x] 2.3 Validate the change. Check: `openspec validate lite-skip-specs-upfront --type change --strict` exits 0, output saved as `openspec/changes/lite-skip-specs-upfront/proof/validate.txt`.
- [x] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, after the last merge of the base, run with `env TMPDIR=/var/tmp/ds`, output (the `selected` lines, the `suite:` line and the check's result) saved as `openspec/changes/lite-skip-specs-upfront/proof/evidence-gate-own-files.txt`; its own `pass` row in `evidence.md`; covers AC-1 and AC-2.

## Estimate and risks

Estimate: optimistic 0.75 h, likely 1.5 h, pessimistic 3 h (the slot waits and the two gate runs included:
the selection holds the slow `change-loop-declared-ends.test.mjs` and `change-loop-declared-rounds.test.mjs`
at both gates, since `direct` has no entry for the schema).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-1 (1.1) and its red run (1.2) | 0.2 | Testing | LOW |
| The sentence and the copy (1.3, 1.4) | 0.1 | Core | LOW |
| Green runs, mutation and the planner's view (1.5, 1.6, 1.7) | 0.3 | Testing | LOW |
| Phase gate (1.8) | 0.35 | Testing | LOW |
| Scope, release note, validation (2.1, 2.2, 2.3) | 0.1 | Documentation | LOW |
| Evidence gate (2.4) | 0.45 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The YAML block breaks (a wrong indent ends the instruction's block scalar early) | LOW × HIGH | 1.7 renders the instruction through the CLI; `flow-check.test.mjs`'s first-line and parity tests and 2.3 read the schema; 1.3's `--numstat` shows two added lines |
| `install-schemas.sh` changes another copy (a stray difference in `devkit` or `devkit-project`) | LOW × MEDIUM | 1.4's `git status --short openspec/schemas/` lists one file; 2.1 fixes the file list |
| A mutation is left in the schema after 1.6 | LOW × HIGH | the restore is a copy back checked by `cmp` and a green run; 1.7, 1.8 and 2.1 run after it |
| The base moves after `3784d582` and touches the lite schema, its copy or `validate-type.test.mjs` | LOW × MEDIUM | a merge that touches any of them edits `proposal.md` and `tasks.md` in the same commit where a line moved, and runs 1.5 and both gates again on the merged head |
| The `openspec` CLI is not on `PATH` (this machine) and 1.4 copies without validating, 1.7 and 2.3 fail | MEDIUM × LOW | the Node manager's bin first on `PATH` for 1.4, 1.7 and 2.3 |

Assumptions: the `proposal` instruction's lines 56 to 58 are as H-1 states (read at the plan base);
`scripts/test-map.json`'s `files` entry of the lite schema lists `validate-type.test.mjs` and `direct` has no
entry for it (read at the plan base); `install-schemas.sh` with no argument copies the three schemas into the
git top level's `openspec/schemas/` (its usage lines).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: each selective gate part (1.8, 2.4) is its own `pass` row with its
  `selected` and `suite:` lines; `proof/red.txt` and `proof/mutation-after-sections.txt` are rows of their
  own, worded "pass: red ... as the plan expects".
- The delivery reads `release.md` (`devkit-openspec: patch`): the version, the `CHANGELOG.md` entry, the tag
  and the CI pins are written at the merge; no task bumps them. The train runs the whole suite on real git.
