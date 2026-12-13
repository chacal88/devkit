<!-- devkit-stage tasks result=passed attempt=1 commit=cece99eff39d27896df1f8b5f235737cf5e9d329 -->
# Tasks

Change: `mediator-from-item-session` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-4) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`, ADR 0054, ADR 0057). Plan base: `cece99ef` on `origin/main` `154ba186`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/mediator-from-item-session/`
the files edited are `plugins/openspec/skills/devkit/SKILL.md` (one sentence in one bullet),
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (one test, its constant and its invariant
comment added, no existing test edited), `plugins/openspec/agents/overlap-mediator.md` (its
`description`), `plugins/openspec/README.md` and `docs/catalog.md` (the agent's row each, written by
`python3 scripts/gen-catalog.py`, never by hand) and `docs/roles.md` (two statements of one entry).
`plugins/openspec/hooks/roadmap-loop.mjs` and `docs/openspec-flow.md` are not edited. No test file is
added or moved, so `scripts/test-map.json` is not edited. No version, `CHANGELOG.md` line or CI pin is
written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).

No real-run task: no instruction to any session or agent changes what it does or writes. The item's
session already runs the overlap check of "A tick" step 2 (its `claim` bullet says to drive the change
as that step says) and the hand-off lock already allows the mediator (`conductedAgent`, pinned by the
`sessions T-35 hand-off: ...` tests); the new sentence states that existing reading, and the agent's
description changes only who is named as its caller, not what it reads, does or returns.

Test runs. Every task whose check runs a test (1.2, 1.4, 1.6, 2.3) is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/mfis`. Every
run is `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs ... --concurrency=3`, a background command
of the tool, never a shell `&`, never bare `node --test`, and none runs while a train's whole suite
runs on the machine. Phase 1 runs only the touched test file alone; the `--own-files` run of task 2.3
runs only under a suite slot the coordinator grants. A run's output saved under `proof/` keeps the
extracted lines only (each `selected` line, each failing test's name, the `suite:` line and the exit
line), never the raw log; `grep -rn "/Users/\|/home/" openspec/changes/mediator-from-item-session/proof/`
finds nothing before the first commit. No test was run while this plan was written: the red run of
task 1.2 is the proof that the new test fails without the sentence.

## How

- **H-1 The sentence.** In `plugins/openspec/skills/devkit/SKILL.md`, part "### An item's session",
  the bullet that begins ``- `claim`: drive the change as "A tick" step 2 says``: insert this sentence,
  exactly, after the sentence that ends `at the drive's end, end the turn (its report returns to the
  run's session).` and before the sentence that begins `The session's title is set as the`:

  On one line, with one space before and after it: ``The overlap check of "A tick" step 2
  runs in this session too: it hands `devkit-openspec:overlap-mediator` for its claimed change, one
  group at a time, as that step says.`` (the bullet stays one line). It goes before the title sentence
  because `session-titles T25 AC-6 skill: ...` asserts that the bullet ends with that sentence
  (`TITLE_ITEM`). No other line of the file changes; "### A tick" is not edited.
- **H-2 The test.** In `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, right after the test
  `sessions T-27 skill item part: runs item-turn, says the wait reply, drives a claim with the rules
  that win, and never asks`, add: an invariant comment (`Invariant (mediator-from-item-session AC-1):
  the claim bullet of an item's session names the overlap check of "A tick" step 2 and the mediator it
  hands, before the title sentence. Layer: the text of the devkit skill. Suite: this file.`), a
  constant `ITEM_MEDIATOR` holding H-1's sentence exactly, and the test
  `mediator-from-item-session AC-1 skill item part: the claim bullet runs the overlap check of A tick step 2 and hands the overlap mediator for its claimed change`.
  The test finds the bullet as `session-titles T25 AC-6 skill: ...` does
  (`itemPart().split('\n').find((l) => l.startsWith('- \`claim\`:'))`), asserts that it includes
  `ITEM_MEDIATOR`, and asserts that `ITEM_MEDIATOR`'s index is below the index of `The session's title
  is set`. It reuses the helpers `itemPart` and `skillMd` already in the file and adds none.
- **H-3 The spec delta.** Written with this plan (`specs/roadmap-conductor/spec.md`): the two
  requirements AC-2 names, each whole with all its scenarios, with one scenario added to the first.
  Its added scenario "The mediator from an item's session" is the behaviour that
  `sessions T-35 hand-off: an item's session with a claim hands the overlap mediator with its change's
  brief, allowed as mediator, and nothing is marked under way` already asserts in each of its three
  parts (allowed as `mediator`, nothing under way, another change's brief refused).
- **H-4 The documents.** In `plugins/openspec/agents/overlap-mediator.md`, the `description`'s last
  sentence `Use when a roadmap tick's session hands it one group that the overlaps check marks
  mediate.` becomes `Use when a roadmap run's driver session, a tick's or an item's, hands it one group
  of its claimed change that the overlaps check marks mediate.` (the description stays in double
  quotes, ending with its Use when sentence); then `python3 scripts/gen-catalog.py` rewrites the
  agent's row in `plugins/openspec/README.md` and in `docs/catalog.md`. In `docs/roles.md`, entry
  `## overlap-mediator`: `- Delivers:` ends `as text handed back to the driver's session that started it
  (a tick's or an item's), which records the map through \`overlap-record\`.` in place of `as text
  handed back to the tick's session, which records the map through \`overlap-record\`.`, and
  `- Stages:` reads `- Stages: none: a driver's session (a tick's or an item's) starts it outside the
  stages, one per overlapping group.` The entry keeps its five lines.

Tests that read the edited texts (grep of the test files for the `claim` bullet, `itemPart`, the
agent's description, its README row, the catalog and the roles entry), all kept unedited and green:

| Test | File | What it asserts of an edited text |
|---|---|---|
| `sessions T-27 skill item part: runs item-turn, says the wait reply, drives a claim with the rules that win, and never asks` | `roadmap-loop-sessions.test.mjs` | the item part's other phrases, none of which H-1 changes |
| `session-titles T25 AC-6 skill: the loop sets the session's own title, an item's session through it, the run's session by rename actions, and no other part` | `roadmap-loop-sessions.test.mjs` | the `claim` bullet ends with the title sentence (H-1 inserts before it) |
| `sessions T-27 skill: the frontmatter stays typed-only and the tick part is not edited by this change` | `roadmap-loop-sessions.test.mjs` | "### A tick" opens as it does (not edited) |
| `overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply` | `roadmap-overlaps.test.mjs` | the tick part's overlap sentence (not edited) |
| `overlap AC-3 agent: the mediator is a haiku agent whose tools are Read, Glob and Grep and nothing that writes, runs or dispatches` | `roadmap-overlaps.test.mjs` | the description is double-quoted and ends with a Use when sentence |
| `overlap AC-7 text: docs/roles.md has the overlap-mediator section with the five lines, and PACKS has no overlap-mediator key` | `roadmap-overlaps.test.mjs` | the entry's five leads, `- Stages: none` among them |

No test pins the old description sentence, the old `Delivers` or `Stages` statement, or a README or
catalog row by its text (`grep -rn "tick's session hands it\|handed back to the tick's session\|a tick's session starts it" --include=*.test.mjs --include=*.py plugins scripts` finds nothing).

Test table, one row per variant of each criterion:

| Criterion, variant | Proof |
|---|---|
| AC-1, the bullet names the overlap check of step 2 and the mediator for its claimed change | the new test (task 1.4) |
| AC-1, the test fails without the sentence | task 1.2's red run |
| AC-1, the bullet still ends with its title sentence | `session-titles T25 AC-6 skill: ...` (gate 1.6) |
| AC-2, requirement "One read-only mediator per overlapping group" | task 2.2's grep and `openspec validate` (task 2.3) |
| AC-2, its added scenario for an item's session | `sessions T-35 hand-off: an item's session with a claim hands the overlap mediator ...`, which asserts each part of it (gate 1.6) |
| AC-2, requirement "The mediator's proposal decides nothing" | task 2.2's grep and `openspec validate` (task 2.3) |
| AC-3, the agent's description | task 1.5's grep and `overlap AC-3 agent: ...` (task 2.3) |
| AC-3, its README row | task 1.5's grep and `python3 scripts/gen-catalog.py --check` (gate 1.6) |
| AC-3, the catalog | task 1.5's grep and `python3 scripts/gen-catalog.py --check` (gate 1.6) |
| AC-3, `docs/roles.md` | task 1.5's grep and `overlap AC-7 text: ...` (task 2.3) |

## 1. The texts (phase 1)

- [ ] 1.1 Make H-2 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, before H-1 is made; check: `grep -c "^test('mediator-from-item-session AC-1 skill item part:" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 1, `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 171, and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` removes no line (AC-1)
- [ ] 1.2 Conductor: run `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^mediator-from-item-session AC-1" --concurrency=3` before H-1; check (red, expected to fail): it exits non-zero with the one test `mediator-from-item-session AC-1 skill item part: ...` failing, extracted lines in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1)
- [ ] 1.3 Make H-1 in `plugins/openspec/skills/devkit/SKILL.md`; check: `grep -c 'runs in this session too: it hands `devkit-openspec:overlap-mediator` for its claimed change, one group at a time, as that step says.' plugins/openspec/skills/devkit/SKILL.md` prints 1, the line it finds starts with ``- `claim`:``, and `git diff --numstat origin/main -- plugins/openspec/skills/devkit/SKILL.md` prints `1	1` (AC-1)
- [ ] 1.4 Conductor: run `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^mediator-from-item-session AC-1" --concurrency=3`; check: it exits 0 with the one test passing, extracted lines in `proof/green.txt` (AC-1)
- [ ] 1.5 Make H-4 (the agent's description, `python3 scripts/gen-catalog.py`, the two statements of `docs/roles.md`); check: `grep -c "tick's session" plugins/openspec/agents/overlap-mediator.md` prints 0; `grep -c "a roadmap run's driver session, a tick's or an item's, hands it one group of its claimed change" plugins/openspec/agents/overlap-mediator.md plugins/openspec/README.md docs/catalog.md` prints 1 for each file; `sed -n '/^## overlap-mediator$/,/^## openspec-validator$/p' docs/roles.md | grep -c "tick's session"` prints 0 and the same range piped to `grep -c "driver's session"` prints 2; `git diff --numstat origin/main -- plugins/openspec/agents/overlap-mediator.md plugins/openspec/README.md docs/catalog.md docs/roles.md` prints `1	1` for each of the first three and `2	2` for `docs/roles.md` (AC-3)
- [ ] 1.6 Gate: `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3` green (the touched test file alone, the tests of the table above that live in it included), run by the session, extracted lines in `proof/sessions-file.txt`; `python3 scripts/check.py` exits 0; `python3 scripts/gen-catalog.py --check` exits 0; each command its own `pass` row of `evidence.md`, run again after any later merge of the base; covers AC-1, AC-2, AC-3

## 2. Validation (phase 2, the evidence gate)

- [ ] 2.1 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `plugins/openspec/skills/devkit/SKILL.md`, `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, `plugins/openspec/agents/overlap-mediator.md`, `plugins/openspec/README.md`, `docs/catalog.md`, `docs/roles.md` and files under `openspec/changes/mediator-from-item-session/`; `git diff --stat origin/main -- scripts/test-map.json plugins/openspec/hooks/roadmap-loop.mjs docs/openspec-flow.md openspec/specs/` prints nothing (AC-1, AC-3)
- [ ] 2.2 Check the delta names both drivers; check: `grep -c "^A driver's session (a tick's or an item's) SHALL start exactly one mediator" openspec/changes/mediator-from-item-session/specs/roadmap-conductor/spec.md` prints 1, `grep -c "^driver's session (a tick's or an item's) that started it;" openspec/changes/mediator-from-item-session/specs/roadmap-conductor/spec.md` prints 1, `grep -c "^#### Scenario: " openspec/changes/mediator-from-item-session/specs/roadmap-conductor/spec.md` prints 8, and `grep -c "tick's session SHALL\|go to the tick's" openspec/changes/mediator-from-item-session/specs/roadmap-conductor/spec.md` prints 0 (AC-2)
- [ ] 2.3 Gate: `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session under a suite slot the coordinator grants, after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md` (its selection includes `roadmap-loop-sessions.test.mjs` and `roadmap-overlaps.test.mjs`); `python3 scripts/check.py` exits 0, its own row; `python3 scripts/gen-catalog.py --check` exits 0, its own row; `openspec validate mediator-from-item-session --type change --strict` exits 0, its own row; covers AC-1, AC-2, AC-3
- [ ] 2.4 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/mediator-from-item-session/proof/` prints nothing, and `ls openspec/changes/mediator-from-item-session/proof/` lists `red.txt`, `green.txt`, `sessions-file.txt` and `own-files.txt`

## Workflow follow-up

- The refusal texts of `conductedAgent` and the comment above `const MEDIATOR` in
  `plugins/openspec/hooks/roadmap-loop.mjs` still say "a tick's session", and the scenario "The map is
  recorded" of `roadmap-conductor` says "the tick's session records it"; both are out of this change's
  scope (`requirements.md`). At the retro, offer them as one line of `openspec/roadmaps/coordinator.md`.
- Archive the change after the review bench and the merge, then tick `mediator-from-item-session` in
  `openspec/roadmaps/coordinator.md`.
