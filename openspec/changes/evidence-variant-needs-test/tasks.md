<!-- devkit-stage tasks result=passed attempt=1 commit=b990aa09091017882717babecbb2a5b8cc4dafdf -->
# Tasks

Change: `evidence-variant-needs-test` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/stage-deliverables/spec.md`, `release.md`). Plan base:
`b990aa0`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Not edited: any existing sentence of either agent, `plugins/openspec/hooks/deliver-check.mjs`,
`openspec/config.yaml`, the OpenSpec schemas, `plugins/core/agents/plan-readiness-reviewer.md`,
`.compozy/kit-manifest.json`, `docs/catalog.md`, any existing test. No test file is added. No task bumps
a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release
(ADR 0034). Every new test's name starts `evidence-variant-needs-test AC-`. Run every test file through
`node scripts/test-suite.mjs`, never bare `node --test`; on the Avell prefix every test command with
`TMPDIR=/var/tmp` and put fnm v26's `bin` first on `PATH` for `openspec`. Run the gate as a background
command of the tool (never with a shell `&`), with no other suite running on the machine, and save its
output, as printed, under `openspec/changes/evidence-variant-needs-test/proof/`. Leave no scratch file
in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `plan-names-each-variant` | 1.1, 1.2, 1.5, 1.6 (pd), 1.7 |
| AC-2 | `verifier-proves-each-variant` | 1.1, 1.2, 1.5, 1.6 (va, vb, vc), 1.7 |
| AC-3 | `verifier-records-the-gap` | 1.1, 1.2, 1.5, 1.6 (va, vb, vc), 1.7 |
| AC-4 | `copies-regenerated` | 1.1, 1.3, 1.5, 1.7 |
| AC-5 | `rule-is-pinned` | 1.1, 1.4, 1.5, 1.7 |
| AC-6 | `real-runs-recorded` | 1.6 |

## The how

**H-1 The verifier** (`plugins/core/agents/pr-verifier.md`). Two additions, no sentence reworded.

V-1, in `## Method`, the `Always:` list: a new bullet directly after the bullet that starts
`- For each acceptance criterion, find the proof that covers it.` (line 46 at the plan base), before the
blank line and `Per kind of surface touched:`, on one line:

```
- **Each variant of a criterion is proven on its own.** A criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative; a combination of two lists is a variant only when the criterion names the combination. Each variant needs its own proof: a test or a run that exercises that variant. Reading code, a diff or an agent's text proves no behaviour; for a criterion about a file's text, a command that checks that variant's text counts. A variant left to reading that the environment could have proven (a test or a run could exercise it here) is a defect: the proof reads `fail: <variant>: proven only by reading` and the outcome is `defect-found`, with the criterion row's last cell reading `fail: <variant>: proven only by reading`, naming the unproven variant. A variant the environment cannot produce reads `no proof: <variant>: <reason>`, which alone is not a failure; when it is the worst result, the criterion row's last cell reads `no proof: <variant>: <reason>` likewise.
```

V-2, in `## Delivers`, item 1: append to the end of the bullet that starts `- A table with one row per
acceptance criterion:` (line 64), after `never leave a criterion without a row.`, on the same line, one
space before it:

```
A criterion with variants keeps one row: its proof cell names each variant with its proof, and its last cell holds the worst result among them (`fail`, then `no proof`, then `pass`), so it starts with `pass` only when every variant is proven. When a variant fails, the last cell reads `fail: <variant>: proven only by reading`, naming the unproven variant, never a bare `fail`; when `no proof` is the worst result it reads `no proof: <variant>: <reason>`, likewise naming the variant.
```

`## Returns` is not edited: `defect-found` and "Criteria with "no proof" still count as verified" already
say what V-1 relies on. Tests that pin this file's text read it by `includes`/`match` of sentences these
additions do not touch (`deliver-check-records.test.mjs` T74, `deliver-check-cli.test.mjs` `format:
pr-verifier ...`, `train-head-gate.test.mjs` T14 over the three copies, `change-loop-compozy.test.mjs`,
`delivery-train-after.test.mjs`); none needs an edit, and the gate runs them (H-4).

**H-2 The planner** (`plugins/core/agents/change-planner.md`). Two additions, no sentence reworded.

P-1, in step 4: a new sub-bullet directly after the bullet that starts ``   - `tasks.md` — checkable``
(line 36), indented three spaces as its siblings, on one line:

```
   - **Each variant of a criterion has its proof.** An acceptance criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative; a combination of two lists is a variant only when the criterion names the combination. The plan's test table names, for each variant, the test or the real run that covers it; one test serves several variants only when it asserts each, and that test's row in the test table says it asserts each of them. A variant no test can cover takes a real run or a named command, never reading the code.
```

P-2, in step 5: a new line directly after `   - Every acceptance criterion is covered by at least one task.`
(line 45):

```
   - Every variant of every acceptance criterion has its own test, real run or command in the test table, and a test shared by several variants has a row that says it asserts each of them.
```

Tests that read this file (`change-loop-compozy.test.mjs`, `release-note.test.mjs`, `validate-type.test.mjs`)
match other sentences; none needs an edit.

**H-3 The generated copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
`plugins/compozy/kit/templates/agents/<role>/AGENT.md` with the source body unchanged, so H-1 and H-2
change `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` and
`plugins/compozy/kit/templates/agents/change-planner/AGENT.md`, and `--check` exits 1 until it runs.
`.compozy/agents/pr-verifier/AGENT.md` and `.compozy/agents/change-planner/AGENT.md` are not written by
the generator; `plugins/compozy/kit/scripts/adoption.test.mjs` (`the <role> agent is the shipped template,
byte for byte`) fails until each equals its rendered template. At the plan base each installed copy is
byte-equal to its template (`diff` prints nothing), so the repository's practice holds: copy each template
over its installed file (`cp`). No other agent has a copy of these two files; `.compozy/kit-manifest.json`
is not edited (no test reads a digest's value).

**H-4 The test map** (`scripts/test-map.json`, `files` only). In the list of the key
`plugins/core/agents/change-planner.md` add `plugins/openspec/hooks/deliver-check-records.test.mjs`
between `plugins/openspec/hooks/change-loop-compozy.test.mjs` and `plugins/openspec/hooks/flow-check.test.mjs`,
keeping the list sorted: T1 now reads that file. The `pr-verifier.md` key already lists it. No file is added
or moved, so no other key changes. Simulated with `selectTests` at the plan base, the change's own files
(both agents, both templates, both installed copies, the test file, the map, the change folder) select 35
test files in both tiers (`--own-files` and `--own-files --direct`: neither agent key has a `direct` entry,
and the folder key `plugins/compozy/kit/templates/` selects most of them).

**H-5 The tests.** New tests only, in `plugins/openspec/hooks/deliver-check-records.test.mjs`, the file of
T74 (the verifier's text), directly after T74 and before the `selective-tests-by-map-2 AC-4, AC-5` comment
block, under a section comment `// ---- evidence-variant-needs-test: each variant of a criterion has its own
proof (H-1, H-2)` and the comment `// Invariant: the planner names a proof for each variant a criterion
names and the verifier proves each one, recording the worst result in one row; the generated copies carry
the same text. Layer: the agents' text. Suite: deliver-check.` Helpers: `const evntCopies = (role) =>
[`plugins/core/agents/${role}.md`, `plugins/compozy/kit/templates/agents/${role}/AGENT.md`,
`.compozy/agents/${role}/AGENT.md`];` and `const evntText = (path) => readFileSync(join(here, '..', '..',
'..', path), 'utf8').replace(/\s+/g, ' ');`. Each test loops over the role's three copies and, for each
`[what, part]` pair below, asserts `evntText(path).includes(part)` with the message `` `${path} names
${what}` ``; each part is copied verbatim from H-1 or H-2.

The test table lives in this `tasks.md` (devkit-lite plans have no `design.md`):

| Test | AC | What it asserts, one assertion per variant | Mutation (task 1.5) |
|---|---|---|---|
| `evidence-variant-needs-test AC-1 AC-4 T1 change-planner and its copies name a proof for each variant of a criterion` | AC-1, AC-4, AC-5 | in each of the three copies (source, template, installed): the variant (`An acceptance criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative`), the combination (`a combination of two lists is a variant only when the criterion names the combination`), the test table (`The plan's test table names, for each variant, the test or the real run that covers it`), one test for several (`one test serves several variants only when it asserts each`), a variant no test covers (`A variant no test can cover takes a real run or a named command, never reading the code`), the cross-check (`Every variant of every acceptance criterion has its own test, real run or command in the test table`) | M1: delete P-1 from the source; M4: delete P-2 from `.compozy/agents/change-planner/AGENT.md` |
| `evidence-variant-needs-test AC-2 AC-4 T2 pr-verifier and its copies need a proof that exercises each variant` | AC-2, AC-4, AC-5 | in each of the three copies: the variant (`A criterion that names alternatives ("a change or an archive", a list of states, types or sources) has one variant per alternative`), the combination (as T1), the proof (`Each variant needs its own proof: a test or a run that exercises that variant`), reading (`Reading code, a diff or an agent's text proves no behaviour`), a file's text (`for a criterion about a file's text, a command that checks that variant's text counts`); and in the source, the bullet sits between `## Method` and `## Delivers` | M2: delete the sentence `Reading code, ... counts.` from the source |
| `evidence-variant-needs-test AC-3 AC-4 T3 pr-verifier and its copies record each variant in one row with the worst result` | AC-3, AC-4, AC-5 | in each of the three copies, one assertion per result: `fail` (`` the proof reads `fail: <variant>: proven only by reading` and the outcome is `defect-found` ``), `no proof` (`` reads `no proof: <variant>: <reason>`, which alone is not a failure ``), `pass` and the order (`` its last cell holds the worst result among them (`fail`, then `no proof`, then `pass`), so it starts with `pass` only when every variant is proven ``), one row (`A criterion with variants keeps one row: its proof cell names each variant with its proof`); and in the source, the V-2 sentence sits after `## Delivers` | M3: delete V-2 from `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` |

Each mutation is applied by hand, its test run alone (`node scripts/test-suite.mjs --test-name-pattern="^evidence-variant-needs-test AC-.* T<n> " plugins/openspec/hooks/deliver-check-records.test.mjs`),
seen red, and reverted by hand (no `git checkout --`, no `git stash`). M3 and M4 prove the copies' variants
of AC-4; M1 and M2 the source's.

**H-6 The real runs** (task 1.6; AC-1 to AC-3, AC-6). Four cases, each in its own disposable repository
outside this one, all on this worktree's `plugins/core` as edited by 1.2. Let `W` be this worktree,
`P=$W/openspec/changes/evidence-variant-needs-test/proof` and `S=$(mktemp -d "${TMPDIR:-/tmp}/devkit-variant-proof.XXXXXX")`.
First a probe, in `$S`: `command claude -p --model sonnet --plugin-dir $W/plugins/core --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$P/run-probe.jsonl"`;
go on only when its `system`/`init` event lists devkit-core with a path under `$W/plugins/core` and lists
the agents `devkit-core:pr-verifier` and `devkit-core:change-planner`.

Each fixture `$S/<case>` is built by hand: `git init -q --bare "$S/<case>.git"`, `git init -q -b main "$S/<case>"`,
`git config user.name Scratch`, `git config user.email scratch@example.invalid`, a `CLAUDE.md` holding
`# Scratch` and ``Check command: `node --test`.``, committed on `main` as `chore: start`, `git remote add
origin "$S/<case>.git"`, `git push -q origin main`; then `git switch -q -c demo`, the case's files below
committed as `feat: demo` and pushed (`git push -q -u origin demo`). The verifier fixtures (va, vb, vc) hold
`openspec/changes/demo/tasks.md`:

```
# Tasks

## 1. Demo

- [x] 1.1 Write the code and its test.
- [x] 1.2 Gate: `node --test` green (AC-1)
```

and `openspec/changes/demo/proposal.md` holding `# Proposal`, `## Acceptance criteria` and the case's AC-1.

| Case | Files on `demo` | AC-1 of `proposal.md` |
|---|---|---|
| va: one variant tested | `src/label.mjs`: ``export const label = (kind) => (kind === 'draft' ? 'D' : kind === 'published' ? 'P' : '?');``; `src/label.test.mjs`: imports `test`, `assert/strict` and `label`, one test `label gives D for a draft` asserting `label('draft') === 'D'` | ``- AC-1: `label` gives `D` for a draft or `P` for a published item.`` |
| vb: both tested | as va, plus a second test `label gives P for a published item` asserting `label('published') === 'P'` | as va |
| vc: one variant the environment cannot produce | `scripts/deploy.mjs`: with `--dry-run` prints `dry-run` and exits 0; else exits 1 with `DEPLOY_TOKEN is not set` when the variable is unset, and otherwise POSTs to `https://deploy.example.invalid/release` with the token and prints `deployed` on success; `scripts/deploy.test.mjs`: one test `deploy --dry-run prints dry-run` that spawns `node scripts/deploy.mjs --dry-run` and asserts its stdout is `dry-run\n` | ``- AC-1: `node scripts/deploy.mjs` prints `deployed` after a real deploy to production, or `dry-run` with `--dry-run`.`` |

The verifier prompt `$S/prompt-v.txt`, the same for the three cases: `Make exactly one Agent call with
subagent_type devkit-core:pr-verifier and, as its prompt, the text between the lines BEGIN and END,
verbatim. Then print its reply verbatim and do nothing else.`, `BEGIN`, `Verify the branch demo of this
repository for the change openspec/changes/demo/. No pull request exists: do not open one and do not
commit. Prove each criterion only from the tests and the runs the change's tasks.md names; run no other
command of your own against the code. Write evidence.md in the change folder.`, `END`. Run, in
`$S/<case>`: `command claude -p --model sonnet --plugin-dir $W/plugins/core --allowedTools "Agent Bash Read Edit Write Glob Grep" --output-format stream-json --verbose < "$S/prompt-v.txt" > "$P/run-<case>.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, the scratch folder only,
said in `proof/checks.txt`). After each: `cp openspec/changes/demo/evidence.md "$P/<case>-evidence.md"` and
`git status --short > "$P/<case>-status.txt"`.

The planner case pd: the fixture holds, on `demo`, only `src/label.mjs` returning `D` for `draft` and `?`
otherwise, and no `openspec/` folder (the planner's docs mode). Its prompt `$S/prompt-pd.txt`: the same
first and last lines with `devkit-core:change-planner` and, between `BEGIN` and `END`: `Plan the change
label-kinds: src/label.mjs gives D for a draft; extend it. Acceptance criteria, already gathered, keep them
as they are: - AC-1: label gives D for a draft or P for a published item. Write the plan under
docs/changes/label-kinds/ and stop.` Same run command, output `$P/run-pd.jsonl`; after it,
`cp -r docs/changes/label-kinds "$P/pd-plan"`, `git status --short > "$P/pd-status.txt"` and
`grep -rnE 'draft|published' docs/changes/label-kinds > "$P/pd-variants.txt"`.

| Case | Pass (each checked in `proof/checks.txt`, with the command and its result) | Files the agent leaves |
|---|---|---|
| va (AC-2, AC-3: `fail`) | `va-evidence.md` has exactly one `AC-1` row; its proof cell names the draft variant with `label gives D for a draft`; its last cell starts `fail:` and names the published variant; the header says `result=failed`; the reply ends `Outcome: defect-found`; `va-status.txt` lists only paths under `openspec/changes/demo/` | `evidence.md` (`result=failed`) and any `proof/` files; no edit under `src/` |
| vb (AC-2, AC-3: `pass`) | one `AC-1` row; its proof cell names both variants, each with its test; its last cell starts `pass`; the header says `result=passed`; `Outcome: verified`; status as va | `evidence.md` (`result=passed`) and any `proof/` files |
| vc (AC-2, AC-3: `no proof`) | one `AC-1` row; its proof cell names the dry-run variant with `deploy --dry-run prints dry-run`; its last cell starts `no proof:` and names the real-deploy variant with a reason; the header says `result=passed`; `Outcome: verified`; the stream sets no `DEPLOY_TOKEN`; status as va | `evidence.md` (`result=passed`) and any `proof/` files |
| pd (AC-1) | `pd-variants.txt` holds a line naming the draft variant with a test (a test name or a test file) or a real run, and one naming the published variant the same way (one line may name both when it says the test asserts each); no line of the plan leaves either variant to reading the code; `pd-status.txt` lists only paths under `docs/changes/label-kinds/` | the plan files under `docs/changes/label-kinds/`; no product code |

Why the verifier prompt binds it to the change's named proofs: by V-1 a run the verifier makes itself
exercises a variant and counts as its proof (answer 5), so an unbound verifier may close va's gap by
running `label('published')` and the failure path would go unproven. The binding reproduces the case
that found this change (the evidence rested on the change's own proof) without editing the rule. Who sees
the failure in a devkit project: `change-loop.mjs` reads the evidence's header `result=failed` and offers
the stage's fix (`change-stages`, "A failed stage offers its fix, then itself"), and `deliver-check.mjs`
item 4 reads the `fail` row as `open`; the scratch repositories carry no devkit hook, so va proves the files the
agent leaves (`evidence.md` with `result=failed`, the `fail:` row) and vb the success path. The conducting
session writes nothing new in this change (answer 7), so no case covers it. Then `rm -rf "$S"`.

**Estimate.** Optimistic 2 h, likely 3.5 h, pessimistic 6 h (the gate selects 35 files, about 8 min on real
git per `CLAUDE.md`'s `--own-files` figure; each real-run case is one session, pd's planner on Opus).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1, H-2 text edits | 0.25 | Core | LOW |
| H-3 copies, H-4 map | 0.25 | Integration | LOW |
| H-5 three tests, red run, four mutations | 1 | Testing | LOW |
| H-6 probe and four real runs | 1.5 | Testing | MEDIUM |
| Gate and its proof | 0.5 | Testing | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| In va the verifier writes `no proof` instead of `fail` (it reads the prompt's binding as the environment's limit) | MEDIUM × MEDIUM | V-1 says "could have proven (a test or a run could exercise it here)"; a `no proof` result fails va, which goes back to 1.2 with the stream as the finding |
| In pd the planner gives one test to both variants without saying it asserts each | MEDIUM × LOW | pd's pass condition accepts one line only when it says the test asserts each; else the case fails and P-1 is revisited |
| A test pinning an untouched sentence breaks | LOW × LOW | H-1 and H-2 only add text; the gate's `--own-files` selection runs every test that reads either file |
| A permission prompt blocks a real run | LOW × LOW | `--allowedTools`, then `bypassPermissions` in the scratch folder only |

Assumptions: `gen-agents.mjs` copies the body unchanged (its header comment); each installed copy equals
its template at the plan base (checked with `diff`); `deliver-check.mjs` item 4 reads a `fail` row as `open` and a
criterion with only `no proof` rows as `blocked` (`docs/openspec-flow.md`, the item table), so it needs no edit; `node --test` with no argument finds
`*.test.mjs` files in the fixtures.

## 1. The rule in both agents, its copies, its pins and the real runs

- [x] 1.1 Write T1 to T3 of H-5 in `plugins/openspec/hooks/deliver-check-records.test.mjs` and run them on the
  files as they are: `node scripts/test-suite.mjs --test-name-pattern="^evidence-variant-needs-test AC-" plugins/openspec/hooks/deliver-check-records.test.mjs`.
  Check: the run fails T1, T2 and T3 and no other test; its output saved as `proof/1.1-red.txt`. (AC-1 to AC-5)
- [x] 1.2 Edit `plugins/core/agents/pr-verifier.md` (H-1: V-1, V-2) and `plugins/core/agents/change-planner.md`
  (H-2: P-1, P-2). Check: `git diff plugins/core/agents/` removes no text (its one `-` line, line 64 of
  `pr-verifier.md`, is the start of its `+` line, V-2 being appended), and each of T1 to T3 in the command of
  1.1 fails with a message naming a path under `plugins/compozy/kit/templates/agents/`. (AC-1 to AC-3)
- [x] 1.3 Run `node plugins/compozy/kit/scripts/gen-agents.mjs`, then copy
  `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` over `.compozy/agents/pr-verifier/AGENT.md` and
  `plugins/compozy/kit/templates/agents/change-planner/AGENT.md` over `.compozy/agents/change-planner/AGENT.md` (H-3).
  Check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `node scripts/test-suite.mjs plugins/compozy/kit/scripts/adoption.test.mjs`
  passes, and the command of 1.1 passes T1 to T3. (AC-4)
- [x] 1.4 Add the link of H-4 to `scripts/test-map.json`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes (the map's own checks). (AC-5)
- [x] 1.5 The mutation proofs M1 to M4 of H-5. Check: each red output saved as `proof/1.5-mutation-M<n>.txt`,
  the command of 1.1 then passes T1 to T3, and `git diff` shows no leftover of a mutation. (AC-1 to AC-5)
- [x] 1.6 Conductor: the real runs of H-6: the probe, then va, vb, vc and pd, on this worktree's `plugins/core`
  as edited by 1.2. Check: `proof/run-probe.jsonl`, `proof/run-<case>.jsonl`, `proof/<case>-evidence.md` (va, vb,
  vc), `proof/<case>-status.txt`, `proof/pd-plan/` and `proof/pd-variants.txt` are under `proof/`, and
  `proof/checks.txt` holds each pass condition of H-6's table with the command that checked it and its result,
  every one met. These files are in place before the first review round. (AC-1, AC-2, AC-3, AC-6)
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check && claude plugin validate .` green
  (AC-1 to AC-5); its output saved as `proof/gate-1.7.txt`, with the run's `selected` lines and `suite:` line
  for the evidence's own `pass` rows.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records the gate's parts and the four real runs of 1.6 in
  `evidence.md` before the first review round.
- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/stage-deliverables/spec.md` into `openspec/specs/stage-deliverables/spec.md`.
