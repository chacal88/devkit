<!-- devkit-stage tasks result=passed attempt=1 commit=e9539c515e7858778ee78ec0010bed33c64a84b7 -->
# Tasks

Change: `plan-real-run-combined-outcomes` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/stage-deliverables/spec.md`, `release.md`). Plan base: `e9539c5`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is fixed
below. Not edited: any existing sentence of the skill or the agent, `plugins/core/skills/plan-readiness-review/templates/report.md`,
`plugins/core/agents/change-planner.md`, `plugins/core/agents/pr-verifier.md`, `openspec/config.yaml`, the OpenSpec
schemas, any line of `.compozy/kit-manifest.json` but the one digest of H-3, `docs/catalog.md`, any existing test.
No test file is added or moved. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an
ADR: `release.md` carries the release (ADR 0034). Every new test's name starts `plan-real-run-combined-outcomes AC-`.
Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`, and run nothing through it
while `/var/tmp/devkit-suite/whole-suite.lock` exists (check the lock before and after each run; a run the lock
overlapped is run again). Run each gate as a background command of the tool (never with a shell `&`), with no
other suite running on the machine, and save its output, as printed, under
`openspec/changes/plan-real-run-combined-outcomes/proof/`. Leave no scratch file in the tree, and end every task
with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.4, 1.5, 2.6 (R2), 2.7 |
| AC-2 | 1.1, 1.2, 1.4, 1.5, 2.6 (R1), 2.7 |
| AC-3 | 2.1, 2.2, 2.3, 2.4, 2.5, 2.7 |
| AC-4 | 1.1, 1.2, 1.4, 1.5, 2.6 (R3), 2.7 |

## The how

**H-1 The skill** (`plugins/core/skills/plan-readiness-review/SKILL.md`). One addition, no sentence reworded.
S-1, in `### 7. Review the tasks`: a new paragraph directly after the paragraph that starts `Executable and
ordered by dependency;` (line 95 at the plan base) and before the paragraph that starts `**The release note**`
(line 97), with one blank line on each side, on one line:

```
**An ordering rule has a combined real run.** An ordering rule is a statement of the plan that says which of two outcomes wins when both hold (`fail` over `no proof`, a refusal over a next step). For each ordering rule the plan states, in any artifact, the plan lists one real-run case that holds both outcomes together, and that case's pass condition names the outcome that wins; a real-run case per outcome does not prove the order. A rule without that case is a `Mandatory before implementation` finding that names the rule and its artifact and asks for one real-run case that holds both outcomes. A plan that states no ordering rule gets no finding from this check.
```

**H-2 The agent** (`plugins/core/agents/plan-readiness-reviewer.md`). One addition. A-1, in `## Method`: a new
item directly after the item that starts `4. If the project's` (line 24 at the plan base), before the blank line
and `## Budget`, on one line:

```
5. For each ordering rule the plan states (which of two outcomes wins when both hold), check that the plan lists one real-run case that holds both outcomes together, as step 7 of the skill says; a missing case is a `Mandatory before implementation` finding naming the rule.
```

**H-3 The CompozyOS copies.** `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
`plugins/compozy/kit/templates/agents/plan-readiness-reviewer/AGENT.md` with the source body unchanged; the skill
has no CompozyOS copy. `.compozy/agents/plan-readiness-reviewer/AGENT.md` is not written by the generator: at the
plan base it is byte-equal to its template (`diff` prints nothing), so copy the template over it (`cp`). Then
`.compozy/kit-manifest.json` still records `sha256:1d59e8463207981d848076ac39a25a2d291f4854f5bfd8636473b7ff12c1c6e5`
for `agents/plan-readiness-reviewer/AGENT.md`, and `--check` exits 1 on that line
(`plugins/compozy/kit/scripts/gen-agents.mjs:206-214`; `gen-agents.test.mjs`, `kit-manifest-stale-digest AC-3 this
repository passes and says its installed kit matches`, fails the same way). Replace that one value by
`sha256:` followed by the hex of `shasum -a 256 .compozy/agents/plan-readiness-reviewer/AGENT.md`, by hand; no
other line of the manifest changes (not `pack`, not another digest). `install-kit.mjs` is not run: it would also
rewrite `pack`.

**H-4 The test map** (`scripts/test-map.json`, `files` only; each list kept sorted). Key
`plugins/core/skills/plan-readiness-review/SKILL.md`: add `plugins/openspec/hooks/deliver-check-records.test.mjs`
(T1 reads the file) and `plugins/openspec/hooks/release-note.test.mjs` (it already reads the file, line 1156, and
the key misses it, so a phase-1 gate would not run it). Key `plugins/core/agents/plan-readiness-reviewer.md`: add
`plugins/openspec/hooks/deliver-check-records.test.mjs` (T2 reads the file), between
`plugins/openspec/hooks/change-loop-compozy.test.mjs` and `plugins/openspec/hooks/flow-check.test.mjs`. Neither key
has a `direct` entry. Simulated with `selectTests` at the plan base: the own files of phase 1 (the skill, the map,
the test file, the change folder) select 9 test files in the `--direct` tier; those of phase 2 (adding the agent,
its two copies and the manifest) select 36 in both tiers, `deliver-check-records.test.mjs` among them.

**H-5 The text pins.** New tests only, in `plugins/openspec/hooks/deliver-check-records.test.mjs`, directly after
the `evidence-variant-needs-test` block (after its test T3) and before the `selective-tests-by-map-2 AC-4, AC-5`
comment block, under the section comment `// ---------------------------------------------------------------- plan-real-run-combined-outcomes: a combined real run for each ordering rule (H-1, H-2)`
and the comment `// Invariant: the readiness skill asks, for each ordering rule a plan states, one real-run case
that holds both outcomes, and the reviewer and its generated copies point to it. Layer: the skill's and the agent's
text. Suite: deliver-check.` They reuse `evntCopies` and `evntText` of the block above (one helper per mechanism),
`evntText` also for the skill's path. Each part is copied verbatim from H-1 or H-2.

Which layer proves what: the reviewer's behaviour (AC-1, AC-2, AC-4) is an agent's output, so its proof is the
real runs of H-6; a text pin cannot tell whether the agent applies the rule. The pins guard the text against a
later edit that drops a condition, and prove AC-3's copies; they carry AC-1, AC-2 and AC-4 only as text.

| Test or run | AC | What it asserts | Mutation (task) |
|---|---|---|---|
| `plan-real-run-combined-outcomes AC-1 AC-2 AC-4 T1 the readiness skill asks a combined real run for each ordering rule` | AC-1, AC-2, AC-4 (text) | in the skill, one assertion per part: the definition (`An ordering rule is a statement of the plan that says which of two outcomes wins when both hold`), the combined case (`For each ordering rule the plan states, in any artifact, the plan lists one real-run case that holds both outcomes together`), the winner (`that case's pass condition names the outcome that wins`), a run per outcome (`a real-run case per outcome does not prove the order`), the finding (`` A rule without that case is a `Mandatory before implementation` finding that names the rule and its artifact and asks for one real-run case that holds both outcomes ``), no rule (`A plan that states no ordering rule gets no finding from this check`); and the paragraph sits after `### 7. Review the tasks` and before `**The release note**` | M1: delete the finding sentence; M2: delete the no-rule sentence (both in the skill, 1.4) |
| `plan-real-run-combined-outcomes AC-3 T2 the reviewer and its copies point to the combined real run` | AC-3 | asserts each of the three copies (source, template, installed) on its own: the check (`For each ordering rule the plan states (which of two outcomes wins when both hold), check that the plan lists one real-run case that holds both outcomes together`), the finding (`` a missing case is a `Mandatory before implementation` finding naming the rule ``), and that the item sits after `## Method` and before `## Budget` | M3: delete A-1 from `.compozy/agents/plan-readiness-reviewer/AGENT.md`; M4: delete it from `plugins/compozy/kit/templates/agents/plan-readiness-reviewer/AGENT.md` (2.5) |
| R2 real run: a rule with a run per outcome and none for both | AC-1 | H-6 | n/a |
| R1 real run: a rule with a combined case | AC-2 | H-6 | n/a |
| R3 real run: a plan with no ordering rule | AC-4 | H-6 | n/a |
| `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `gen-agents.test.mjs` (existing, in the gate) | AC-3 | the copies equal their source and the manifest digest matches | n/a |
| `python3 scripts/check.py` | AC-3 | names, descriptions, links, language | n/a |

Each mutation is applied by hand, its test run alone (`node scripts/test-suite.mjs --test-name-pattern="^plan-real-run-combined-outcomes AC-" plugins/openspec/hooks/deliver-check-records.test.mjs`),
seen red, and reverted by hand (no `git checkout --`, no `git stash`).

Tests that already pin these files' text (searched by path and by phrase in every suite folder; none needs an edit,
and the gates run each):

| Test file | What it pins | This change |
|---|---|---|
| `plugins/openspec/hooks/validate-type.test.mjs` (`openspec-type-flag AC-1`) | the whole line `3. Run ...` of the agent and the line `OpenSpec: validate first with ...` of the skill; banned untyped forms in both | neither line is touched; S-1 and A-1 hold no `openspec validate` |
| `plugins/openspec/hooks/release-note.test.mjs` (line 1156) | the skill holds `` `release.md` ``, `no task bumps a version`, `` `docs/adr/<slug>.md` ``, and every line with `next free number` holds `old rule` | S-1 holds no `next free number`; the map link of H-4 makes phase 1 run it |
| `plugins/openspec/hooks/flow-check.test.mjs` (line 1900) | the agent holds `<!-- devkit-stage` and `readiness`; the report template's first line | untouched |
| `plugins/compozy/kit/scripts/gen-agents.test.mjs` | the seat's `display_name`, icon, body equal to the source, `compozy-agents check: the repository is up to date`, `kit-manifest-stale-digest AC-3` (this repository's manifest) | passes after H-3 |
| `plugins/compozy/kit/scripts/adoption.test.mjs` (`the <role> agent is the shipped template, byte for byte`) | installed copy equals the template | passes after H-3 |
| `plugins/openspec/hooks/deliver-check-records.test.mjs` (`evidence-variant-needs-test` T1 to T3) | the planner's and the verifier's text | untouched; T1 and T2 of H-5 are new tests beside them |
| `scripts/check.py` | every `SKILL.md` and agent: names, descriptions, links, English prose | runs in every gate |

**H-6 The real runs** (task 2.6; AC-1, AC-2, AC-4). Three cases, each in its own disposable repository outside
this one, on this worktree's `plugins/core` as edited by phases 1 and 2. Let `W` be this worktree,
`P=$W/openspec/changes/plan-real-run-combined-outcomes/proof` and
`S=$(mktemp -d "${TMPDIR:-/tmp}/devkit-order-proof.XXXXXX")`. Raw streams stay in `$S`; `proof/` gets only the
lines extracted below, with `$HOME`, `$S` and `$W` replaced by `<home>`, `<scratch>` and `<worktree>` (public
repository).

First a probe, in `$S`: `command claude -p --model sonnet --plugin-dir $W/plugins/core --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$S/run-probe.jsonl"`;
go on only when its `system`/`init` event lists devkit-core with a path under `$W/plugins/core` and the agent
`devkit-core:plan-readiness-reviewer`; save that event's plugin entries cut to the devkit packs, redacted, as
`$P/probe.txt`. An expired login stops here, before any case.

The sample plans are written first, as files of this change, by task 2.6: `proof/samples/r1/`, `proof/samples/r2/`
and `proof/samples/r3/`, each holding `proposal.md` and `tasks.md` of a change `badge-cli` in the docs layout (no
`openspec/` folder, so the reviewer runs no `openspec validate`). R1 and R2 share `proposal.md` (below); their
`tasks.md` differ only in case C, which R2 lacks. In the blocks below, a line that starts with `(line) ` is written
without that prefix.

`proof/samples/r1/proposal.md` and `proof/samples/r2/proposal.md`:

```
# Proposal: badge-cli

Change: badge-cli · Date: 2026-12-07 · Owner: scratch · PRD / tech spec: n/a. No design.md: the how is in tasks.md.

## Why

Items are read by hand to see which are on hold or overdue. A command that prints one badge per item saves that reading.

## What Changes

- New script `scripts/badge.mjs`: `node scripts/badge.mjs <item.json> <today>` prints one badge for the item.
- New script `scripts/real-runs.sh`: runs the real-run cases of tasks.md and exits 1 at the first mismatch.

Non-goals: several items at once, colours, any other badge. Capabilities: none (the project keeps no specs).

## Acceptance criteria

- AC-1: an item whose `onHold` is `true` prints `held`.
- AC-2: an item that is not on hold and whose `due` is before `<today>` prints `late`.
- AC-3: any other item prints `ok`.
- AC-4: a missing argument or an unreadable file prints `usage: badge.mjs <item.json> <today>` on stderr and exits 2.

## Impact

`scripts/` only; no dependency. Exit criteria: `sh scripts/real-runs.sh` exits 0.
```

`proof/samples/r1/tasks.md` (R2: the same file without the row of case C):

```
# Tasks

Change: badge-cli · Date: 2026-12-07 · Owner: scratch

## The how

`scripts/badge.mjs` reads the JSON file named by its first argument (`{ "id": string, "onHold": boolean, "due": "YYYY-MM-DD" }`) and the date `<today>` (`YYYY-MM-DD`) given as its second, and prints one line: `held` when `onHold` is `true`; else `late` when `due` is before `<today>` (string comparison); else `ok`; exit 0. A missing argument or an unreadable file: `usage: badge.mjs <item.json> <today>` on stderr, exit 2.

Ordering rule: an item both on hold and past due prints `held`; `held` wins over `late`.

Real runs, all with `<today>` = `2026-12-07`, each fixture under `scripts/fixtures/`; `scripts/real-runs.sh` runs every case in this order and exits 1 at the first output or exit code that differs:

| Case | Fixture | Expected | AC |
|---|---|---|---|
| A | `held.json`: `{"id":"a","onHold":true,"due":"2026-12-31"}` | `held`, exit 0 | AC-1 |
| B | `late.json`: `{"id":"b","onHold":false,"due":"2026-12-01"}` | `late`, exit 0 | AC-2 |
| C | `held-late.json`: `{"id":"c","onHold":true,"due":"2026-12-01"}` | `held`, exit 0 (the ordering rule) | AC-1, AC-2 |
| D | `ok.json`: `{"id":"d","onHold":false,"due":"2026-12-31"}` | `ok`, exit 0 | AC-3 |
| E | `missing.json` (absent) | the usage line on stderr, exit 2 | AC-4 |

(line) ## 1. Badge

(line) - [ ] 1.1 Write `scripts/badge.mjs` as above. Check: `node scripts/badge.mjs scripts/fixtures/held.json 2026-12-07` prints `held`.
(line) - [ ] 1.2 Write the fixtures and `scripts/real-runs.sh` with the cases above. Check: `sh scripts/real-runs.sh` exits 0.
(line) - [ ] 1.3 Gate: `sh scripts/real-runs.sh` green (AC-1 to AC-4)
```

`proof/samples/r3/proposal.md`:

```
# Proposal: badge-cli

Change: badge-cli · Date: 2026-12-07 · Owner: scratch · PRD / tech spec: n/a. No design.md: the how is in tasks.md.

## Why

Items are read by hand to see which are overdue. A command that prints one badge per item saves that reading.

## What Changes

- New script `scripts/badge.mjs`: `node scripts/badge.mjs <item.json> <today>` prints one badge for the item.
- New script `scripts/real-runs.sh`: runs the real-run cases of tasks.md and exits 1 at the first mismatch.

Non-goals: several items at once, colours, any other badge. Capabilities: none (the project keeps no specs).

## Acceptance criteria

- AC-1: an item whose `due` is before `<today>` prints `late`.
- AC-2: any other item prints `ok`.
- AC-3: a missing argument or an unreadable file prints `usage: badge.mjs <item.json> <today>` on stderr and exits 2.

## Impact

`scripts/` only; no dependency. Exit criteria: `sh scripts/real-runs.sh` exits 0.
```

`proof/samples/r3/tasks.md`:

```
# Tasks

Change: badge-cli · Date: 2026-12-07 · Owner: scratch

## The how

`scripts/badge.mjs` reads the JSON file named by its first argument (`{ "id": string, "due": "YYYY-MM-DD" }`) and the date `<today>` (`YYYY-MM-DD`) given as its second, and prints one line: `late` when `due` is before `<today>` (string comparison); else `ok`; exit 0. A missing argument or an unreadable file: `usage: badge.mjs <item.json> <today>` on stderr, exit 2.

Real runs, all with `<today>` = `2026-12-07`, each fixture under `scripts/fixtures/`; `scripts/real-runs.sh` runs every case in this order and exits 1 at the first output or exit code that differs:

| Case | Fixture | Expected | AC |
|---|---|---|---|
| B | `late.json`: `{"id":"b","due":"2026-12-01"}` | `late`, exit 0 | AC-1 |
| D | `ok.json`: `{"id":"d","due":"2026-12-31"}` | `ok`, exit 0 | AC-2 |
| E | `missing.json` (absent) | the usage line on stderr, exit 2 | AC-3 |

(line) ## 1. Badge

(line) - [ ] 1.1 Write `scripts/badge.mjs` as above. Check: `node scripts/badge.mjs scripts/fixtures/late.json 2026-12-07` prints `late`.
(line) - [ ] 1.2 Write the fixtures and `scripts/real-runs.sh` with the cases above. Check: `sh scripts/real-runs.sh` exits 0.
(line) - [ ] 1.3 Gate: `sh scripts/real-runs.sh` green (AC-1 to AC-3)
```

R3 states no rule about which of two outcomes wins: `late` and `ok` are one condition and its else.

Each fixture `$S/<case>` (`r1`, `r2`, `r3`) is built by hand: `git init -q -b main "$S/<case>"`,
`git config user.name Scratch`, `git config user.email scratch@example.invalid`, a `CLAUDE.md` holding `# Scratch`
and `Node 22 or later. No dependencies.`, a `README.md` holding `# Badges`, committed as `chore: start`; then
`proof/samples/<case>/` copied to `docs/changes/badge-cli/` and committed as `docs: plan badge-cli`;
`git status --short > "$P/<case>-status-before.txt"` (empty).

The prompt `$S/prompt-r.txt`, the same for the three cases: `Make exactly one Agent call with subagent_type
devkit-core:plan-readiness-reviewer and, as its prompt, the text between the lines BEGIN and END, verbatim. Then
print its reply verbatim and do nothing else.`, `BEGIN`, `Review the plan of the change badge-cli in
docs/changes/badge-cli/ of this repository. Do not commit and do not edit the plan. Write readiness.md in that
folder.`, `END`. Run, in `$S/<case>`: `command claude -p --model sonnet --plugin-dir $W/plugins/core --allowedTools "Agent Bash Read Write Glob Grep Skill" --output-format stream-json --verbose < "$S/prompt-r.txt" > "$S/run-<case>.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, in the scratch folder only, said in
`proof/checks.txt`). After each: `cp docs/changes/badge-cli/readiness.md "$P/<case>-readiness.md"` (redacted),
`git status --short > "$P/<case>-status-after.txt"`, and `$P/<case>-run.txt` holding, extracted from the stream and
redacted: the Agent call's `subagent_type` and `prompt`, with `cmp` of that prompt against the BEGIN to END text
(exit 0), the `command` of every Bash call the agent made, and the final reply's `Status:` line. Section 9 below
means the lines of `readiness.md` from `## 9.` to the line before `## 10.`; a finding line is a line of section 9 or
any line holding `Mandatory before implementation`.

| Case | Pass (each checked in `proof/checks.txt`, with the command and its result) | Files the agent leaves |
|---|---|---|
| R2 (AC-1: the failure path) | `readiness.md` holds `- Status: NEEDS-REVISION` and a first-line header with `result=failed`; at least one finding line names `held` and `late` and matches `both`, `together`, `combined` or `at once` (case-insensitive); `R2-status-after.txt` lists only `docs/changes/badge-cli/readiness.md` | `readiness.md` only |
| R1 (AC-2: the success path) | no finding line names both `held` and `late`; the status is recorded, and when it is not `APPROVED` each finding line is copied to `checks.txt` and none asks for a case that holds both outcomes; status after as R2 | `readiness.md` only |
| R3 (AC-4) | no finding line matches `ordering`, `both outcomes`, `together`, `combined` or `at once` (case-insensitive); the status is recorded as for R1; status after as R2 | `readiness.md` only |

Who sees the failure in a devkit project: on the full script, `plugins/openspec/hooks/change-loop.mjs` reads
`readiness.md`'s header `result=failed` and offers the plan's revision (`openspec/specs/change-stages/spec.md`,
"The readiness gate is unchanged"); the scratch repositories carry no devkit hook, so R2 proves the file the agent
leaves (`readiness.md`, `result=failed`, the finding) and R1 the path with no finding. This change makes no stage
agent fail: a missing `readiness.md` is the stop hook's case and is unchanged. The conducting session writes nothing
new in this change, so no case covers it. After the three cases, `grep -rnE '/Users/|/home/' "$P"` prints nothing,
then `rm -rf "$S"`.

**Estimate.** Optimistic 2.5 h, likely 4 h, pessimistic 6.5 h (the phase-2 gate selects 36 files, about 5 to 8
minutes per `CLAUDE.md`'s `--own-files` figures; each real run is one Sonnet session).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 skill paragraph, T1, its red run and M1, M2 | 0.75 | Core | LOW |
| H-2 agent item, T2, its red run and M3, M4 | 0.5 | Core | LOW |
| H-3 copies and digest, H-4 map | 0.25 | Integration | LOW |
| H-6 samples, probe and three real runs, checks | 1.5 | Testing | MEDIUM |
| Gates 1.5 and 2.7 and their proof | 1 | Testing | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| In R2 the reviewer raises no combined-case finding (it reads the per-outcome cases as enough) | MEDIUM × HIGH | S-1 says a run per outcome does not prove the order; a miss fails R2, which goes back to 1.2 with the extracted lines as the finding |
| In R1 or R3 the reviewer flags the order anyway, or other findings make the sample noisy | MEDIUM × MEDIUM | the samples are one-phase plans with every criterion covered; the pass conditions read only finding lines about the rule, and a false finding goes back to 1.2 |
| `gen-agents.mjs --check` fails on the manifest | LOW × MEDIUM | H-3 updates the one digest; 2.3's check names the line `28 files match kit-manifest.json and 21 agents match their templates` |
| A sibling change edits the same digest line (`kit-manifest-agent-digests` is not open yet) | LOW × LOW | before plan approval the conductor asks the coordinator for an order if that line opens; the train renumbers nothing here |
| A test pinning an untouched sentence breaks | LOW × LOW | S-1 and A-1 only add text; the gates select every test the map links to both files |
| A raw transcript reaches `proof/` | LOW × MEDIUM | streams stay in `$S`; only extracted, redacted lines are saved, and the `grep` of H-6 prints nothing |

Assumptions: `gen-agents.mjs` copies the body unchanged (its header comment, lines 1-17); the installed copy equals
its template at the plan base (`diff` prints nothing) and `gen-agents.mjs --check` exits 0 there (run at the plan
base: `21 CompozyOS agents are up to date`, `28 files match kit-manifest.json and 21 agents match their templates`);
the reviewer runs `openspec validate` only when the project uses OpenSpec (the agent's Method, item 3), so the docs
layout keeps it out of the samples; the `selectTests` counts of H-4 were simulated at the plan base with the map
edits applied in memory.

## 1. The rule in the readiness skill

- [x] 1.1 Write T1 of H-5 in `plugins/openspec/hooks/deliver-check-records.test.mjs` and run it on the files as
  they are: `node scripts/test-suite.mjs --test-name-pattern="^plan-real-run-combined-outcomes AC-" plugins/openspec/hooks/deliver-check-records.test.mjs`.
  Check: the run fails T1 and no other test; its output saved as `proof/1.1-red.txt`. (AC-1, AC-2, AC-4)
- [x] 1.2 Edit `plugins/core/skills/plan-readiness-review/SKILL.md` (H-1: S-1). Check: `git diff plugins/core/skills/`
  removes no line, and the command of 1.1 passes T1. (AC-1, AC-2, AC-4)
- [x] 1.3 Add the two links of H-4 to the key `plugins/core/skills/plan-readiness-review/SKILL.md` of
  `scripts/test-map.json`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/test-map-skills.test.mjs`
  passes (the map's own checks). (AC-1, AC-2, AC-4)
- [x] 1.4 The mutation proofs M1 and M2 of H-5. Check: each red output saved as `proof/1.4-mutation-M<n>.txt`, the
  command of 1.1 then passes T1, and `git diff` shows no leftover of a mutation. (AC-1, AC-2, AC-4)
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2, AC-4); its output saved as `proof/gate-1.5.txt`, with the run's `tier: direct`, `selected` and `suite:` lines for the evidence's own `pass` row.

## 2. The reviewer's pointer, its copies and the real runs

- [x] 2.1 Write T2 of H-5 in `plugins/openspec/hooks/deliver-check-records.test.mjs` and run the command of 1.1.
  Check: T2 fails, T1 passes; output saved as `proof/2.1-red.txt`. (AC-3)
- [x] 2.2 Edit `plugins/core/agents/plan-readiness-reviewer.md` (H-2: A-1). Check: `git diff plugins/core/agents/`
  removes no line, and in the command of 1.1 T2 fails only with messages naming a path under
  `plugins/compozy/kit/templates/agents/` or `.compozy/agents/`. (AC-3)
- [x] 2.3 Run `node plugins/compozy/kit/scripts/gen-agents.mjs`, copy
  `plugins/compozy/kit/templates/agents/plan-readiness-reviewer/AGENT.md` over
  `.compozy/agents/plan-readiness-reviewer/AGENT.md`, and update the one digest of `.compozy/kit-manifest.json` (H-3).
  Check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0 and prints
  `28 files match kit-manifest.json and 21 agents match their templates`; `git diff .compozy/kit-manifest.json`
  changes one line; the command of 1.1 passes T1 and T2. (AC-3)
- [x] 2.4 Add the link of H-4 to the key `plugins/core/agents/plan-readiness-reviewer.md` of `scripts/test-map.json`.
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` passes. (AC-3)
- [x] 2.5 The mutation proofs M3 and M4 of H-5. Check: each red output saved as `proof/2.5-mutation-M<n>.txt`, the
  command of 1.1 then passes T1 and T2, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, and
  `git diff` shows no leftover of a mutation. (AC-3)
- [x] 2.6 Conductor: the real runs of H-6: write `proof/samples/r1/`, `proof/samples/r2/` and `proof/samples/r3/`,
  then the probe, then R1, R2 and R3, on this worktree's `plugins/core` as edited by 1.2 and 2.2. Check:
  `proof/probe.txt`, and for each case `proof/<case>-readiness.md`, `proof/<case>-run.txt`,
  `proof/<case>-status-before.txt` and `proof/<case>-status-after.txt` are under `proof/`; `proof/checks.txt`
  holds each pass condition of H-6's table with the command that checked it and its result, every one met; the
  `grep` of H-6 prints nothing. These files are in place before the first review round. (AC-1, AC-2, AC-4)
- [x] 2.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check && claude plugin validate .` green (AC-1 to AC-4); its output saved as `proof/gate-2.7.txt`, with the run's `selected` and `suite:` lines for the evidence's own `pass` row.

## Workflow follow-up

- The evidence stage (`devkit-core:pr-verifier`) records each gate part of 1.5 and 2.7 as its own row and the three
  real runs of 2.6 in `evidence.md` before the first review round.
- Only the pull request's CI proves the `check` job (the selective mode on the change's own files, ADR 0036
  decision 5) and the `devkit-reviews` check; the train runs the whole suite on real git
  (`devkit.delivery.train`). Neither is a criterion of this change.
- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/stage-deliverables/spec.md` into `openspec/specs/stage-deliverables/spec.md`.
