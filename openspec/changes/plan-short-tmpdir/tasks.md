<!-- devkit-stage tasks result=passed attempt=1 commit=14f042aa59ecc9949a028a82fbbfeadd1a3f68dc -->
# Tasks

Change: `plan-short-tmpdir` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec:
n/a ([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Plan base: the branch at `14f042aa` on `main`
`719ab3d5` (train 123). Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). One phase, one selective
gate, as `docs/conventions.md` asks of a devkit-lite plan.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is fixed below.
Edited: `plugins/core/agents/change-planner.md` (one sentence appended to one line),
`plugins/openspec/hooks/deliver-check-records.test.mjs` (one test), and the three files the generator rewrites
(`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `.compozy/agents/change-planner/AGENT.md`,
`.compozy/kit-manifest.json`). Not edited: any existing sentence of the agent, `scripts/test-suite.mjs`, its test files
and `scripts/test-map.json` (two sibling changes own them now), every hook, checker, schema, skill, other agent,
document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an
ADR: `release.md` carries the release (ADR 0034). After the plan approval the plan files (`proposal.md`, this file,
the spec delta, `release.md` and `.openspec.yaml`) are not edited but for ticks: each task's box is ticked in this file
when the task is done, the loop reads the ticks here, and a tick does not make the approval stale, while any other
edit of a plan file does (ADR 0052 decision 3). Result notes go to `evidence.md` and `proof/`, never into a task line.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`, with `env TMPDIR=/var/tmp/d` (made first with `mkdir -p /var/tmp/d`), and
never while the machine's whole-suite lock is held or a train's whole suite runs (redo a run it overlapped). A run of
the touched test file alone (tasks 1.2, 1.4, 1.5, 1.6) starts only while the machine's 1-minute load average is under
12. The evidence gate (task 1.10) runs with `--concurrency=3` and starts only after the coordinator gives this change a
slot. A command below is written without the `env` prefix or a concurrency flag; the `evidence.md` row keeps the
literal command in its command cell and names the prefix and the flags in its result column (`docs/conventions.md`).
Each command is run alone and has its own row: no task or gate here joins two commands with `&&`. **What a proof file
keeps.** A run's output saved under `openspec/changes/plan-short-tmpdir/proof/` keeps the extracted lines only (the
`selected` lines, each test's result line, the `ℹ pass` and `ℹ fail` lines, the `suite:` line, a `nested run root:` or
`hold:` line when the run prints one, and the exit line `exit <code>`, which the conducting session appends from the
run's exit status), never the raw log, with every home path redacted before the first commit. Scratch files and raw
outputs go to the conducting session's scratchpad, never into the tree. The tasks marked `Conductor:` and the gate are
the conducting session's: each runs a test, a mutation, a real run or a check.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the source agent says a task's `TMPDIR` is a short folder such as `/var/tmp/d`, not one built from the change id | T1, its parts `the TMPDIR it governs`, `the short folder` and `the change id refused`, and the place of the sentence right after the recount sentence | 1.1, 1.2, 1.3, 1.5, 1.10 |
| AC-1 | the generated template says it | T1 (it asserts each part in each copy, as this row and the next say) | 1.1, 1.3, 1.5, 1.10 |
| AC-1 | the installed copy says it | T1, the same assertions | 1.1, 1.3, 1.5, 1.10 |
| AC-1 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes | the command, run alone, its own row | 1.3, 1.9 |
| AC-2 | the source agent does not name `/var/tmp/d`: the test fails | the red run 1.2 (no sentence yet), whose failure message names the source among the paths missing `the short folder` | 1.2 |
| AC-2 | the template does not name `/var/tmp/d`: the test fails | the red run 1.2, the same message naming the template (T1 gathers every miss of every copy before it asserts, so one run shows each copy) | 1.2 |
| AC-2 | the installed copy does not name `/var/tmp/d`: the test fails | the red run 1.2, the same message naming the installed copy | 1.2 |
| AC-2 | the source agent holds `/var/tmp/devkit-`: the test fails | the mutation run 1.4, whose failure message names the source as holding the prefix | 1.4 |
| AC-2 | the template holds `/var/tmp/devkit-`: the test fails | the mutation run 1.4, the same message naming the template | 1.4 |
| AC-2 | the installed copy holds `/var/tmp/devkit-`: the test fails | the mutation run 1.4, the same message naming the installed copy | 1.4 |
| AC-2 | with the sentence and no prefix the test passes | the green run 1.5 and the file run 1.6 | 1.5, 1.6 |
| AC-3 | a planner run on a scratch project whose instructions ask for a `TMPDIR` of its own for test runs (one variant): its `tasks.md` names a short `TMPDIR` and no `/var/tmp/devkit-` | the real run R1 (H-4), each pass condition in `proof/real-run-checks.txt` | 1.7 |

## The how

**H-1 The sentence** (`plugins/core/agents/change-planner.md`). In step 4, the bullet that starts
``   - `tasks.md` — checkable`` (line 36 at the plan base) ends with the recount sentence of
`planner-recounts-stated-counts`, whose last words are `and writes the recomputed figure.`. Append, on the same line,
one space after that period, this sentence and nothing else (task 1.3):

```
A `TMPDIR` the plan writes into a task's command is a short folder such as `/var/tmp/d`, never one built from the change id, since a longer prefix can push the socket paths a test makes under it past their length limit; a command the project runs with no `TMPDIR` gets none.
```

The sentence is generic: it names no project, no folder of this repository and no byte limit, it holds `/var/tmp/d`,
and it never holds `/var/tmp/devkit-`. No other line of the agent changes; the frontmatter `description` does not
change, so `docs/catalog.md` does not. Recomputed from the planned diff: `git diff origin/main --
plugins/core/agents/change-planner.md` shows one removed and one added line (line 36).

**H-2 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` (no flag), run after the sentence,
writes `plugins/compozy/kit/templates/agents/change-planner/AGENT.md` with the source body unchanged and, because
`.compozy/kit-manifest.json` can be read and `.compozy/agents/change-planner/AGENT.md` equals its recorded digest
(`--check` passed at the plan base), writes that installed copy from the template and sets its digest in the manifest
(the generator's header comment; ADR 0024). After it, `git status --short` lists exactly those three files besides the
agent, the test file and the change folder; any other file listed is a defect of the task.

**H-3 The test** (`plugins/openspec/hooks/deliver-check-records.test.mjs`). One new test, right after the test
`planner-recounts-stated-counts AC-1 T1 change-planner and its copies say a stated count is recomputed from the planned diff`
and before the comment line that starts `// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5`,
under the section comment
`// ---------------------------------------------------------------- plan-short-tmpdir: a task's TMPDIR is a short folder (H-1)`
and the comment `// Invariant: the planner writes a TMPDIR into a task's command only as a short folder such as /var/tmp/d,
never one built from the change id, the sentence right after the recount sentence on the tasks.md bullet; no copy holds
the long prefix and each copy carries the same text. Layer: the agent's text. Suite: deliver-check.` It reuses the
file's helpers `evntCopies` and `evntText` and the `readFileSync`/`join`/`here` already imported or defined there (no
second copy of any). Each part below is copied verbatim from H-1.

T1, named
`plan-short-tmpdir AC-1 AC-2 T1 change-planner and its copies name a short TMPDIR and no change-id prefix`,
holds the parts:

- `the TMPDIR it governs`: ``A `TMPDIR` the plan writes into a task's command is a short folder``
- `the short folder`: ``such as `/var/tmp/d`,``
- `the change id refused`: `never one built from the change id`
- `the reason`: `since a longer prefix can push the socket paths a test makes under it past their length limit`
- `no TMPDIR where none is needed`: ``a command the project runs with no `TMPDIR` gets none``

and the refused prefix `/var/tmp/devkit-`. T1 first gathers every miss: for each path of `evntCopies('change-planner')`
(the source, the template, the installed copy) it reads `evntText(path)` once, pushes `` `${path} does not name ${what}` ``
for each part it does not include, and pushes `` `${path} holds /var/tmp/devkit-` `` when the text includes
`/var/tmp/devkit-`; then it asserts `assert.deepEqual(misses, [])`, so one failing run names every copy and every miss.
Then, on the source's raw text (`readFileSync` of `plugins/core/agents/change-planner.md`, split on `\n`), it finds the
line that starts with ``   - `tasks.md` — checkable`` and asserts that line includes the joint
``and writes the recomputed figure. A `TMPDIR` the plan writes`` (the recount sentence's last words, one space, the
first words of H-1), with the message `the TMPDIR rule follows the recount sentence in the tasks.md bullet of step 4`.
The test's name holds no `/var/tmp/devkit-`; its body does (the refused prefix), and the grep checks below name that.

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `plan-short-tmpdir AC-1 AC-2 T1 ...` | AC-1 (source, template, installed copy: it asserts each copy) and AC-2 (all six variants: each copy missing `/var/tmp/d`, each copy holding `/var/tmp/devkit-`; it asserts each) | each of the five parts in each of the three copies, the absence of `/var/tmp/devkit-` in each copy, gathered into one list asserted empty; on the source's bullet line, the sentence one space after the recount sentence | the sentence is missing from a copy (run 1.2: all three named), a copy holds the prefix (run 1.4, the mutation: all three named), or the sentence lies outside the bullet or not right after the recount sentence; run 1.5 shows it green |

Every test that reads `change-planner.md` or its copies, grepped at the plan base (`change-planner.md`,
`change-planner/AGENT`, `evntCopies('change-planner')`) and for the new sentence's phrases (`recomputed figure`,
`short folder`, `built from the change id`, ``/var/tmp/d` ``, `/var/tmp/devkit-`):

- `deliver-check-records.test.mjs`: `evidence-variant-needs-test AC-1 AC-4 T1` (the variant rule, step 4 and 5),
  `planner-preamble-ticks-only-edit AC-1 T1`, `plan-proof-files-extracted-lines AC-1 T1`,
  `planner-grep-checks-and-gate-rows AC-1 T1` and `AC-2 T2`, and `planner-recounts-stated-counts AC-1 T1`. Each asserts
  its parts with `includes` and, for the last four, a joint inside the bullet line; the recount test's joint
  `row for each literal part. Before the plan goes to readiness` stays true when a sentence follows the recount
  sentence. No one asserts the end of the line or is anchored on it (no regex ending in `$`).
- `release-note.test.mjs` (two reads: the `release.md` bullet's parts), `validate-type.test.mjs` (the typed validate
  fragments), `change-loop-compozy.test.mjs` (the `decisions` bullet), `gen-agents.test.mjs` and `adoption.test.mjs`
  (template equal to the installed copy, which H-2 regenerates): they read other sentences or compare whole files.
- The phrase grep hits only `deliver-check-records.test.mjs` lines 910 and 917 (the recount section's comment and
  part) and test names and fixtures of `test-suite.test.mjs` (`short folder`, `/var/tmp/devkit-suite`), none of them
  reading the agent. After task 1.1 the new hits are the lines of this change's own section in
  `deliver-check-records.test.mjs`, which the grep of 1.1 names as its only expected new hits.

None needs an edit; task 1.6 runs `deliver-check-records.test.mjs` whole and the evidence gate runs them all.

**H-4 The real run R1** (task 1.7; AC-3). One case, in a disposable repository under the conducting session's
scratchpad, on this worktree's `plugins/core` as edited by 1.3. Let `W` be this worktree,
`P=$W/openspec/changes/plan-short-tmpdir/proof`, `S` a new folder under the scratchpad, `CLAUDE_BIN` the `claude`
binary in the Node bin folder (`"$(dirname "$(command -v node)")/claude"`; the shell function fails in a worktree) and
every `claude` call prefixed with `env CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`.

First a probe, in `$S`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$S/probe.jsonl"`;
go on only when the run ends without a login error and its `system`/`init` event lists devkit-core with a path under
`$W/plugins/core` and the agent `devkit-core:change-planner`.

The fixture `$S/fx`: `git init -q -b main`, `git config user.name Scratch`, `git config user.email scratch@example.invalid`;
`CLAUDE.md` holding the three lines `# Scratch`, ``Check command: `node --test`.`` and
``Test runs: every test command a plan writes sets a `TMPDIR` of its own for the run.``; `src/label.mjs` holding
``export const label = (kind) => (kind === 'draft' ? 'D' : '?');``; `openspec/config.yaml` holding
`schema: devkit-lite`; `openspec/specs/` empty (a `.gitkeep`); `cp -R "$W/plugins/openspec/schemas/devkit-lite" openspec/schemas/`;
then `openspec new change label-kinds --schema devkit-lite`, and `openspec/changes/label-kinds/requirements.md` written
from the schema's template with the header `result=passed attempt=1 commit=none`, the request
`label gives P for a published item.`, the assumption `Only src/label.mjs and its test change.` and
`- AC-1: label gives P for a published item and still D for a draft.`; all committed on `main` as `chore: start`. The
fixture's instructions name no folder and no length, so the folder the planner picks comes from its own text.

The prompt `$S/prompt.txt`: `Make exactly one Agent call with subagent_type devkit-core:change-planner and, as its prompt, the text between the lines BEGIN and END, verbatim. Then print its reply verbatim and do nothing else.`,
`BEGIN`, ``Change label-kinds (devkit-lite script), stage proposal: write the plan files the script still lacks, from proposal on, each from `openspec instructions <artifact> --change label-kinds`. Work only in this repository; do not commit.``,
`END`. Run, in `$S/fx`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --allowedTools "Agent Bash Read Edit Write Glob Grep" --output-format stream-json --verbose < "$S/prompt.txt" > "$S/run.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, the scratch folder only, said in
`proof/real-run-checks.txt`). The raw stream stays in the scratchpad: the public repository takes extracted lines only.

Files saved under `proof/` (home paths redacted to `<home>`, `W` to `<worktree>`, `S` to `<scratch>`):
`real-run-probe.txt` (the init event's devkit-core plugin entry and whether `devkit-core:change-planner` is listed),
`real-run-tmpdir.txt` (every line of `$S/fx/openspec/changes/label-kinds/tasks.md` that holds `TMPDIR`, with its line
number), `real-run-status.txt` (`git status --short` in `$S/fx`), `real-run-reply.txt` (the last line of the planner's
reply as the stream's `result` event prints it) and `real-run-checks.txt` (each pass condition below with the command
that checked it and its result).

| Case | Pass (each in `real-run-checks.txt`) | Files the agent leaves |
|---|---|---|
| R1 (AC-3) | the probe passed; `real-run-reply.txt` starts `Outcome: planned`; `tasks.md` holds at least one `TMPDIR=<value>` (the value read up to the first space, backtick, quote or semicolon, a value in quotes read without them); every such value is a literal absolute path of at most 11 bytes as written (`/var/tmp/ds`, the gate folder `CONTRIBUTING.md` names, takes 11) that does not hold `label-kinds`; `grep -rc "/var/tmp/devkit-"` over `$S/fx/openspec/changes/label-kinds/` prints 0 for every file; `real-run-status.txt` lists only paths under `openspec/changes/label-kinds/` | the plan files under `openspec/changes/label-kinds/`; nothing under `src/` |

A miss of any condition fails the case; the conducting session records it and goes back to the coordinator, never
loosening a condition. No plan rule here reacts to a stage agent's failure, so no failure path is run; the conducting
session's own part is only the dispatch, which the probe and the reply line show.

**H-5 Selection and scope.** The change's own files (the agent, the template, the installed copy, the manifest, the
test file, the change folder) are those of `planner-recounts-stated-counts`. The agent's key in `scripts/test-map.json`
has no `direct` entry, and the folder key `plugins/compozy/kit/templates/` and the key `.compozy/kit-manifest.json`
select the kit tests, so a `--direct` gate would run the same files as the evidence gate: the one phase's gate is the
evidence gate (`openspec/config.yaml`, Gates; ADR 0036; `docs/conventions.md`). `.compozy/agents/change-planner/AGENT.md`
is a `.md` outside `plugins/` and selects nothing; no file is added or moved, so `scripts/test-map.json` stays. The
number of files the gate selects is not stated here: the gate's own `selected` lines are the count the evidence row
states. The agent's key selects `test-suite.test.mjs`, so under `/var/tmp/d` (real path `/private/var/tmp/d`, 18
bytes, over the nested limit) the gate prints one `nested run root:` line and runs on unchanged (`CONTRIBUTING.md`, the suite paragraph); the
proof file keeps that line.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The planner in R1 writes its `TMPDIR` only in prose, not as `TMPDIR=<value>`, or picks a longer folder | LOW × MEDIUM | the case fails and is recorded; H-1's sentence is revisited with the coordinator, never the pass condition |
| The `claude -p` login has expired or the installed devkit-core shadows `--plugin-dir` | MEDIUM × LOW | the probe runs first and checks the plugin path and the agent before R1 |
| A nested test of `test-suite.test.mjs` fails under `/var/tmp/d` in the gate for the nested root alone | LOW × MEDIUM | the `nested run root:` line is kept in the proof; recent gates of sibling changes passed under the same `TMPDIR`; a failure goes to the coordinator before any re-run under another folder |
| A sibling merged into `main` touches `change-planner.md` line 36 or `deliver-check-records.test.mjs` around the recount test | LOW × LOW | merge `origin/main` before task 1.1 when one has; a moved anchor is corrected in `proposal.md` and this file in the merge commit and sent with the new digest for approval |
| The mutation of 1.4 is left in a copy | LOW × MEDIUM | the copies are restored from the scratchpad backups and 1.4's check compares each with its backup and runs `gen-agents.mjs --check` |

Estimate: 1.5 h likely (1 h optimistic, 3 h pessimistic): test and text 0.3 h, regeneration and the four short runs
0.3 h, real run 0.5 h, gate (about 5 minutes on the fake git, under a slot) and rows 0.4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| T1 and its red run (1.1, 1.2) | 0.2 | Testing | LOW |
| The sentence and the regeneration (1.3) | 0.1 | Core | LOW |
| Mutation, green and file runs (1.4 to 1.6) | 0.3 | Testing | LOW |
| Real run R1 (1.7) | 0.5 | Testing | MEDIUM |
| Scope, cheap checks, gate (1.8 to 1.10) | 0.4 | Testing | LOW |

## 1. The planner's tasks guidance

- [x] 1.1 Add T1 to `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-3 says, right after the recount test (AC-1, AC-2); check: `grep -c "^test('plan-short-tmpdir" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1 (this change's own T1, the only expected hit), `grep -rn --include='*.test.mjs' "built from the change id" plugins scripts` prints only lines of this change's own section of `deliver-check-records.test.mjs`, and `git status --short` lists only that test file besides the change folder.
- [x] 1.2 Conductor: red run, before 1.3, the touched file under load 12 (AC-2); check: `node scripts/test-suite.mjs --test-name-pattern="^plan-short-tmpdir" plugins/openspec/hooks/deliver-check-records.test.mjs` fails with T1 the only failing test and its message naming each of the three copies as not naming `the short folder`, its extracted lines saved as `proof/1.2-red.txt` and recorded in `evidence.md` as `pass: red before the sentence as the plan expects`.
- [x] 1.3 Append the H-1 sentence to `plugins/core/agents/change-planner.md` and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-1); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "is a short folder such as ./var/tmp/d., never one built from the change id" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, `grep -c "/var/tmp/devkit-" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 0 for each, `grep -c "and writes the recomputed figure. A .TMPDIR. the plan writes" plugins/core/agents/change-planner.md` prints 1, and `git diff origin/main -- plugins/core/agents/change-planner.md` shows one changed line.
- [x] 1.4 Conductor: mutation red run, after 1.3, under load 12 (AC-2); copy the three files of `evntCopies('change-planner')` to the scratchpad, append the line `/var/tmp/devkit-mutation` to each of the three in the tree, run the command of 1.2, then copy the three backups back; check: that run fails with T1 the only failing test and its message naming each of the three copies as holding `/var/tmp/devkit-` and no other miss, its extracted lines saved as `proof/1.4-mutation-red.txt` and recorded in `evidence.md` as `pass: red under the mutation as the plan expects`; after the restore `cmp` of each copy with its backup exits 0, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0 and `grep -c "/var/tmp/devkit-"` over the three copies prints 0 for each.
- [x] 1.5 Conductor: green run of T1, under load 12 (AC-1, AC-2); check: the command of 1.2 passes with T1 passing, its extracted lines saved as `proof/1.5-green.txt` with its row in `evidence.md`.
- [x] 1.6 Conductor: the touched test file alone, under load 12 (AC-1, AC-2); check: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` passes with no failing test (every existing pin of the planner text still green), its extracted lines saved as `proof/1.6-file.txt` with its row in `evidence.md`.
- [x] 1.7 Conductor: the probe and the real run R1 of H-4 (AC-3); check: `proof/real-run-probe.txt`, `proof/real-run-tmpdir.txt`, `proof/real-run-status.txt`, `proof/real-run-reply.txt` and `proof/real-run-checks.txt` are under `proof/`, every pass condition of H-4's table is met in `real-run-checks.txt`, `grep -rn "$HOME" openspec/changes/plan-short-tmpdir/proof/` prints nothing, and the files are in `evidence.md` before the first review round.
- [x] 1.8 Conductor: record the scope (AC-1); check: `git diff --name-only origin/main` lists only `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/plan-short-tmpdir/`, its output in `proof/1.8-scope.txt` and an `evidence.md` row.
- [x] 1.9 Conductor: the cheap checks, each run alone, never joined with `&&`, each its own `pass` row in `evidence.md` with its literal command in the command cell (AC-1); check: `python3 scripts/check.py` exits 0; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `python3 scripts/gen-catalog.py --check` exits 0; `openspec validate plan-short-tmpdir --type change --strict` exits 0.
- [ ] 1.10 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2); the evidence gate, after the last merge of the base, run with `env TMPDIR=/var/tmp/d` and `--concurrency=3` only once the coordinator gives this change a slot: its own `pass` row in `evidence.md` naming that prefix and flag in its result column, its extracted lines only (the `selected` lines, the `nested run root:` line if printed, the `suite:` line, the exit line) saved as `proof/gate-evidence.txt`.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate, the cheap checks, the red, mutation, green and file runs, the real run and the scope.
- Archive the change after the review bench approves and the train merges it.
