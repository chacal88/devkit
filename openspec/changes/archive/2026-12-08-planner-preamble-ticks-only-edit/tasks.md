<!-- devkit-stage tasks result=passed attempt=1 commit=f9d22c7b42395c8d3420a2d06a4dda3523d5d471 -->
# Tasks

Change: `planner-preamble-ticks-only-edit` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Plan base: the branch at
`f9d22c7b` on `main` `3784d582` (train 105). Script: `devkit-lite` (no `design.md`: the how is below,
H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/core/agents/change-planner.md` (one sentence appended),
`plugins/openspec/hooks/deliver-check-records.test.mjs` (one test), and the three files the generator
rewrites (`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
`.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`). Not edited: any existing
sentence of the agent, `scripts/test-map.json`, every hook, schema, skill, other agent, document, ADR and
`openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR:
`release.md` carries the release (ADR 0034). After the plan approval the plan files (`proposal.md`, this
file, the spec delta and `release.md`) are not edited but for ticks: each task's box is ticked here when
the task is done, the loop reads the ticks here, and a tick does not make the approval stale, while any
other edit of a plan file does (ADR 0052 decision 3) and goes back to the owner.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`; only under the machine slot the conducting session
holds, and no run while a train's whole suite holds the machine (redo a run it overlapped). On macOS with
`TMPDIR=/var/tmp` (the daemon socket path). A gate command below is written without the `env` prefix or a
concurrency flag; the `evidence.md` row keeps the literal command in its command cell and names the
prefix and flags in its result column (`docs/conventions.md`). Each run's output is saved, as printed,
under `openspec/changes/planner-preamble-ticks-only-edit/proof/`, with every home path redacted before
the first commit. Scratch files go to the conducting session's scratchpad, never into the tree. The
tasks marked `Conductor:` and the gate are the conducting session's: each runs a test or a real session.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the planner's text says it (source agent) | T1, asserting each of the three parts and the place of the sentence | 1.1, 1.2, 1.3, 1.4, 1.7 |
| AC-1 | the generated copies say it (template, installed) | T1, asserting each of the three parts in each copy; `gen-agents.mjs --check` | 1.3, 1.4, 1.7 |
| AC-2 | a planner run on a sample change (one variant: an OpenSpec change on `devkit-lite`) | the real run R1 (H-4) | 1.5 |
| AC-3 | the loop, the hooks and `deliver-check` behave as before | the scope check of 1.6 (no hook, schema or loop file in the diff) and the evidence gate's `--own-files` run over the 35 selected test files, hooks' tests included | 1.6, 1.7 |

## The how

**H-1 The sentence** (`plugins/core/agents/change-planner.md`). In step 4, the bullet that starts
``   - `tasks.md` — checkable`` (line 36 at the plan base) ends with `never invent one.`. Append, on the same
line, one space after that period, this sentence and nothing else:

```
In OpenSpec mode, the preamble of `tasks.md` (the lines before its first section) says that the plan files, `tasks.md` included, are not edited after the plan approval but for ticks: each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there, and a tick does not make the approval stale, while any other edit of a plan file does.
```

Every claim in it is true at the plan base: the loop reads the ticks in `tasks.md` (`openspec/specs/change-stages/spec.md`,
the checker offers no stage after the implementation while a task is unticked); the approval digest
reads every checkbox of `tasks.md` as unticked (`plugins/openspec/hooks/deliver-check.mjs`, "a tick is no
plan edit"); an edit of `proposal.md`, `tasks.md`, a spec delta or `release.md` makes the approval stale
(ADR 0052 decision 3; `plugins/openspec/schemas/devkit-lite/schema.yaml`, the approval stage). No other
line of the agent changes; the frontmatter `description` does not change, so `docs/catalog.md` does not.

**H-2 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` (no flag) writes
`plugins/compozy/kit/templates/agents/change-planner/AGENT.md` with the source body unchanged and, because
`.compozy/kit-manifest.json` can be read and `.compozy/agents/change-planner/AGENT.md` equals its recorded
digest at the plan base, writes that installed copy from the template and sets its digest in the manifest
(the generator's header comment). After it, `git status --short` lists exactly those three files besides
the agent, the test file and the change folder; any other file listed is a defect of the task.

**H-3 The test** (`plugins/openspec/hooks/deliver-check-records.test.mjs`). One new test, after the test
`plan-real-run-combined-outcomes AC-3 T2 the reviewer and its copies point to the combined real run` and
before the comment line that starts `// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5`,
under a section comment
`// ---------------------------------------------------------------- planner-preamble-ticks-only-edit: ticks are the only edit after the approval (H-1)`
and the comment `// Invariant: the planner tells the plan's tasks.md preamble to say that the plan files are not
edited after the plan approval but for ticks, which the loop reads and which do not stale the approval;
the generated copies carry the same text. Layer: the agent's text. Suite: deliver-check.` It reuses the
file's helpers `evntCopies` and `evntText` (no second copy of either). Name:
`planner-preamble-ticks-only-edit AC-1 T1 change-planner and its copies say the plan files are not edited after the approval but for ticks`.
It holds the parts, each copied verbatim from H-1:

- `the preamble rule`: ``In OpenSpec mode, the preamble of `tasks.md` (the lines before its first section) says that the plan files, `tasks.md` included, are not edited after the plan approval but for ticks``
- `the ticks the loop reads`: ``each task's box is ticked in `tasks.md` when the task is done, the loop reads the ticks there``
- `the approval kept`: `a tick does not make the approval stale, while any other edit of a plan file does`

For each path of `evntCopies('change-planner')` and each `[what, part]`, it asserts
`evntText(path).includes(part)` with the message `` `${path} names ${what}` ``. Then, on the source's raw
text (`readFileSync` of `plugins/core/agents/change-planner.md`, split on `\n`), it finds the line that
starts with ``   - `tasks.md` — checkable`` and asserts that line includes the first part, with the message
`the rule is in the tasks.md bullet of step 4`.

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `planner-preamble-ticks-only-edit AC-1 T1 ...` | AC-1 (both variants) | each of the three parts in each of the three copies (source, template, installed: it asserts each copy), and the first part on the `tasks.md` bullet's line of the source | the sentence is missing from any copy or lies outside the bullet: run (a) of 1.2 shows it red with the sentence absent |

Existing tests that read `change-planner.md` or its copies, grepped at the plan base for the bullet's words
(`checkable`, `one per discrete deliverable`, `never invent one`, `Validation tasks use the repo`) and for
`preamble`: none asserts the edited line. `release-note.test.mjs` (the `**The release note**` bullet and
the copies' `release.md`), `change-loop-compozy.test.mjs` (the `decisions` bullet),
`validate-type.test.mjs` (the typed validate command), `deliver-check-records.test.mjs` (the variant rule)
and `gen-agents.test.mjs` / `adoption.test.mjs` (template equals installed copy) read other sentences or
compare whole files that H-2 regenerates; none needs an edit, and the evidence gate runs them all.

**H-4 The real run R1** (task 1.5; AC-2). One case, in a disposable repository under the conducting
session's scratchpad, on this worktree's `plugins/core` as edited by 1.3. Let `W` be this worktree,
`P=$W/openspec/changes/planner-preamble-ticks-only-edit/proof`, `S` a new folder under the scratchpad,
`CLAUDE_BIN` the `claude` binary in the Node bin folder (`"$(dirname "$(command -v node)")/claude"`; the
shell function fails in a worktree) and every `claude` call prefixed with
`env CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`.

First a probe, in `$S`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$S/probe.jsonl"`;
go on only when the run ends without a login error and its `system`/`init` event lists devkit-core with a
path under `$W/plugins/core` and the agent `devkit-core:change-planner`.

The fixture `$S/fx`: `git init -q -b main`, `git config user.name Scratch`, `git config user.email scratch@example.invalid`;
`CLAUDE.md` holding `# Scratch` and ``Check command: `node --test`.``; `src/label.mjs` holding
``export const label = (kind) => (kind === 'draft' ? 'D' : '?');``; `openspec/config.yaml` holding
`schema: devkit-lite`; `openspec/specs/` empty (a `.gitkeep`); `cp -R "$W/plugins/openspec/schemas/devkit-lite" openspec/schemas/`;
then `openspec new change label-kinds --schema devkit-lite`, and `openspec/changes/label-kinds/requirements.md`
written from the schema's template with the header `result=passed attempt=1 commit=none`, the request
`label gives P for a published item.`, the assumption `Only src/label.mjs and its test change.` and
`- AC-1: label gives P for a published item and still D for a draft.`; all committed on `main` as `chore: start`.
At the plan base this fixture was built once in a scratchpad and `openspec status --change label-kinds`
listed the `devkit-lite` artifacts, so the planner's `openspec instructions` calls resolve.

The prompt `$S/prompt.txt`: `Make exactly one Agent call with subagent_type devkit-core:change-planner and, as its prompt, the text between the lines BEGIN and END, verbatim. Then print its reply verbatim and do nothing else.`,
`BEGIN`, ``Change label-kinds (devkit-lite script), stage proposal: write the plan files the script still lacks, from proposal on, each from `openspec instructions <artifact> --change label-kinds`. Work only in this repository; do not commit.``,
`END`. Run, in `$S/fx`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --allowedTools "Agent Bash Read Edit Write Glob Grep" --output-format stream-json --verbose < "$S/prompt.txt" > "$S/run.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, the scratch folder only,
said in `proof/real-run-checks.txt`). The raw stream stays in the scratchpad: the public repository takes
extracted lines only.

Files saved under `proof/` (home paths redacted to `<home>`, `W` to `<worktree>`, `S` to `<scratch>`):
`real-run-probe.txt` (the init event's devkit-core plugin entry and whether `devkit-core:change-planner`
is listed), `real-run-preamble.txt` (the lines of `$S/fx/openspec/changes/label-kinds/tasks.md` from its
first line to the line before its first line that starts with `## `), `real-run-status.txt`
(`git status --short` in `$S/fx`), `real-run-reply.txt` (the last line of the planner's reply as the
stream's `result` event prints it) and `real-run-checks.txt` (each pass condition below with the command
that checked it and its result).

| Case | Pass (each in `real-run-checks.txt`) | Files the agent leaves |
|---|---|---|
| R1 (AC-2) | the probe passed; `real-run-reply.txt` starts `Outcome: planned`; `real-run-preamble.txt` is not empty; its lines joined with spaces match, case-insensitive, `approv.{0,240}tick` or `tick.{0,240}approv`, and that match also matches `not edited\|no edit\|only\|but for\|except\|other than` (ticks are the only edit allowed after the approval); `real-run-status.txt` lists only paths under `openspec/changes/label-kinds/` | the plan files under `openspec/changes/label-kinds/`; nothing under `src/` |

No plan rule here reacts to a stage agent's failure, so no failure path is run; the conducting session's
own part is only the dispatch, which the probe and the reply line show.

**H-5 Selection and scope.** Simulated with `selectTests` at the plan base, the change's own files (the
agent, the template, the installed copy, the manifest, the test file, the change folder) select the same
35 test files in both tiers (`--own-files` and `--own-files --direct`: the agent's key has no `direct`
entry, and the folder key `plugins/compozy/kit/templates/` and `.compozy/kit-manifest.json` select the kit
tests). A `--direct` phase gate would run the same files as the evidence gate, so the one phase's gate is
the evidence gate (`openspec/config.yaml`, Gates). `.compozy/agents/change-planner/AGENT.md` is a `.md`
outside `plugins/` and selects nothing; no file is added or moved, so `scripts/test-map.json` stays.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The planner in R1 words the preamble without both "tick" and "approv" near each other | LOW × MEDIUM | the pass condition reads a 240-character window; on a miss the case fails and H-1's sentence is revisited with the owner, never the condition |
| The `claude -p` login has expired or the installed devkit-core shadows `--plugin-dir` | MEDIUM × LOW | the probe runs first and checks the plugin path and the agent before R1 |
| A sibling merged into `main` touches `change-planner.md` or `deliver-check-records.test.mjs` | LOW × LOW | merge `origin/main` before 1.1; a moved anchor is corrected in `proposal.md` and this file in the merge commit |

Estimate: 1.5 h likely (1 h optimistic, 3 h pessimistic): text and test 0.5 h, regeneration 0.1 h, real
run 0.5 h, gate about 5 minutes on the fake git plus rows 0.4 h.

## 1. The planner's tasks guidance

- [x] 1.1 Add T1 to `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-3 says (AC-1); check: `grep -c "planner-preamble-ticks-only-edit AC-1 T1" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1 and `git status --short` lists only that file besides the change folder.
- [x] 1.2 Conductor: red run (a), before 1.3 (AC-1); check: `node scripts/test-suite.mjs --test-name-pattern="^planner-preamble-ticks-only-edit" plugins/openspec/hooks/deliver-check-records.test.mjs` fails with T1 the only failing test, its output saved as `proof/1.2-red.txt` and recorded in `evidence.md` as `pass: red before the sentence as the plan expects`.
- [x] 1.3 Append the H-1 sentence to `plugins/core/agents/change-planner.md` and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-1); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "but for ticks" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, and `git diff origin/main -- plugins/core/agents/change-planner.md` shows one changed line.
- [x] 1.4 Conductor: green run of T1 (AC-1); check: the command of 1.2 passes, its output saved as `proof/1.4-green.txt` with its row in `evidence.md`.
- [x] 1.5 Conductor: the probe and the real run R1 of H-4 (AC-2); check: `proof/real-run-probe.txt`, `proof/real-run-preamble.txt`, `proof/real-run-status.txt`, `proof/real-run-reply.txt` and `proof/real-run-checks.txt` are under `proof/`, every pass condition of H-4's table is met in `real-run-checks.txt`, `grep -rn "$HOME" proof/` prints nothing, and the files are in `evidence.md` before the first review round.
- [x] 1.6 Conductor: record the scope (AC-3); check: `git diff --name-only origin/main` lists only `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/planner-preamble-ticks-only-edit/`, its output in `proof/1.6-scope.txt` and an `evidence.md` row.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3); the evidence gate: its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line saved under `proof/`.
- [x] 1.8 Conductor: the cheap checks, each its own `pass` row in `evidence.md` (AC-3); check: `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and `openspec validate planner-preamble-ticks-only-edit --type change --strict` each exit 0.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate's parts, the red and green runs and R1.
- Archive the change after the review bench approves and the train merges it.
