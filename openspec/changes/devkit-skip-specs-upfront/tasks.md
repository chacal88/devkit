<!-- devkit-stage tasks result=passed attempt=1 commit=9411fa70bce7fbbd51bb6795377c20f64d81d47e -->
# Tasks

Change: `devkit-skip-specs-upfront` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
`9411fa70`, cut from `origin/main` at `fa134c42` (after train 115). Script: `devkit-lite` (no `design.md`: the
how is H-1 to H-4 below). No spec delta: no spec states the instruction's text, and the change's
`.openspec.yaml` sets `skip_specs: true`. Model: the archived `lite-skip-specs-upfront` (its T-1 test and the
same sentence in the `devkit-lite` schema).

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the sentence.** In `plugins/openspec/schemas/devkit/schema.yaml`, `proposal` artifact
  (`  - id: proposal`, line 94), the `instruction: |` block holds at line 107 the line
  `      Create the proposal document that establishes WHY this change is needed.`, then a blank line (108),
  then the paragraph `      When code merged since the grill contradicts what a requirement says, ...`
  (lines 109 to 112), a blank line (113) and `      Sections:` (114). Insert, after the blank line 108, one
  line (indented six spaces, as the block's other lines, the whole sentence on that one line; the fence below
  shows it with the list's two extra spaces) and one blank line after it:

  ```yaml
        Before writing Capabilities, decide whether the requirements settle any new spec requirement; if none does, write no capability and set `skip_specs: true` in the change's .openspec.yaml now, because `openspec validate --strict` refuses a zero-delta change without it.
  ```

  so the sentence is its own paragraph at line 109, the "When code merged ..." paragraph moves to lines 111
  to 114, `Sections:` to line 116 and `  - id: specs` from 157 to 159. The bytes are those of line 58 of
  `plugins/openspec/schemas/devkit-lite/schema.yaml`. No other line of the file changes: the paragraph
  "Every change must either declare ...", which names `skip_specs` after the Sections list, stays. The
  `devkit-lite` and `devkit-project` schemas are not touched.
- **H-2, the copy.** `bash plugins/openspec/skills/devkit/scripts/install-schemas.sh`, run from the worktree
  root (its default form: the git top level), replaces `openspec/schemas/devkit`, `devkit-lite` and
  `devkit-project` with the pack's copies; only `openspec/schemas/devkit/schema.yaml` differs, so it is the
  one copy file that changes, byte-identical to the pack's. It needs the `openspec` CLI (major 2) on `PATH`
  (where it is not on `PATH`, put the Node manager's v26 bin first). Where the script cannot run,
  `cp plugins/openspec/schemas/devkit/schema.yaml openspec/schemas/devkit/schema.yaml` gives the same bytes.
  `cmp` of the two files exits 0 and `diff` of the two prints nothing; both are saved as proof (AC-3).
- **H-3, the test.** In `plugins/openspec/hooks/validate-type.test.mjs`, right after T-1 (the test
  `lite-skip-specs-upfront AC-1 AC-2 the devkit-lite proposal instruction names skip_specs before its Sections list`,
  lines 213 to 230, the file's last test), after one blank line, a new test T-2,
  `devkit-skip-specs-upfront AC-1 AC-2 the devkit proposal instruction names skip_specs before its Sections list, in both copies`,
  with its `// Invariant: ... Layer: ... Suite: validate-type.` comment (invariant: the full script's proposal
  instruction, in the pack and in the repository copy, tells the planner about `skip_specs: true` before the
  sections it drafts; layer: the shipped schema text and its repository copy; suite: validate-type). It
  declares, inside its body, the constant `SKIP_SPECS_SENTENCE` holding the sentence of H-1 exactly (without
  the indent; T-1's constant of the same name is local to T-1, so no clash and T-1 is not edited), and for
  each `rel` of `['plugins/openspec/schemas/devkit/schema.yaml', 'openspec/schemas/devkit/schema.yaml']`, in
  that order, reads the file through the file's `linesOf` and, with `start = lines.indexOf('  - id: proposal')`,
  `end = lines.indexOf('  - id: specs')`, `at = lines.indexOf('      ' + SKIP_SPECS_SENTENCE)`,
  `opening = lines.indexOf('      Create the proposal document that establishes WHY this change is needed.')`
  and `sections = lines.indexOf('      Sections:', start)`, asserts, each with its own message naming `rel`:
  (a) `start` and `end` are found and `start < end`; (b) the sentence line occurs exactly once in the file
  (filter count 1) and `at !== -1`; (c) `start < at && at < end` (inside the proposal instruction);
  (d) `opening < at`; (e) `at < sections` (before the Sections list; the `start` argument skips nothing here,
  and the `design` artifact's own `Sections:` at line 304 is after it). The sentence holds `skip_specs: true`
  and "write no capability", so (b) carries AC-1's wording. Reading both copies is what makes T-2 red when
  either copy alone is wrong (AC-2). No other test changes; no new import, no new helper.
- **H-4, files checked and left as they are** (grep at the plan base of `skip_specs`, `Sections:`,
  `establishes WHY`, `When code merged since the grill`, `Before writing Capabilities`, `zero-delta` and
  `devkit/schema.yaml` over `plugins/` and `scripts/`, test files and `scripts/check.py`; the only hits of
  `Before writing Capabilities` in a test file are T-1, and T-2 once it lands):
  - No test pins the words `Sections:`, `establishes WHY`, `When code merged since the grill` or `zero-delta`
    against the `devkit` schema, nor a line number of it.
  - The tests that read `devkit/schema.yaml` read other parts of it and stay green:
    `change-loop-declared-ends.test.mjs` (line 577, `SCHEMA_SENTENCE` in the four schema copies, joined to one
    line); `test-suite.test.mjs` (line 2147, the `unit-tests` stage's description and gate);
    `flow-check.test.mjs` (line 194, the copies byte-identical, which H-2 keeps; line 232, no schema text names
    a platform tool, and the sentence names none, as on `devkit-lite`; line 671, each stage file the
    `generates` of its artifact, unchanged); `validate-type.test.mjs` AC-1 (line 55, four typed `Gate:` lines
    in the `devkit` schema, unchanged: the new line is no `Gate:` line).
  - `openspec validate --strict` in the sentence names no id and puts a flag first, which the `validate-type`
    check passes (`openspec-type-flag AC-3 a command that names no id passes: --all, the bare name, a flag first`,
    line 178); `openspec-type-flag AC-3 the repository's own files pass the check` (line 208) and
    `python3 scripts/check.py` prove it on the edited files, as they did on the `devkit-lite` schema.
  - The other fixtures and tests naming `openspec/schemas/devkit/schema.yaml`
    (`deliver-check-archive-phase.test.mjs`, `deliver-check-cli.test.mjs`) write their own fixture files and
    never read the repository's schema.
  - `scripts/test-map.json`: no script or test file is added or moved; `files` of
    `plugins/openspec/schemas/devkit/schema.yaml` lists `validate-type.test.mjs`, and `direct` has no entry
    for any changed file, so the map is not edited.
  - `flow.json`, `flows/`, `scripts/released-flows.json`, `FLOW_VERSIONS` in `plugins/openspec/hooks/guard.mjs`,
    the templates, the old fixture `plugins/openspec/skills/devkit/scripts/fixtures/schemas-0.13.0/devkit/schema.yaml`
    and the catalog: nothing they read changes.

Two phases: phase 1 lands the test and the sentence under the phase gates; phase 2 checks the scope, the
release note and the validation and ends with the evidence gates. Every suite run below runs with
`env TMPDIR=/var/tmp/ds` (12 bytes, so `test-suite.test.mjs`'s nested run root fits), through
`scripts/test-suite.mjs` (never a bare `node --test`), and holds the coordinator's machine slot; proof files
hold the extracted lines only (the `selected` lines, the `suite:` line, the `# pass`/`# fail` lines, the
failing assertion's message and the exit line), never the raw log, home paths redacted.

## Tests

| Test or run | Invariant | Layer | Suite | AC (variant) |
| --- | --- | --- | --- | --- |
| T-2, assertions (b), (c), (d) on `plugins/openspec/schemas/devkit/schema.yaml` | the sentence, naming `skip_specs: true` and "write no capability", is in the proposal instruction once, after its opening line | the pack's `devkit` schema text | `validate-type.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 (pack copy, sentence present once) |
| T-2, assertion (e) on the pack copy | the sentence's line is before the `Sections:` line | same | same | AC-1 (pack copy, before `Sections:`) |
| T-2, assertions (b), (c), (d) on `openspec/schemas/devkit/schema.yaml` | as above | the repository copy | same | AC-1 (repository copy, sentence present once) |
| T-2, assertion (e) on the repository copy | as above | the repository copy | same | AC-1 (repository copy, before `Sections:`) |
| Run 1.2, T-2 on the base schema | T-2 fails at (b) on the pack copy before H-1 | the schema at the base | real run, `proof/red.txt` | AC-2 (red on today's schema) |
| Run 1.6 case A, the sentence removed from the pack copy only | T-2 fails at (b) naming `plugins/openspec/schemas/devkit/schema.yaml` | scratch edit | real run, `proof/mutations.txt` | AC-2 (the pack copy lacks the sentence) |
| Run 1.6 case B, the sentence removed from the repository copy only | T-2 fails at (b) naming `openspec/schemas/devkit/schema.yaml` | scratch edit | real run, `proof/mutations.txt` | AC-2 (the repository copy lacks the sentence) |
| Run 1.6 case C, the sentence moved after the Sections list in the pack copy only | T-2 fails at (e) naming the pack copy | scratch edit | real run, `proof/mutations.txt` | AC-2 (the pack copy has it after the Sections list) |
| Run 1.6 case D, the sentence moved after the Sections list in the repository copy only | T-2 fails at (e) naming the repository copy | scratch edit | real run, `proof/mutations.txt` | AC-2 (the repository copy has it after the Sections list) |
| Run 1.5, `validate-type.test.mjs` whole and the flow-check copy test | every test of the file passes, T-1 and T-2 included; the two copies are byte-identical | the file; the copies | real run, `proof/green.txt` | AC-1, AC-2, AC-3 |
| Check 1.4, `cmp` and `diff` of the two `devkit` copies | `cmp` exits 0, `diff` prints nothing | the copies | command, `proof/copies.txt` | AC-3 (identical) |
| Run 1.7, `openspec instructions proposal --change devkit-skip-specs-upfront --schema devkit --json` | the instruction the planner receives holds the sentence before `Sections:` | the CLI rendering the repository's `devkit` copy | real run, `proof/instructions.txt` | AC-1 (what the planner reads) |
| `change-loop-declared-ends.test.mjs`, `test-suite.test.mjs`, `flow-check.test.mjs` tests of H-4 | they read other parts of the schema | the schema text | their suites, in the gates' selection | AC-1 (nothing else changed) |
| Check 2.1, the diff's file list | only the three files named there change | the branch | command, `proof/scope.txt` | AC-1, AC-2, AC-3 |
| Check 2.2, `release.md` | `- devkit-openspec: patch` under `packs:` | the release note | command, `proof/scope.txt` | AC-4 (patch release) |

## 1. The sentence, under its test (phase 1)

- [x] 1.1 Write T-2 in `plugins/openspec/hooks/validate-type.test.mjs` right after T-1, as H-3 says (AC-1, AC-2). Check: `grep -c "^test('devkit-skip-specs-upfront AC-1 AC-2" plugins/openspec/hooks/validate-type.test.mjs` prints `1`; `grep -c "const SKIP_SPECS_SENTENCE" plugins/openspec/hooks/validate-type.test.mjs` prints `2` (T-1's and T-2's); `git diff --numstat origin/main -- plugins/openspec/hooks/validate-type.test.mjs` shows `0` deleted lines.
- [x] 1.2 Conductor: red run of T-2 on today's schema, before H-1 (AC-2). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --test-name-pattern="^devkit-skip-specs-upfront" plugins/openspec/hooks/validate-type.test.mjs` exits non-zero with one failing test, T-2, failing at assertion (b) on `plugins/openspec/schemas/devkit/schema.yaml`; the extracted lines saved as `openspec/changes/devkit-skip-specs-upfront/proof/red.txt`, recorded in `evidence.md` as "pass: red on the base as the plan expects" with the measured counts.
- [x] 1.3 Insert the sentence and its blank line in `plugins/openspec/schemas/devkit/schema.yaml` as H-1 says (AC-1). Check: `grep -c "Before writing Capabilities, decide whether the requirements settle any new spec requirement" plugins/openspec/schemas/devkit/schema.yaml` prints `1`; `git diff --numstat origin/main -- plugins/openspec/schemas/devkit/schema.yaml` prints `2	0` and the path; `git diff --stat origin/main -- plugins/openspec/schemas/devkit-lite/ plugins/openspec/schemas/devkit-project/` prints nothing.
- [x] 1.4 Copy the schema with `bash plugins/openspec/skills/devkit/scripts/install-schemas.sh` (or the `cp` of H-2) as H-2 says (AC-1, AC-3). Check: `cmp plugins/openspec/schemas/devkit/schema.yaml openspec/schemas/devkit/schema.yaml` exits 0; `diff plugins/openspec/schemas/devkit/schema.yaml openspec/schemas/devkit/schema.yaml` prints nothing and exits 0; `git status --short openspec/schemas/` lists only `openspec/schemas/devkit/schema.yaml`; the two commands, their empty output and their exit codes saved as `openspec/changes/devkit-skip-specs-upfront/proof/copies.txt`.
- [x] 1.5 Conductor: green runs after H-1 and H-2 (AC-1, AC-2, AC-3). Check: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs plugins/openspec/hooks/validate-type.test.mjs` exits 0 with no failing test, T-1 and T-2 included; `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --test-name-pattern="^flow-check schema: the openspec/schemas copies are byte-identical" plugins/openspec/hooks/flow-check.test.mjs` exits 0; the extracted lines of both saved as `openspec/changes/devkit-skip-specs-upfront/proof/green.txt`.
- [x] 1.6 Conductor: mutation proof of T-2, one case per copy and per fault (AC-2). Copy both `plugins/openspec/schemas/devkit/schema.yaml` and `openspec/schemas/devkit/schema.yaml` to a folder outside the repository under `/var/tmp`. Case A: delete the sentence line and its blank line from the pack copy only. Case B: the same in the repository copy only. Case C: in the pack copy only, move the sentence line (and its blank line) to right after the `      - **Impact**: Affected code, APIs, dependencies, or systems.` line of the proposal instruction. Case D: the same move in the repository copy only. In each case run the command of 1.2, then copy the saved file back and `cmp` it before the next case. Check: case A and case B exit non-zero with T-2 failing at (b), the message naming `plugins/openspec/schemas/devkit/schema.yaml` (A) and `openspec/schemas/devkit/schema.yaml` (B); case C and case D exit non-zero with T-2 failing at (e), naming the pack copy (C) and the repository copy (D); the four runs' extracted lines, each under its case letter, saved as `openspec/changes/devkit-skip-specs-upfront/proof/mutations.txt` and recorded in `evidence.md`; after the last restore, `cmp` of each saved copy and its file prints nothing and the command of 1.2 exits 0 (its lines appended to the same proof file as the restore check).
- [x] 1.7 Conductor: the planner's view (AC-1). Check: `openspec instructions proposal --change devkit-skip-specs-upfront --schema devkit --json` exits 0, its `schemaName` is `devkit` and its `instruction` field holds the sentence of H-1 at an index before the index of `Sections:` (at the plan base the sentence's index is `-1`); the command, `schemaName` and the two indexes saved as `openspec/changes/devkit-skip-specs-upfront/proof/instructions.txt`.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct` green, run with `env TMPDIR=/var/tmp/ds`, its `tier: direct` line, `selected` lines and `suite:` line saved as `openspec/changes/devkit-skip-specs-upfront/proof/phase-gate-own-files-direct.txt` (a run that selects nothing records `pass: selected no test file (<n> own files)`); its own `pass` row in `evidence.md`; covers AC-1, AC-2 and AC-3.
- [x] 1.9 Gate: `python3 scripts/check.py` clean after 1.1 to 1.7, its exit line saved as `openspec/changes/devkit-skip-specs-upfront/proof/phase-gate-check.txt`; its own `pass` row in `evidence.md`; covers AC-1 and AC-2.

## 2. Scope, release note, validation and the evidence gate (phase 2)

- [ ] 2.1 Scope check (AC-1, AC-2, AC-3). Check: `git diff --name-only origin/main -- plugins/ openspec/schemas/ scripts/ CHANGELOG.md .claude-plugin/` lists exactly `openspec/schemas/devkit/schema.yaml`, `plugins/openspec/hooks/validate-type.test.mjs` and `plugins/openspec/schemas/devkit/schema.yaml`; `git diff --stat origin/main -- scripts/test-map.json openspec/specs/ plugins/openspec/schemas/devkit/flow.json plugins/openspec/schemas/devkit/flows/ plugins/openspec/schemas/devkit-lite/ scripts/released-flows.json plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md` prints nothing; output saved as `openspec/changes/devkit-skip-specs-upfront/proof/scope.txt`.
- [ ] 2.2 The release note (AC-4, ADR 0034). Check: `grep -c "^- devkit-openspec: patch$" openspec/changes/devkit-skip-specs-upfront/release.md` prints `1`, under its `packs:` line; `grep -c "^## " openspec/changes/devkit-skip-specs-upfront/release.md` prints `1`; no task of this plan bumps a version or edits `CHANGELOG.md` (2.1's second command prints nothing); both counts appended to `openspec/changes/devkit-skip-specs-upfront/proof/scope.txt`.
- [ ] 2.3 Validate the change. Check: `openspec validate devkit-skip-specs-upfront --type change --strict` exits 0, output saved as `openspec/changes/devkit-skip-specs-upfront/proof/validate.txt`.
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files` green, after the last merge of the base, run with `env TMPDIR=/var/tmp/ds`, its `selected` lines and `suite:` line saved as `openspec/changes/devkit-skip-specs-upfront/proof/evidence-gate-own-files.txt`; its own `pass` row in `evidence.md`; covers AC-1, AC-2 and AC-3.
- [ ] 2.5 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/devkit-skip-specs-upfront/proof/evidence-gate-check.txt`; its own `pass` row in `evidence.md`; covers AC-1, AC-2 and AC-4.

## Estimate and risks

Estimate: optimistic 0.75 h, likely 1.5 h, pessimistic 3 h (the slot waits and the gate runs included: the
selection holds the slow `change-loop-declared-ends.test.mjs` and `change-loop-declared-rounds.test.mjs` at
both suite gates, since `direct` has no entry for the schema).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-2 (1.1) and its red run (1.2) | 0.2 | Testing | LOW |
| The sentence and the copy (1.3, 1.4) | 0.1 | Core | LOW |
| Green runs, the four mutations and the planner's view (1.5, 1.6, 1.7) | 0.35 | Testing | LOW |
| Phase gates (1.8, 1.9) | 0.35 | Testing | LOW |
| Scope, release note, validation (2.1, 2.2, 2.3) | 0.1 | Documentation | LOW |
| Evidence gates (2.4, 2.5) | 0.45 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The YAML block breaks (a wrong indent ends the instruction's block scalar early) | LOW × HIGH | 1.7 renders the instruction through the CLI; `flow-check.test.mjs`'s first-line and parity tests and 2.3 read the schema; 1.3's `--numstat` shows two added lines |
| `install-schemas.sh` changes another copy (a stray difference in `devkit-lite` or `devkit-project`) | LOW × MEDIUM | 1.4's `git status --short openspec/schemas/` lists one file; 2.1 fixes the file list |
| A mutation is left in a schema copy after 1.6 | LOW × HIGH | each restore is a copy back checked by `cmp`, and a green run closes 1.6; 1.7, 1.8 and 2.1 run after it and the flow-check copy test fails on a stray difference |
| The base moves after `fa134c42` and touches the `devkit` schema, its copy or `validate-type.test.mjs` | LOW × MEDIUM | a merge that touches any of them edits `proposal.md` and `tasks.md` in the same commit where a line moved, and runs 1.5 and the gates again on the merged head |
| The `openspec` CLI is not on `PATH` (this machine) and 1.4 copies without validating, 1.7 and 2.3 fail | MEDIUM × LOW | the Node manager's v26 bin first on `PATH` for 1.4, 1.7 and 2.3 |

Assumptions: the `proposal` instruction's lines 107 to 114 are as H-1 states (read at the plan base);
`scripts/test-map.json`'s `files` entry of the `devkit` schema lists `validate-type.test.mjs` and `direct` has
no entry for it (read at the plan base); `install-schemas.sh` with no argument copies the three schemas into
the git top level's `openspec/schemas/` (its usage lines); `openspec instructions --schema devkit` renders the
repository's `devkit` copy for a `devkit-lite` change (run at the plan base: schema `devkit`, sentence index
`-1`).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: each selective gate part (1.8, 2.4) is its own `pass` row with its
  `selected` and `suite:` lines, and each `python3 scripts/check.py` gate (1.9, 2.5) its own row;
  `proof/red.txt` and the four cases of `proof/mutations.txt` are rows of their own, worded "pass: red ... as
  the plan expects"; `proof/copies.txt` is the AC-3 row.
- The delivery reads `release.md` (`devkit-openspec: patch`): the version, the `CHANGELOG.md` entry, the tag
  and the CI pins are written at the merge; no task bumps them. The train runs the whole suite on real git.
