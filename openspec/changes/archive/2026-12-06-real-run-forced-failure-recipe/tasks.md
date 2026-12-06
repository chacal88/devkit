<!-- devkit-stage tasks result=passed attempt=1 commit=38e20e34aae2250271fb69c7136d83ab74ac2800 -->
# Tasks

Change: `real-run-forced-failure-recipe` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `release.md`). Plan base: `38e20e34`; `origin/main` at
`a2dc26d0` at plan time. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Not edited: `CLAUDE.md`, `docs/compozy-kit.md`, `plugins/openspec/hooks/change-loop.mjs`,
every hook, agent and loop, every existing test, every other template. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034).

**How every test run is made (this machine, the Avell).** Run every test file through
`node scripts/test-suite.mjs`, never bare `node --test`, as `env TMPDIR=/var/tmp node scripts/test-suite.mjs ...`,
with the `openspec` CLI of fnm's Node 26 first on `PATH`
(`PATH=$HOME/.local/share/fnm/node-versions/v26.13.1/installation/bin:$PATH`). Run each command as a
background command of the tool, never with a shell `&`; while a train's whole suite runs on the machine,
run no test; otherwise pass `--concurrency=3` at most when another suite runs, and record `uptime`'s
load next to each run. Save each run's output, as printed, under
`openspec/changes/real-run-forced-failure-recipe/proof/`. No whole-suite run. Leave no scratch file in
the tree, and end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.5, 1.6, 2.2 |
| AC-2 | 1.2, 1.4, 1.5, 1.6, 2.2 |
| AC-3 | 1.2, 1.5, 1.6, 2.2 |
| AC-4 | 1.6, 2.2 |

## The how

**H-1 The base.** At plan time `git diff --stat 38e20e34 origin/main` changes none of `CONTRIBUTING.md`,
`plugins/openspec/schemas/`, `openspec/schemas/`, `scripts/test-map.json`, `scripts/test-suite.mjs`,
`scripts/check.py`, `plugins/openspec/hooks/flow-check.test.mjs` or
`plugins/openspec/hooks/test-suite.test.mjs`. Task 1.1 merges `origin/main` first; when that merge
moves or changes one of those files, the same commit corrects `proposal.md` and this file (CLAUDE.md,
the base-merge rules).

**H-2 The readers of the edited files (grep at the plan base; they stay green unedited).**
- Templates: `flow-check.test.mjs` ("AC-3 every template starts with its stage header": line 1 is the
  header, no later line starts `Status:`, `Verdict:` or `Commit:`; "AC-2 no schema text names a
  platform tool": no `devkit-core:`, `subagent_type`, `Agent tool`, `AskUserQuestion`,
  `Workflow tool` or `Claude`; "the openspec/schemas copies are byte-identical"). `scripts/check.py`:
  `check_language` (no Portuguese markers), `check_validate_type` (an `openspec validate` naming an id
  inside backticks in a schema file passes `--type change`; the line below names no such command),
  `check_links` (skips `templates/`). `grep -rn "Task Group Name\|Task description\|templates/tasks.md"`
  over `plugins/` and `scripts/` outside the schemas finds no test pinning the template body. The
  `tasks.md` parsers (`deliver-check.mjs#parseTasks`, the plan digest, `change-loop.mjs`'s tick) read
  checkbox lines and the header only.
- `CONTRIBUTING.md`: `test-suite.test.mjs` (it names `node scripts/test-suite.mjs`, `--own-files`,
  `scripts/test-map.json`, `--direct`, `` `direct` ``, and the measured-time paragraph after the command
  block) and `guard.test.mjs` (it names `0003`). The new paragraph removes none of these.
- `scripts/test-map.json`: `test-suite.test.mjs` ("T-16 the repository's own map has no problem";
  "test-map-hub-links AC-1 ... AC-4": no document key lists a slow test, `CONTRIBUTING.md` keeps
  `guard` and `test-suite`, no empty list).

**H-3 The `CONTRIBUTING.md` paragraph.** Insert it after the paragraph that starts "Each case of an
agent's real run saves the prompt" and before the one that starts "An acceptance criterion states only
what can be proven", with one blank line on each side, as one line:

```text
When a real run must make a stage agent fail on purpose (its retry or its blocked end is a case of the plan), break a prerequisite outside the change's scope that the stage's own work checks, never the agent's own files: append a second top-level `context:` key to the scratch project's `openspec/config.yaml`, so `openspec validate <id> --type change --strict` fails with `Map keys must be unique`. Arm it only when the run's view shows an agent stage (`kind agent`) whose work runs that validation, save the original file outside the repository first, and restore it after the case, before the owner's retry: `cmp` against the saved copy exits 0 and `git diff -- openspec/config.yaml` prints nothing. A file-permission block does not force the failure: a stage agent that runs as the same user with `Bash` undoes `chmod a-w` with `chmod u+w` and the immutable flag `chflags uchg` with `chflags nouchg` (compozy-driver-gaps' real run, rounds 2 and 3 of `openspec/changes/archive/2026-11-29-compozy-driver-gaps/proof/real-run.md`).
```

**H-4 The template line.** In `plugins/openspec/schemas/devkit/templates/tasks.md` and
`plugins/openspec/schemas/devkit-lite/templates/tasks.md` (identical today), after line 2 (`# Tasks`)
and its blank line, insert this one line followed by one blank line, so `## 1. <!-- Task Group Name -->`
moves from line 4 to line 6:

```text
<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->
```

Then copy both templates to this repository's copies with
`bash plugins/openspec/skills/devkit/scripts/install-schemas.sh .`, which leaves
`openspec/schemas/devkit/templates/tasks.md` and `openspec/schemas/devkit-lite/templates/tasks.md` as
the only other changed files.

**H-5 The test and its map entries.** `plugins/openspec/hooks/forced-failure-recipe.test.mjs`, `node:test`
and `node:assert/strict`, first line `// node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs`,
then an invariant comment (invariant: the recipe for forcing a stage agent's failure in a real run stays
stated where plans are written; layer: the text of `CONTRIBUTING.md` and the two plugin `tasks.md`
templates; suite: this file). It reads the three files from the checkout
(`join(here, '..', '..', '..', <path>)`), writes nothing, makes no temporary folder and runs no git.
- `missingPhrases(text, phrases)`: the phrases of `phrases` that `text` does not contain, in order.
- `CONTRIBUTING_PHRASES`: `` second top-level `context:` key ``, `` `openspec/config.yaml` ``,
  `` `Map keys must be unique` ``, `agent stage`, `outside the repository`, `restore it after the case`,
  `` `chmod ``, `` `chflags ``, `does not force the failure`.
- `TEMPLATE_PHRASES`: `` second top-level `context:` key ``, `agent stage`, `outside the repository`,
  `restored after the case`, `chmod`, `chflags`, `does not work`, `CONTRIBUTING.md`.
- Test "forced-failure-recipe AC-1 CONTRIBUTING.md states the recipe and that chmod and chflags do not
  force a failure": exactly one blank-line-separated paragraph of `CONTRIBUTING.md` holds
  `` second top-level `context:` key ``, and `missingPhrases` of that paragraph is `[]`.
- Test "forced-failure-recipe AC-2 the devkit and devkit-lite tasks templates carry one comment line
  pointing to the recipe": per template, exactly one line holds `` second top-level `context:` key ``,
  it is not line 1, starts with `<!--`, ends with `-->`, and `missingPhrases` of it is `[]`.
- Test "forced-failure-recipe AC-3 a text that loses any key phrase is reported": for each set, a
  constant text made of the set's phrases joined by a space has no missing phrase, and the same text
  with one phrase removed reports exactly that phrase, for every phrase of the set.

`scripts/test-map.json`, in the same commit as the test (CONTRIBUTING.md, M5/M6): add the test to the
`files` value of `CONTRIBUTING.md` (sorted: before `guard.test.mjs`), and add two exact `files` keys
in sorted position, `plugins/openspec/schemas/devkit-lite/templates/tasks.md` (after
`plugins/openspec/schemas/devkit-lite/schema.yaml`) and `plugins/openspec/schemas/devkit/templates/tasks.md`
(after `plugins/openspec/schemas/devkit/schema.yaml`), each `["plugins/openspec/hooks/flow-check.test.mjs",
"plugins/openspec/hooks/forced-failure-recipe.test.mjs"]`. Rule S4 takes the exact key before the
folder key `plugins/openspec/schemas/` (45 tests), so an edit of these two templates selects the two
tests that read them from the checkout (H-2) instead of every schema test, as the exact keys of the two
`schema.yaml` files already do. No `direct` entry: `direct` narrows a script's key, and these are
templates. The test is fast (not in `slow`).

**H-6 The expected selection.** No own file has a `direct` entry, so `--own-files --direct` and
`--own-files` select the same files: `guard.test.mjs` (by `CONTRIBUTING.md`; a scanner),
`test-suite.test.mjs` (by `CONTRIBUTING.md` and `scripts/test-map.json`; a scanner),
`flow-check.test.mjs` (by the two plugin templates), `forced-failure-recipe.test.mjs` (itself, by
`CONTRIBUTING.md` and the templates), `git-seam.test.mjs` and `test-tmp.test.mjs` (scanners, S8:
a new test file under `plugins/`). The `openspec/` paths select nothing (S5). A run whose `selected`
lines differ from this list is a finding for the plan before the gate counts.

## 1. Phase 1: the recipe, its test and its map entries

- [x] 1.1 Merge `origin/main` after `git fetch origin` (H-1); check: the merge is clean, and
  `git diff --stat ORIG_HEAD HEAD -- CONTRIBUTING.md plugins/openspec/schemas openspec/schemas scripts/test-map.json scripts/test-suite.mjs scripts/check.py plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/test-suite.test.mjs`
  is empty, or `proposal.md` and this file are corrected in the merge commit.
- [x] 1.2 Write `plugins/openspec/hooks/forced-failure-recipe.test.mjs` and its `scripts/test-map.json`
  entries (H-5) (AC-1, AC-2, AC-3); check, red half of test-first: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs`
  exits non-zero with the AC-1 and AC-2 tests failing and the AC-3 test passing, output saved as
  `proof/red.txt`.
- [x] 1.3 Insert the `CONTRIBUTING.md` paragraph of H-3 (AC-1); check: `grep -c "second top-level .context:. key" CONTRIBUTING.md`
  prints 1, and the paragraph sits between "Each case of an agent's real run" and "An acceptance
  criterion states only".
- [x] 1.4 Insert the line of H-4 into both plugin templates and run `install-schemas.sh .` (AC-2); check:
  `diff -r plugins/openspec/schemas openspec/schemas` prints nothing, `head -1` of each template is
  still `<!-- devkit-stage tasks result=pending attempt=1 commit=none -->`, and `git status --short`
  shows only the four template files besides this phase's other files.
- [x] 1.5 Green: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/forced-failure-recipe.test.mjs plugins/openspec/hooks/flow-check.test.mjs`
  exits 0 (AC-1, AC-2, AC-3), output saved as `proof/green.txt`; then commit the test, the map, the
  paragraph and the four templates together (`docs(openspec): ...`, conventional).
- [x] 1.6 Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py`
  exit 0 (AC-4 for the direct tier); the run's `tier: direct`, `selected` and `suite:` lines match
  H-6 and are saved as `proof/gate-1.txt`.

## 2. Validation (the evidence gate)

- [x] 2.1 `openspec validate real-run-forced-failure-recipe --type change --strict` and
  `claude plugin validate .` exit 0; output saved as `proof/validate.txt`.
- [x] 2.2 Evidence gate: `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` exit 0
  (AC-1 to AC-4); the run's `selected` lines (H-6) and `suite:` line saved as `proof/gate-evidence.txt`;
  then hand the demonstration to the pr-verifier role, which writes `evidence.md` with one `pass` row per
  gate part and per criterion.
