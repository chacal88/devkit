<!-- devkit-stage proposal result=passed attempt=1 commit=cece99eff39d27896df1f8b5f235737cf5e9d329 -->
# Proposal

Change: `mediator-from-item-session` · Script: `devkit-lite` (no `design.md`: the how is in
`tasks.md`, H-1 to H-4) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
(`requirements.md`, `release.md`, ADR 0054, ADR 0057). Plan base: `cece99ef` on `origin/main` `154ba186`.

## Why

Since roadmap-run-preopens-sessions (archived 2026-12-06), an item's session drives its claimed change
as "A tick" step 2 says, the overlap check included. ADR 0054 decision 5 says so: "On its order the
session does what a tick's drive did under ADR 0044 decision 3, for its one item and in its one
session". The hand-off lock already lets it hand the `overlap-mediator` agent: `conductedAgent` in
`plugins/openspec/hooks/roadmap-loop.mjs` allows the mediator for any driver's session (`isDriver`: a
tick's or an item's) that holds the change's claim, and the two `sessions T-35 hand-off: ...` tests of
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` that name the overlap mediator pin it. The
records still say that only a tick's session starts the mediator: the `claim` bullet of "An item's
session" in the devkit skill does not name it, two requirements of `roadmap-conductor` name the tick's
session alone, and so do the agent's description, its README and catalog rows and its entry in
`docs/roles.md`. That change's retro found the gap.

## What Changes

- `plugins/openspec/skills/devkit/SKILL.md`, part "### An item's session", the `claim` bullet: one
  sentence saying that the overlap check of "A tick" step 2 runs in this session too and hands
  `devkit-openspec:overlap-mediator` for its claimed change. "### A tick" is not edited.
- `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: one new skill-text test beside
  `sessions T-27 skill item part: ...`, red before the sentence, green after it.
- The `roadmap-conductor` delta: requirements "One read-only mediator per overlapping group" and "The
  mediator's proposal decides nothing" name a driver's session (a tick's or an item's); one scenario is
  added to the first, for an item's session.
- `plugins/openspec/agents/overlap-mediator.md`: its `description` names a driver's session (a tick's
  or an item's); its rows in `plugins/openspec/README.md` and `docs/catalog.md` follow, written by
  `python3 scripts/gen-catalog.py`. The agent's body, model and tools are not edited.
- `docs/roles.md`, entry `## overlap-mediator`: its `Delivers` and `Stages` statements name a driver's
  session (a tick's or an item's).
- Not edited: `plugins/openspec/hooks/roadmap-loop.mjs` (behaviour, refusal texts and the comment above
  `const MEDIATOR`), `docs/openspec-flow.md` (its overlap sentence names no session for the mediator),
  `scripts/test-map.json` (no test file is added or moved), the CompozyOS kit (`PACKS` has no
  `overlap-mediator` key, so `gen-agents.mjs` writes no agent for it), the archived design of
  roadmap-run-preopens-sessions.

Non-goals: any change of behaviour, of a message key or a refusal text, of the agent's body or tools;
the scenario "The map is recorded" of the requirement "The overlap map is kept in a file beside the run
file, one entry per group", which says "the tick's session records it" as one example and is not one
of the two requirements AC-2 names.

## Acceptance criteria

- AC-1 `skill-names-the-item-mediator` — the `claim` bullet of "An item's session" says that the overlap check of "A tick" step 2 runs in this session too and that it hands `overlap-mediator` for its claimed change, and a test of `roadmap-loop-sessions.test.mjs` fails without that sentence.
- AC-2 `spec-names-both-drivers` — the requirements "One read-only mediator per overlapping group" and "The mediator's proposal decides nothing" name a driver's session (a tick's or an item's) in place of the tick's session only.
- AC-3 `documents-name-both-drivers` — the agent's description, its README row, the catalog and `docs/roles.md` name no tick's session as the only caller of the mediator.

Exit criteria (tasks.md gates, each command its own `evidence.md` row):
`env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3`,
`python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
`env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs --own-files --concurrency=3` (the evidence
gate, under the coordinator's suite slot) and
`openspec validate mediator-from-item-session --type change --strict`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: requirement "One read-only mediator per overlapping group" says a driver's
  session (a tick's or an item's) starts the mediator; its five scenarios are kept under their names
  and one is added ("The mediator from an item's session"). Requirement "The mediator's proposal
  decides nothing" says the proposal goes only to the driver's session that started it; its two
  scenarios are kept unchanged. No other requirement is edited.

## Impact

- devkit-openspec (`plugins/openspec/`): one sentence of the devkit skill, one agent description and
  its README row, one test. Released as a patch (`release.md`).
- `docs/`: `docs/roles.md` (two statements) and `docs/catalog.md` (generated). Other packs and
  `scripts/`: none.
- Decisions cited: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`) decision 5, quoted
  above, which moved the driving of a change to the item's session; ADR 0057
  (`docs/adr/0057-overlap-mediator-adr.md`), whose decisions on the overlaps file name no session and
  are unchanged. No ADR is written or amended.
- Dependencies: roadmap-run-preopens-sessions (archived 2026-12-06) and overlap-mediator (archived
  2026-12-06). Open decisions inherited: none.
