<!-- devkit-stage tasks result=passed attempt=1 commit=9a05e001514081b442fcfd9aa45e341ed917e56a -->
# Tasks

Change: `planner-recounts-stated-counts` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Plan base: the branch at
`9a05e001` on `main` `3784d582` (train 105), before the sibling changes `planner-preamble-ticks-only-edit`
(PR 496), `plan-proof-files-extracted-lines` and `planner-grep-checks-and-gate-rows` land; task 1.1 merges
`origin/main` once all three have. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/core/agents/change-planner.md` (one sentence appended),
`plugins/openspec/hooks/deliver-check-records.test.mjs` (one test), and the three files the generator
rewrites (`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
`.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`). Not edited: any existing
sentence of the agent (the siblings' sentences included), `scripts/test-map.json`, every hook, checker,
schema, skill, other agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034). After the
plan approval the plan files (`proposal.md`, this file, the spec delta and `release.md`) are not edited
but for ticks: each task's box is ticked here when the task is done, the loop reads the ticks here, and a
tick does not make the approval stale, while any other edit of a plan file does (ADR 0052 decision 3) and
goes back to the owner.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`; only under the machine slot the conducting session
holds, and no run while a train's whole suite holds the machine (redo a run it overlapped). On macOS with
`TMPDIR=/var/tmp` (the daemon socket path). A command below is written without the `env` prefix or a
concurrency flag; the `evidence.md` row keeps the literal command in its command cell and names the
prefix and flags in its result column (`docs/conventions.md`). Each command is run alone and has its own
row: no task or gate here joins two commands with `&&`. **What a proof file keeps.** A run's output saved
under `openspec/changes/planner-recounts-stated-counts/proof/` keeps the extracted lines only (the
`selected` lines, each test's result line, the `ℹ pass` and `ℹ fail` lines, the `suite:` line and the exit
line `exit <code>`, which the conducting session appends from the run's exit status since the runner
prints none), never the raw log, with every home path redacted before the first commit. Scratch files and
raw outputs go to the conducting session's scratchpad, never into the tree. The tasks marked `Conductor:`
and the gate are the conducting session's: each runs a test, a merge or a check.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the guidance says a stated count is **recomputed from the planned diff before readiness** (source agent) | T1, its part `the moment`, and the place of the sentence right after the third sibling's | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the count is one of **lines added** (source agent) | T1, its part `the counts it governs`, which holds the list `(lines added, links, keys, entries)` verbatim: it asserts each of the four kinds | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the count is one of **links** (source agent) | T1, the same part (asserted with the variant above, as its row says) | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the count is one of **keys** (source agent) | T1, the same part (asserted with the variants above, as its row says) | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the count is one of **entries** (source agent) | T1, the same part (asserted with the variants above, as its row says) | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the guidance says the plan **writes the recomputed figure** (source agent) | T1, its part `the figure written` | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the generated copies say it (template, installed) | T1, asserting each part in each copy; `gen-agents.mjs --check` | 1.4, 1.5, 1.7, 1.8 |
| AC-2 | `python3 scripts/check.py` still passes | the command, run alone, its own row | 1.7 |
| AC-2 | the loop behaves as before | the scope check of 1.6 (no loop file in the diff) and the evidence gate's `--own-files` run, which selects the `change-loop-compozy*` tests the agent's map key lists | 1.6, 1.8 |
| AC-2 | the hooks behave as before | the scope check of 1.6 (no hook file in the diff) and the evidence gate's run, which selects `flow-check.test.mjs` and `release-note.test.mjs` | 1.6, 1.8 |
| AC-2 | the checkers behave as before | the scope check of 1.6 (no file under `scripts/` and no `deliver-check.mjs` in the diff), the cheap checks of 1.7, and the evidence gate's run, which selects `deliver-check-records.test.mjs` and `test-suite.test.mjs` | 1.6, 1.7, 1.8 |

## The how

**H-1 The sentence** (`plugins/core/agents/change-planner.md`). In step 4, the bullet that starts
``   - `tasks.md` — checkable`` (line 36 at the plan base) ends, once task 1.1 has merged the three sibling
changes, with the rule-two sentence of `planner-grep-checks-and-gate-rows`, whose last words are
``so that `deliver-check` finds an `evidence.md` row for each literal part.``. Append, on the same line,
one space after that period, this sentence and nothing else (task 1.4):

```
Before the plan goes to readiness, the planner recomputes from the planned diff every count the plan states about a file's lines or entries (lines added, links, keys, entries) and writes the recomputed figure.
```

The sentence says nothing of the repository's visibility. No other line of the agent changes; the
frontmatter `description` does not change, so `docs/catalog.md` does not.

**H-2 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` (no flag), run after the
sentence, writes `plugins/compozy/kit/templates/agents/change-planner/AGENT.md` with the source body
unchanged and, because `.compozy/kit-manifest.json` can be read and
`.compozy/agents/change-planner/AGENT.md` equals its recorded digest (the siblings' merge leaves them in
step), writes that installed copy from the template and sets its digest in the manifest (the generator's
header comment; ADR 0024). After it, `git status --short` lists exactly those three files besides the
agent, the test file and the change folder; any other file listed is a defect of the task.

**H-3 The test** (`plugins/openspec/hooks/deliver-check-records.test.mjs`). One new test, right after the
third sibling's test
`planner-grep-checks-and-gate-rows AC-2 T2 change-planner and its copies say a gate names each part as its own literal command line`
and before the comment line that starts `// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5`,
under the section comment
`// ---------------------------------------------------------------- planner-recounts-stated-counts: a stated count is recomputed from the planned diff (H-1)`
and the comment `// Invariant: the planner recomputes from the planned diff every count the plan states about a file's
lines or entries before readiness and writes the recomputed figure, the sentence right after the gate-part
sentence on the tasks.md bullet; the generated copies carry the same text. Layer: the agent's text. Suite:
deliver-check.` It reuses the file's helpers `evntCopies` and `evntText` and the `readFileSync`/`join`/`here`
already imported or defined there (no second copy of any). Each part below is copied verbatim from H-1.

T1, named
`planner-recounts-stated-counts AC-1 T1 change-planner and its copies say a stated count is recomputed from the planned diff`,
holds the parts:

- `the moment`: `Before the plan goes to readiness, the planner recomputes from the planned diff`
- `the counts it governs`: `every count the plan states about a file's lines or entries (lines added, links, keys, entries)`
- `the figure written`: `and writes the recomputed figure`

For each path of `evntCopies('change-planner')` and each `[what, part]`, the test asserts
`evntText(path).includes(part)` with the message `` `${path} names ${what}` ``. Then, on the source's raw
text (`readFileSync` of `plugins/core/agents/change-planner.md`, split on `\n`), it finds the line that
starts with ``   - `tasks.md` — checkable`` and asserts that line includes the joint
``row for each literal part. Before the plan goes to readiness`` (the third sibling's last words, one space,
the first words of H-1), with the message `the recount rule follows the gate-part sentence in the tasks.md bullet of step 4`.

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `planner-recounts-stated-counts AC-1 T1 ...` | AC-1 (all seven variants: the moment, lines added, links, keys, entries, the figure written, the copies) | each of the three parts in each of the three copies (source, template, installed: it asserts each copy); the second part holds the list `(lines added, links, keys, entries)` verbatim, so it asserts each of the four kinds; on the source's bullet line, the sentence one space after the third sibling's | the sentence is missing from any copy, lies outside the bullet or is not right after the third sibling's sentence: run 1.3 shows it red with no sentence; run 1.5 shows it green |

Existing tests that read `change-planner.md` or its copies, grepped at the plan base for the bullet's words
(`checkable`, `invent one`, `for each literal part`) and for the sentence's phrases (`goes to readiness`,
`count the plan states`, `lines or entries`, `planned diff`, `recomputed figure`): no test file matches any
of them, so no existing test asserts the end of the edited line or the new text, and none is anchored on
its end (no regex ending in `$` on it). After task 1.2 the only hits of the sentence's phrases in the test
files are lines of this change's own section in `deliver-check-records.test.mjs` (its comments and T1),
which the grep of 1.2 names as its only expected hits. The siblings' tests assert their own parts with
`includes`, and the second and third siblings' tests the joint of their sentences; an appended sentence
keeps them all true. `change-loop-compozy.test.mjs` (the `decisions` bullet), `release-note.test.mjs`
(the release note bullet), `deliver-check-records.test.mjs` (the variant rule) and `gen-agents.test.mjs`
(template equals installed copy) read other sentences or compare whole files that H-2 regenerates; none
needs an edit, and the evidence gate runs them all.

**H-4 No real run.** The requirements ask for a prose pin of the agent text and name no planner run
(requirements.md, Assumptions), so no `claude -p` run is made and no AC names an agent's output. No plan
rule here reacts to a stage agent's failure, so no failure path is run.

**H-5 Selection and scope.** The change's own files (the agent, the template, the installed copy, the
manifest, the test file, the change folder) are the siblings' own files. The agent's key in
`scripts/test-map.json` has no `direct` entry, and the folder key `plugins/compozy/kit/templates/` and the
key `.compozy/kit-manifest.json` select the kit tests, so a `--direct` phase gate would run the same files
as the evidence gate: the one phase's gate is the evidence gate (`openspec/config.yaml`, Gates; ADR 0036).
`.compozy/agents/change-planner/AGENT.md` is a `.md` outside `plugins/` and selects nothing; no file is
added or moved, so `scripts/test-map.json` stays. The number of files the gate selects is not stated here:
the gate's own `selected` lines after task 1.1's merge are the count the evidence row states.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A sibling is not on `main` when implementation would start | MEDIUM × LOW | task 1.1 waits for all three; no other task starts before 1.1's check passes |
| A sibling's sentence or test name changes in its review, or the merge brings other edits that move H-1's or H-3's anchors | LOW × LOW | the anchors are words, not line numbers; a moved anchor is corrected in `proposal.md` and this file in the merge commit and sent with the new digest for approval |
| A sibling's test asserts the end of the bullet line after its merge (an anchored pattern) | LOW × LOW | task 1.1's check greps the merged test files for the sibling's last words; an anchored hit is named in the merge commit's plan edit and sent with the new digest |

Estimate: 0.8 h likely (0.5 h optimistic, 1.5 h pessimistic): merge 0.1 h, text and test 0.2 h,
regeneration and the two short runs 0.1 h, gate about 5 minutes on the fake git plus rows 0.4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Merge of the siblings (1.1) | 0.1 | Integration | LOW |
| T1 and its red run (1.2, 1.3) | 0.2 | Testing | LOW |
| The sentence and the regeneration (1.4) | 0.1 | Core | LOW |
| Green run, scope, cheap checks, gate (1.5 to 1.8) | 0.4 | Testing | LOW |

## 1. The planner's tasks guidance

- [x] 1.1 Conductor: once PR 496 (`planner-preamble-ticks-only-edit`), `plan-proof-files-extracted-lines` and `planner-grep-checks-and-gate-rows` are all on `main`, merge `origin/main` into this branch (AC-1); check: `grep -c "finds an .evidence.md. row for each literal part." plugins/core/agents/change-planner.md` prints 1, `grep -c "planner-grep-checks-and-gate-rows AC-2 T2" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1, `grep -rn --include=*.test.mjs "literal part" plugins scripts` prints only lines of the third sibling's section of `deliver-check-records.test.mjs`, none of them a pattern anchored with `$`, and `git status --short` lists nothing outside `openspec/changes/planner-recounts-stated-counts/`.
- [x] 1.2 Add T1 to `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-3 says, right after the third sibling's test (AC-1); check: `grep -c "^test('planner-recounts-stated-counts" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1 (this change's own T1, the only expected hit) and `git status --short` lists only that file besides the change folder.
- [x] 1.3 Conductor: red run, before 1.4 (AC-1); check: `node scripts/test-suite.mjs --test-name-pattern="^planner-recounts-stated-counts" plugins/openspec/hooks/deliver-check-records.test.mjs` fails with T1 the only failing test, its extracted lines saved as `proof/1.3-red.txt` and recorded in `evidence.md` as `pass: red before the sentence as the plan expects`.
- [x] 1.4 Append the H-1 sentence to `plugins/core/agents/change-planner.md` and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-1); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "every count the plan states about a file's lines or entries (lines added, links, keys, entries) and writes the recomputed figure" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, `grep -c "for each literal part. Before the plan goes to readiness" plugins/core/agents/change-planner.md` prints 1, and `git diff origin/main -- plugins/core/agents/change-planner.md` shows one changed line.
- [x] 1.5 Conductor: green run of T1 (AC-1); check: the command of 1.3 passes with T1 passing, its extracted lines saved as `proof/1.5-green.txt` with its row in `evidence.md`.
- [x] 1.6 Conductor: record the scope (AC-2); check: `git diff --name-only origin/main` lists only `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/planner-recounts-stated-counts/`, its output in `proof/1.6-scope.txt` and an `evidence.md` row.
- [x] 1.7 Conductor: the cheap checks, each run alone, never joined with `&&`, each its own `pass` row in `evidence.md` with its literal command in the command cell (AC-1, AC-2); check: `python3 scripts/check.py` exits 0; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `python3 scripts/gen-catalog.py --check` exits 0; `openspec validate planner-recounts-stated-counts --type change --strict` exits 0.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2); the evidence gate, after the last merge of the base: its own `pass` row in `evidence.md`, its extracted lines only (the `selected` lines, the `suite:` line, the exit line) saved as `proof/gate-evidence.txt`.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate, the cheap checks, the red and green runs and the scope.
- Archive the change after the review bench approves and the train merges it.
