<!-- devkit-stage tasks result=passed attempt=1 commit=ee01de1493d1869cd9d9d97ef229a644f62990d8 -->
# Tasks

Change: `plan-proof-files-extracted-lines` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/stage-deliverables/spec.md](specs/stage-deliverables/spec.md)). Plan base: the branch at
`ee01de14` on `main` `3784d582` (train 105), before the sibling change `planner-preamble-ticks-only-edit`
(PR 496) lands; task 1.1 merges `origin/main` once it has. Script: `devkit-lite` (no `design.md`: the how
is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is
fixed below. Edited: `plugins/core/agents/change-planner.md` (one sentence appended),
`plugins/openspec/hooks/deliver-check-records.test.mjs` (one test), and the three files the generator
rewrites (`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`,
`.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`). Not edited: any existing
sentence of the agent (the sibling's sentence included), `scripts/test-map.json`, every hook, schema,
skill, other agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md`
line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034). After the plan approval
the plan files (`proposal.md`, this file, the spec delta and `release.md`) are not edited but for ticks:
each task's box is ticked here when the task is done, the loop reads the ticks here, and a tick does not
make the approval stale, while any other edit of a plan file does (ADR 0052 decision 3) and goes back to
the owner.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a
background command of the tool, never with a shell `&`; only under the machine slot the conducting session
holds, and no run while a train's whole suite holds the machine (redo a run it overlapped). On macOS with
`TMPDIR=/var/tmp` (the daemon socket path). A gate command below is written without the `env` prefix or a
concurrency flag; the `evidence.md` row keeps the literal command in its command cell and names the
prefix and flags in its result column (`docs/conventions.md`). **What a proof file keeps.** The repository
is public: a run's output saved under `openspec/changes/plan-proof-files-extracted-lines/proof/` keeps the
extracted lines only (the `selected` lines, each test's result line, the `ℹ pass` and `ℹ fail` lines,
the `suite:` line and the exit line `exit <code>`, which the conducting session appends from the run's
exit status since the runner prints none), never the raw log or a raw `claude -p` stream, with
every home path redacted before the first commit. Scratch files and raw outputs go to the conducting
session's scratchpad, never into the tree. The tasks marked `Conductor:` and the gate are the conducting
session's: each runs a test, a merge or a real session.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the planner's text says it (source agent) | T1, asserting each of the three parts, the place of the sentence on the `tasks.md` bullet and its order after the sibling's sentence | 1.2, 1.3, 1.4, 1.5, 1.8 |
| AC-1 | the generated copies say it (template, installed) | T1, asserting each of the three parts in each copy; `gen-agents.mjs --check` | 1.4, 1.5, 1.8, 1.9 |
| AC-2 | a planner run on a sample change whose plan has a gate task saving output under `proof/` (one variant: an OpenSpec change on `devkit-lite`) | the real run R1 (H-4) | 1.6 |
| AC-3 | the loop, the hooks and `deliver-check` behave as before | the scope check of 1.7 (no hook, schema or loop file in the diff) and the evidence gate's `--own-files` run over its selected test files, hooks' tests included | 1.7, 1.8 |

## The how

**H-1 The sentence** (`plugins/core/agents/change-planner.md`). In step 4, the bullet that starts
``   - `tasks.md` — checkable`` (line 36 at the plan base) ends, once task 1.1 has merged the sibling
change, with the sibling's sentence, whose last words are
`a tick does not make the approval stale, while any other edit of a plan file does.`. Append, on the same
line, one space after that period, this sentence and nothing else:

```
A task that saves a gate's output under `proof/` keeps the extracted lines only (the `selected` lines, the `suite:` line, the exit line), never the raw log, since a raw log carries paths and names the repository should not publish.
```

The lines it names are the ones `node scripts/test-suite.mjs` prints (`selected <file> by <paths>` and
`suite: <n> files, ...`, `scripts/test-suite.mjs`), which each selective gate part's evidence row already
copies (CLAUDE.md, Working rules), and the exit line `exit <code>` the saved proof files already end with
(the sibling's `proof/1.2-red.txt` and `proof/gate-evidence.txt`). No other line of the agent changes; the frontmatter `description` does not change, so
`docs/catalog.md` does not.

**H-2 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` (no flag) writes
`plugins/compozy/kit/templates/agents/change-planner/AGENT.md` with the source body unchanged and, because
`.compozy/kit-manifest.json` can be read and `.compozy/agents/change-planner/AGENT.md` equals its recorded
digest (the sibling's merge leaves them in step), writes that installed copy from the template and sets its
digest in the manifest (the generator's header comment; ADR 0024). After it, `git status --short` lists
exactly those three files besides the agent, the test file and the change folder; any other file listed is
a defect of the task.

**H-3 The test** (`plugins/openspec/hooks/deliver-check-records.test.mjs`). One new test, right after the
sibling's test `planner-preamble-ticks-only-edit AC-1 T1 change-planner and its copies say the plan files are not edited after the approval but for ticks`
and before the comment line that starts `// ---------------------------------------------------------------- selective-tests-by-map-2 AC-4, AC-5`,
under a section comment
`// ---------------------------------------------------------------- plan-proof-files-extracted-lines: a proof file keeps the extracted lines only (H-1)`
and the comment `// Invariant: the planner tells a task that saves a gate's output under proof/ to keep the extracted
lines only, never the raw log, and the sentence follows the ticks sentence on the tasks.md bullet; the
generated copies carry the same text. Layer: the agent's text. Suite: deliver-check.` It reuses the file's
helpers `evntCopies` and `evntText` and the `readFileSync`/`join`/`here` already imported or defined there
(no second copy of any). Name:
`plan-proof-files-extracted-lines AC-1 T1 change-planner and its copies say a proof file keeps the extracted lines only`.
It holds the parts, each copied verbatim from H-1:

- `the task it governs`: ``A task that saves a gate's output under `proof/` keeps the extracted lines only``
- `the lines kept`: ``(the `selected` lines, the `suite:` line, the exit line)``
- `the raw log refused`: `never the raw log, since a raw log carries paths and names the repository should not publish`

For each path of `evntCopies('change-planner')` and each `[what, part]`, it asserts
`evntText(path).includes(part)` with the message `` `${path} names ${what}` ``. Then, on the source's raw
text (`readFileSync` of `plugins/core/agents/change-planner.md`, split on `\n`), it finds the line that
starts with ``   - `tasks.md` — checkable`` and asserts that line includes
``while any other edit of a plan file does. A task that saves a gate's output under `proof/` `` (the
sibling's last words, one space, the first words of H-1), with the message
`the rule follows the ticks sentence in the tasks.md bullet of step 4`.

| Test | AC | What it asserts | Red when |
|---|---|---|---|
| `plan-proof-files-extracted-lines AC-1 T1 ...` | AC-1 (both variants) | each of the three parts in each of the three copies (source, template, installed: it asserts each copy), and, on the source's `tasks.md` bullet line, the sentence one space after the sibling's | the sentence is missing from any copy, lies outside the bullet or is not right after the sibling's sentence: the red run of 1.3 shows it red with the sentence absent |

Existing tests that read `change-planner.md` or its copies, grepped at the plan base for the bullet's words
(`checkable`, `one per discrete deliverable`, `never invent one`, `Validation tasks use the repo`) and for
`proof/`, `raw log` and `extracted`: none asserts the end of the edited line. The sibling's T1 asserts its
own parts with `includes` on that line, which an appended sentence keeps true. `release-note.test.mjs`
(the `**The release note**` bullet), `change-loop-compozy.test.mjs` (the `decisions` bullet),
`validate-type.test.mjs` (the typed validate command), `deliver-check-records.test.mjs` (the variant rule)
and `gen-agents.test.mjs` / `adoption.test.mjs` (template equals installed copy) read other sentences or
compare whole files that H-2 regenerates; none needs an edit, and the evidence gate runs them all.

**H-4 The real run R1** (task 1.6; AC-2). One case, in a disposable repository under the conducting
session's scratchpad, on this worktree's `plugins/core` as edited by 1.4. Let `W` be this worktree,
`P=$W/openspec/changes/plan-proof-files-extracted-lines/proof`, `S` a new folder under the scratchpad,
`CLAUDE_BIN` the `claude` binary in the Node bin folder (`"$(dirname "$(command -v node)")/claude"`; the
shell function fails in a worktree) and every `claude` call prefixed with
`env CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`. The worktree guard refuses a compound git command against
another repository and any command with the word git inside a path: the fixture's commands are written to a
script file under `$S` and run with `sh <file>`, one plain command per call otherwise.

First a probe, in `$S`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$S/probe.jsonl"`;
go on only when the run ends without a login error and its `system`/`init` event lists devkit-core with a
path under `$W/plugins/core` and the agent `devkit-core:change-planner`.

The fixture `$S/fx`, a no-behaviour refactor so that `skip_specs` applies and the `devkit-lite` planner
does not escalate to the full schema (the sibling's first fixture added behaviour and its planner
escalated): `git init -q -b main`, `git config user.name Scratch`,
`git config user.email scratch@example.invalid`; `CLAUDE.md` holding `# Scratch` and
``Check command: `node --test`.``; `src/label.mjs` holding
``export const label = (kind) => (kind === 'draft' ? 'D' : '?');``; `src/label.test.mjs` holding a
`node:test` test that asserts `label('draft')` is `'D'` and `label('other')` is `'?'`;
`openspec/config.yaml` holding `schema: devkit-lite`; `openspec/specs/` empty (a `.gitkeep`);
`cp -R "$W/plugins/openspec/schemas/devkit-lite" openspec/schemas/`; then
`openspec new change label-table --schema devkit-lite`, and
`openspec/changes/label-table/requirements.md` written from the schema's template with the header
`result=passed attempt=1 commit=none`, the request
`Refactor src/label.mjs to read its labels from a lookup table instead of a conditional; no behaviour changes.`,
the assumptions `Only src/label.mjs changes; src/label.test.mjs stays as it is.` and
`The check command's output is kept as evidence under the change's proof/ folder.`, and the criteria
`- AC-1: no behaviour changes: label still gives D for a draft and ? for any other kind.` and
`- AC-2: the check command's output is kept as evidence under the change's proof/ folder.`; all committed
on `main` as `chore: start`. The sibling built the same layout at the same `main` and its planner's
`openspec instructions` calls resolved.

The prompt `$S/prompt.txt`: `Make exactly one Agent call with subagent_type devkit-core:change-planner and, as its prompt, the text between the lines BEGIN and END, verbatim. Then print its reply verbatim and do nothing else.`,
`BEGIN`, ``Change label-table (devkit-lite script), stage proposal: write the plan files the script still lacks, from proposal on, each from `openspec instructions <artifact> --change label-table`. Work only in this repository; do not commit.``,
`END`. Run, in `$S/fx`: `"$CLAUDE_BIN" -p --model sonnet --plugin-dir "$W/plugins/core" --allowedTools "Agent Bash Read Edit Write Glob Grep" --output-format stream-json --verbose < "$S/prompt.txt" > "$S/run.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, the scratch folder only,
said in `proof/real-run-checks.txt`). The raw stream and the fixture's whole `tasks.md` stay in the
scratchpad: the public repository takes extracted lines only.

Files saved under `proof/` (home paths redacted to `<home>`, `W` to `<worktree>`, `S` to `<scratch>`):
`real-run-probe.txt` (the init event's devkit-core plugin entry and whether `devkit-core:change-planner`
is listed), `real-run-proof-lines.txt` (each line of `$S/fx/openspec/changes/label-table/tasks.md` that
holds `proof/`, with its line number), `real-run-status.txt` (`git status --short` in `$S/fx`),
`real-run-reply.txt` (the last line of the planner's reply as the stream's `result` event prints it) and
`real-run-checks.txt` (each pass condition below with the command that checked it and its result).

| Case | Pass (each in `real-run-checks.txt`) | Files the agent leaves |
|---|---|---|
| R1 (AC-2) | the probe passed; `real-run-reply.txt` starts `Outcome: planned`; `real-run-proof-lines.txt` is not empty (the plan has a task that saves output under `proof/`); in the fixture's `tasks.md`, its lines joined with spaces, at least one occurrence of `proof/` has, in the 300 characters before it and the 300 after it, a case-insensitive match of `extract` and a case-insensitive match of `raw` (the extracted-lines wording near the `proof/` mention); `real-run-status.txt` lists only paths under `openspec/changes/label-table/`; `grep -rn "$HOME" proof/` prints nothing | the plan files under `openspec/changes/label-table/`; nothing under `src/` |

No plan rule here reacts to a stage agent's failure, so no failure path is run; the conducting session's
own part is only the dispatch, which the probe and the reply line show.

**H-5 Selection and scope.** The change's own files (the agent, the template, the installed copy, the
manifest, the test file, the change folder) are the sibling's: at the same `main` `3784d582` they selected
35 test files in both tiers (`--own-files` and `--own-files --direct`; the sibling's
`proof/gate-evidence.txt`): the agent's key has no `direct` entry, and the folder key
`plugins/compozy/kit/templates/` and `.compozy/kit-manifest.json` select the kit tests. A `--direct` phase
gate would run the same files as the evidence gate, so the one phase's gate is the evidence gate
(`openspec/config.yaml`, Gates). `.compozy/agents/change-planner/AGENT.md` is a `.md` outside `plugins/`
and selects nothing; no file is added or moved, so `scripts/test-map.json` stays. The gate's own
`selected` lines after task 1.1's merge are the count the evidence row states.

| Risk | Probability × impact | Mitigation |
|---|---|---|
| PR 496 is not on `main` when implementation would start | MEDIUM × LOW | task 1.1 waits for it; no other task starts before 1.1's check passes |
| The merge of task 1.1 brings other edits to `change-planner.md` or `deliver-check-records.test.mjs` that move H-1's or H-3's anchor | LOW × LOW | the anchors are words, not line numbers; a moved anchor is corrected in `proposal.md` and this file in the merge commit and sent with the new digest for approval |
| The planner in R1 writes no task that saves output under `proof/`, or words the rule without both `extract` and `raw` near it | LOW × MEDIUM | the fixture's AC-2 and assumption ask for the check output under `proof/`; the pass condition reads a 300-character window each side; on a miss the case fails and is reported to the coordinator, never the condition loosened |
| The planner escalates to the full schema | LOW × MEDIUM | the fixture is a no-behaviour refactor (`skip_specs`), the shape the sibling's second run passed with; an escalation fails the case and goes to the coordinator |
| The `claude -p` login has expired or the installed devkit-core shadows `--plugin-dir` | MEDIUM × LOW | the probe runs first and checks the plugin path and the agent before R1 |

Estimate: 1.5 h likely (1 h optimistic, 3 h pessimistic): merge 0.1 h, text and test 0.4 h, regeneration
0.1 h, real run 0.5 h, gate about 5 minutes on the fake git plus rows 0.4 h.

## 1. The planner's tasks guidance

- [x] 1.1 Conductor: once PR 496 (`planner-preamble-ticks-only-edit`) is on `main`, merge `origin/main` into this branch (AC-1); check: `grep -c "a tick does not make the approval stale, while any other edit of a plan file does." plugins/core/agents/change-planner.md` prints 1, `grep -c "planner-preamble-ticks-only-edit AC-1 T1" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1, and `git status --short` lists nothing outside `openspec/changes/plan-proof-files-extracted-lines/`.
- [x] 1.2 Add T1 to `plugins/openspec/hooks/deliver-check-records.test.mjs` as H-3 says, right after the sibling's test (AC-1); check: `grep -c "plan-proof-files-extracted-lines AC-1 T1" plugins/openspec/hooks/deliver-check-records.test.mjs` prints 1 and `git status --short` lists only that file besides the change folder.
- [x] 1.3 Conductor: red run, before 1.4 (AC-1); check: `node scripts/test-suite.mjs --test-name-pattern="^plan-proof-files-extracted-lines" plugins/openspec/hooks/deliver-check-records.test.mjs` fails with T1 the only failing test, its extracted lines (the test's result line, `ℹ pass`, `ℹ fail`, `suite:`, `exit`) saved as `proof/1.3-red.txt` and recorded in `evidence.md` as `pass: red before the sentence as the plan expects`.
- [x] 1.4 Append the H-1 sentence to `plugins/core/agents/change-planner.md` and run `node plugins/compozy/kit/scripts/gen-agents.mjs` (H-2) (AC-1); check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `grep -c "never the raw log, since a raw log carries paths and names the repository should not publish" plugins/core/agents/change-planner.md plugins/compozy/kit/templates/agents/change-planner/AGENT.md .compozy/agents/change-planner/AGENT.md` prints 1 for each, `grep -c "plan file does. A task that saves a gate" plugins/core/agents/change-planner.md` prints 1, and `git diff origin/main -- plugins/core/agents/change-planner.md` shows one changed line.
- [x] 1.5 Conductor: green run of T1 (AC-1); check: the command of 1.3 passes, its extracted lines saved as `proof/1.5-green.txt` with its row in `evidence.md`.
- [x] 1.6 Conductor: the probe and the real run R1 of H-4 (AC-2); check: `proof/real-run-probe.txt`, `proof/real-run-proof-lines.txt`, `proof/real-run-status.txt`, `proof/real-run-reply.txt` and `proof/real-run-checks.txt` are under `proof/`, every pass condition of H-4's table is met in `real-run-checks.txt`, `grep -rn "$HOME" proof/` prints nothing, no raw stream is under `proof/`, and the files are in `evidence.md` before the first review round.
- [x] 1.7 Conductor: record the scope (AC-3); check: `git diff --name-only origin/main` lists only `.compozy/agents/change-planner/AGENT.md`, `.compozy/kit-manifest.json`, `plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, `plugins/core/agents/change-planner.md`, `plugins/openspec/hooks/deliver-check-records.test.mjs` and files under `openspec/changes/plan-proof-files-extracted-lines/`, its output in `proof/1.7-scope.txt` and an `evidence.md` row.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3); the evidence gate: its own `pass` row in `evidence.md`, its extracted lines only (the `selected` lines, the `suite:` line, the exit line) saved as `proof/gate-evidence.txt`.
- [x] 1.9 Conductor: the cheap checks, each its own `pass` row in `evidence.md` (AC-1, AC-3); check: `python3 scripts/check.py`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check` and `openspec validate plan-proof-files-extracted-lines --type change --strict`, each run alone, each exit 0.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate's parts, the red and green runs and R1.
- Archive the change after the review bench approves and the train merges it.
