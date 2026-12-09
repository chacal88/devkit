<!-- devkit-stage tasks result=passed attempt=1 commit=c9c74e30f5aebf691ef73e5895ad21e2f36e3229 -->
# Tasks

Change: `planner-grep-checks-and-gate-rows` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Plan base: the branch at
`c9c74e30` on `main` `3784d582` (train 105), before the sibling changes `planner-preamble-ticks-only-edit`
(PR 496) and `plan-proof-files-extracted-lines` land; task 1.1 merges `origin/main` once both have. Script:
`devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/core/agents/change-planner.md` (two sentences appended),
`plugins/openspec/hooks/deliver-check-records.test.mjs` (two tests), and the three files the generator
rewrites (`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
`.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`). Not edited: any existing
sentence of the agent (the siblings' sentences included), `scripts/test-map.json`, every hook, schema,
skill, other agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md`
line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034). After the plan approval
the plan files (`proposal.md`, this file, the spec delta and `release.md`) are not edited but for ticks:
each task's box is ticked here when the task is done, the loop reads the ticks here, and a tick does not
make the approval stale, while any other edit of a plan file does (ADR 0052 decision 3) and goes back to
the owner.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`; only under the machine slot the conducting session
holds, and no run while a train's whole suite holds the machine (redo a run it overlapped). On macOS with
`TMPDIR=/var/tmp` (the daemon socket path). A command below is written without the `env` prefix or a
concurrency flag; the `evidence.md` row keeps the literal command in its command cell and names the
prefix and flags in its result column (`docs/conventions.md`). Each command is run alone and has its own
row: no task or gate here joins two commands with `&&` (rule two of H-1, applied to this plan). **What a
proof file keeps.** A run's output saved under `openspec/changes/planner-grep-checks-and-gate-rows/proof/`
keeps the extracted lines only (the `selected` lines, each test's result line, the `ℹ pass` and `ℹ fail`
lines, the `suite:` line and the exit line `exit <code>`, which the conducting session appends from the
run's exit status since the runner prints none), never the raw log, with every home path redacted before
the first commit. Scratch files and raw outputs go to the conducting session's scratchpad, never into the
tree. The tasks marked `Conductor:` and the gate are the conducting session's: each runs a test, a merge
or a check.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the guidance says a grep check **names** the change's own new test names (source agent) | T1, whose first part holds `names, or excludes,` verbatim: it asserts each of the two words, and the place of the sentence after the siblings' | 1.2, 1.3, 1.4, 1.5, 1.10 |
| AC-1 | the guidance says a grep check **excludes** them (source agent) | T1, the same part (asserted with the variant above, as its row says) | 1.2, 1.3, 1.4, 1.5, 1.10 |
| AC-1 | the generated copies say it (template, installed) | T1, asserting each part in each copy; `gen-agents.mjs --check` | 1.4, 1.5, 1.9, 1.10 |
| AC-2 | the guidance says a gate names each `&&` part as its own literal command line (source agent) | T2, asserting each of the three parts and the place of the sentence right after rule one | 1.2, 1.3, 1.5, 1.6, 1.7, 1.10 |
| AC-2 | the generated copies say it (template, installed) | T2, asserting each part in each copy; `gen-agents.mjs --check` | 1.6, 1.7, 1.9, 1.10 |
| AC-3 | `python3 scripts/check.py` still passes | the command, run alone, its own row | 1.9 |
| AC-3 | the loop behaves as before | the scope check of 1.8 (no loop file in the diff) and the evidence gate's `--own-files` run, which selects the `change-loop-*` tests | 1.8, 1.10 |
| AC-3 | the hooks behave as before | the scope check of 1.8 (no hook file in the diff) and the evidence gate's run, which selects `guard.test.mjs` and `flow-check.test.mjs` | 1.8, 1.10 |
| AC-3 | `deliver-check` behaves as before | the scope check of 1.8 (`deliver-check.mjs` not in the diff) and the evidence gate's run, which selects the `deliver-check-*` tests | 1.8, 1.10 |

## The how

**H-1 The sentences** (`plugins/core/agents/change-planner.md`). In step 4, the bullet that starts
``   - `tasks.md` — checkable`` (line 36 at the plan base) ends, once task 1.1 has merged both sibling
changes, with the sentence of `plan-proof-files-extracted-lines`, whose last words are
`since a raw log carries paths and names the repository should not publish.`. Append, on the same line,
one space after that period, the rule-one sentence (task 1.4):

```
A check that greps for a text names, or excludes, the change's own new test names among its expected hits, since those names may match the same text.
```

Then, on the same line, one space after its period, the rule-two sentence (task 1.6), and nothing else:

```
A gate names each `&&` part of its command as its own literal command line, never two parts joined with `&&`, so that `deliver-check` finds an `evidence.md` row for each literal part.
```

Every claim of rule two is true at the plan base: `tasksItem` in `plugins/openspec/hooks/deliver-check.mjs`
splits each gate's command on `&&` and, for each trimmed part, looks for a passing `evidence.md` row
holding that part in backticks; a row holding the joined command does not hold a part alone, so the part
has no row. Neither sentence says anything of the repository's visibility. No other line of the agent
changes; the frontmatter `description` does not change, so `docs/catalog.md` does not.

**H-2 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` (no flag), run after each
sentence, writes `plugins/compozy/kit/templates/agents/change-planner/AGENT.md` with the source body
unchanged and, because `.compozy/kit-manifest.json` can be read and
`.compozy/agents/change-planner/AGENT.md` equals its recorded digest (the siblings' merge leaves them in
step), writes that installed copy from the template and sets its digest in the manifest (the generator's
header comment; ADR 0024). After it, `git status --short` lists exactly those three files besides the
agent, the test file and the change folder; any other file listed is a defect of the task.

**H-3 The tests** (`plugins/openspec/hooks/deliver-check-records.test.mjs`). Two new tests, right after the
sibling's test
`plan-proof-files-extracted-lines AC-1 T1 change-planner and its copies say a proof file keeps the extracted lines only`
and before the comment line that starts `// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5`,
under one section comment
`// ---------------------------------------------------------------- planner-grep-checks-and-gate-rows: grep checks and gate parts (H-1)`
and the comment `// Invariant: the planner tells a grep check to name or exclude the change's own new test names, and a
gate to name each && part as its own literal command line, rule two right after rule one on the tasks.md
bullet; the generated copies carry the same text. Layer: the agent's text. Suite: deliver-check.` Both
reuse the file's helpers `evntCopies` and `evntText` and the `readFileSync`/`join`/`here` already imported
or defined there (no second copy of any). Each part below is copied verbatim from H-1.

T1, named
`planner-grep-checks-and-gate-rows AC-1 T1 change-planner and its copies say a grep check names or excludes the change's own new test names`,
holds the parts:

- `the check it governs`: ``A check that greps for a text names, or excludes, the change's own new test names among its expected hits``
- `the reason`: `since those names may match the same text`

T2, named
`planner-grep-checks-and-gate-rows AC-2 T2 change-planner and its copies say a gate names each part as its own literal command line`,
holds the parts:

- `the gate it governs`: ``A gate names each `&&` part of its command as its own literal command line``
- `the joined parts refused`: ``never two parts joined with `&&`, so that``
- `the row deliver-check finds`: ``so that `deliver-check` finds an `evidence.md` row for each literal part``

Each test, for each path of `evntCopies('change-planner')` and each `[what, part]`, asserts
`evntText(path).includes(part)` with the message `` `${path} names ${what}` ``. Then, on the source's raw
text (`readFileSync` of `plugins/core/agents/change-planner.md`, split on `\n`), it finds the line that
starts with ``   - `tasks.md` — checkable`` and asserts that line includes the joint below, with the
message below:

- T1: `the repository should not publish. A check that greps for a text` (the sibling's last words, one
  space, the first words of rule one), message `rule one follows the proof-file sentence in the tasks.md bullet of step 4`.
- T2: ``since those names may match the same text. A gate names each `&&` part`` (rule one's last words,
  one space, the first words of rule two), message `rule two follows rule one in the tasks.md bullet of step 4`.

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `planner-grep-checks-and-gate-rows AC-1 T1 ...` | AC-1 (all three variants: names, excludes, copies) | each of the two parts in each of the three copies (source, template, installed: it asserts each copy); the first part holds both `names` and `excludes`, so it asserts each of the two variants; on the source's bullet line, rule one one space after the sibling's sentence | rule one is missing from any copy, lies outside the bullet or is not right after the sibling's sentence: run (a) of 1.3 shows it red with no sentence; run (b) of 1.5 shows it green with rule one alone |
| `planner-grep-checks-and-gate-rows AC-2 T2 ...` | AC-2 (both variants: source, copies) | each of the three parts in each of the three copies (it asserts each copy); on the source's bullet line, rule two one space after rule one | rule two is missing from any copy, lies outside the bullet or is not right after rule one: runs (a) of 1.3 and (b) of 1.5 show it red, the second with rule one present, so T2 does not pass on rule one's words |

Existing tests that read `change-planner.md` or its copies, grepped at the plan base for the bullet's words
(`checkable`, `one per discrete deliverable`, `never invent one`, `Validation tasks use the repo`) and for
`expected hits`, `literal command line`, `own new test names` and `part as its own`: none of the existing
tests matches, so none asserts the end of the edited line. After task 1.2 the only hits of those four
phrases in the test files are lines of this change's own section in `deliver-check-records.test.mjs` (its
comment, T1 and T2), which a later grep of this plan names or excludes (rule one, applied to this plan). The siblings'
tests assert their own parts with `includes`, and the second sibling's T1 the joint of its sentence after
the first's; an appended sentence keeps both true. `change-loop-compozy.test.mjs` (the `decisions` bullet),
`validate-type.test.mjs` (the typed validate command), `release-note.test.mjs` (the release note bullet),
`deliver-check-records.test.mjs` (the variant rule) and `gen-agents.test.mjs` / `adoption.test.mjs`
(template equals installed copy) read other sentences or compare whole files that H-2 regenerates; none
needs an edit, and the evidence gate runs them all.

**H-4 No real run.** The roadmap line's test is that the planner brief states both rules and
`python3 scripts/check.py` still passes (requirements.md, Assumptions); the requirements name no planner
run, so no `claude -p` run is made and no AC names an agent's output. No plan rule here reacts to a stage
agent's failure, so no failure path is run.

**H-5 Selection and scope.** The change's own files (the agent, the template, the installed copy, the
manifest, the test file, the change folder) are the siblings': at the same `main` `3784d582` they selected
35 test files in both tiers (`--own-files` and `--own-files --direct`; the first sibling's
`proof/gate-evidence.txt`): the agent's key has no `direct` entry, and the folder key
`plugins/compozy/kit/templates/` and `.compozy/kit-manifest.json` select the kit tests. A `--direct` phase
gate would run the same files as the evidence gate, so the one phase's gate is the evidence gate
(`openspec/config.yaml`, Gates; ADR 0036). `.compozy/agents/change-planner/AGENT.md` is a `.md` outside
`plugins/` and selects nothing; no file is added or moved, so `scripts/test-map.json` stays. The gate's own
`selected` lines after task 1.1's merge are the count the evidence row states.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| A sibling is not on `main` when implementation would start | MEDIUM × LOW | task 1.1 waits for both; no other task starts before 1.1's check passes |
| A sibling's sentence or test name changes in its review, or the merge brings other edits that move H-1's or H-3's anchors | LOW × LOW | the anchors are words, not line numbers; a moved anchor is corrected in `proposal.md` and this file in the merge commit and sent with the new digest for approval |
| The red run (b) passes T2 because rule one's words happen to hold a T2 part | LOW × LOW | T2's parts share no phrase with rule one; run (b) is the proof, and a pass there fails task 1.5 and goes to the coordinator |

Estimate: 1 h likely (0.6 h optimistic, 2 h pessimistic): merge 0.1 h, text and tests 0.3 h,
regeneration and the three short runs 0.2 h, gate about 5 minutes on the fake git plus rows 0.4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Merge of the siblings (1.1) | 0.1 | Integration | LOW |
| T1, T2 and their red runs (1.2, 1.3, 1.5) | 0.3 | Testing | LOW |
| The two sentences and the regeneration (1.4, 1.6) | 0.2 | Core | LOW |
| Green run, scope, cheap checks, gate (1.7 to 1.10) | 0.4 | Testing | LOW |

## 1. The planner's tasks guidance

- [x] 1.1 Conductor: once PR 496 (`planner-preamble-ticks-only-edit`) and `plan-proof-files-extracted-lines` are both on `main`, merge `origin/main` into this branch (AC-1, AC-2); check: `grep -c "since a raw log carries paths and names the repository should not publish." plugins/core/agents/change-planner.md` prints 1, `grep -c "plan-proof-files-extracted-lines AC-1 T1" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1, and `git status --short` lists nothing outside `openspec/changes/planner-grep-checks-and-gate-rows/`.
- [x] 1.2 Add T1 and T2 to `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-3 says, right after the second sibling's test (AC-1, AC-2); check: `grep -c "^test('planner-grep-checks-and-gate-rows" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 2 (this change's own T1 and T2, the only expected hits) and `git status --short` lists only that file besides the change folder.
- [x] 1.3 Conductor: red run (a), before 1.4 (AC-1, AC-2); check: `node scripts/test-suite.mjs --test-name-pattern="^planner-grep-checks-and-gate-rows" plugins/openspec/hooks/deliver-check-records.test.mjs` fails with T1 and T2 the only failing tests, its extracted lines saved as `proof/1.3-red.txt` and recorded in `evidence.md` as `pass: red before the sentences as the plan expects`.
- [x] 1.4 Append the rule-one sentence of H-1 to `plugins/core/agents/change-planner.md` and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-1); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "names, or excludes, the change's own new test names among its expected hits" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, and `grep -c "should not publish. A check that greps for a text" plugins/core/agents/change-planner.md` prints 1.
- [x] 1.5 Conductor: red run (b), after 1.4 and before 1.6 (AC-1, AC-2); check: the command of 1.3 fails with T2 the only failing test and T1 passing, its extracted lines saved as `proof/1.5-red-rule-two.txt` and recorded in `evidence.md` as `pass: T2 red with rule one alone as the plan expects`.
- [x] 1.6 Append the rule-two sentence of H-1 right after rule one and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-2); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "part of its command as its own literal command line" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, `grep -c "may match the same text. A gate names each" plugins/core/agents/change-planner.md` prints 1, and `git diff origin/main -- plugins/core/agents/change-planner.md` shows one changed line.
- [x] 1.7 Conductor: green run of T1 and T2 (AC-1, AC-2); check: the command of 1.3 passes with both tests passing, its extracted lines saved as `proof/1.7-green.txt` with its row in `evidence.md`.
- [x] 1.8 Conductor: record the scope (AC-3); check: `git diff --name-only origin/main` lists only `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/planner-grep-checks-and-gate-rows/`, its output in `proof/1.8-scope.txt` and an `evidence.md` row.
- [x] 1.9 Conductor: the cheap checks, each run alone, never joined with `&&`, each its own `pass` row in `evidence.md` with its literal command in the command cell (AC-1, AC-2, AC-3); check: `python3 scripts/check.py` exits 0; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `python3 scripts/gen-catalog.py --check` exits 0; `openspec validate planner-grep-checks-and-gate-rows --type change --strict` exits 0.
- [x] 1.10 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3); the evidence gate, after the last merge of the base: its own `pass` row in `evidence.md`, its extracted lines only (the `selected` lines, the `suite:` line, the exit line) saved as `proof/gate-evidence.txt`.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate, the cheap checks, the red and green runs and the scope.
- Archive the change after the review bench approves and the train merges it.
