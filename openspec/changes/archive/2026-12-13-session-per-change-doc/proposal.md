<!-- devkit-stage proposal result=passed attempt=1 commit=10c9524d9d31879d5c7ae3db8320d73ad92dbb79 -->
# Proposal

Change: `session-per-change-doc` · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a
(`requirements.md`; `tasks.md` holds the how; `release.md`). Plan base: `10c9524d` on `origin/main`
`9e941496`. Script: `devkit-lite`.

## Why

ADR 0054 (2026-12-06) replaced the scheduled task of a typed `/devkit roadmap` run by one waiting
session per item, ordered by the run's session when its item is ready. Several passages of the docs,
two pack documents, the `ship-change` skill, one comment and four refusal texts of
`roadmap-loop.mjs`, and two scenarios of `roadmap-conductor` still describe ADR 0044's model (a
scheduled task whose ticks drive every change, no session per change, a "run's ticket") as the current
one, so a reader is told to wait for a tick that never comes. Three small open lines of
`openspec/roadmaps/coordinator.md` (`mediator-driver-wording-nits`, `mediator-driver-text-test`,
`request-draft-title-line`) touch the same texts and are delivered here, on the coordinator's scope
answer (`requirements.md`, Assumptions).

## What Changes

- `docs/openspec-flow.md`: the paragraphs of "## The roadmap coordinator" that state ADR 0044's model
  as current, and the token-budget and stage-model paragraphs of "## The change coordinator" that do
  the same, describe the item sessions, the run's session and the item's session doing the tick's
  work; every scheduled-task sentence left says it applies to a run an earlier release left.
- `docs/coordination-design.md`: the Claude driver bullet and the 2026-11-28 superseded note name
  ADR 0054.
- `docs/roles.md` (the change-coordinator and roadmap-coordinator entries), `README.md` and
  `plugins/openspec/README.md` (four rows): the roadmap run of ADR 0054, no "one scheduled task", no
  "run's ticket".
- `plugins/openspec/skills/ship-change/SKILL.md`: the rows `stop-plan-approval` and
  `stop-retro-answers` name the run's session as the writer of a delegated gate (a tick's session
  only in a run that records a scheduled task); the gate's condition and written words stay.
- `plugins/openspec/hooks/roadmap-loop.mjs`: the comment above `const MEDIATOR` and the four refusal
  texts of `conductedAgent` name the driver's session (a tick's or an item's). Decisions, `why` codes
  and exit codes are unchanged.
- `plugins/openspec/skills/devkit/SKILL.md`: the request bullet of "A tick" step 2 names the title line
  `# Request: <one line>` before the `##` headings.
- Tests: one new test in `roadmap-loop-sessions.test.mjs` (AC-5), one in
  `roadmap-loop-conductor.test.mjs` (AC-7), assertions added to two `roadmap-overlaps.test.mjs` tests
  (AC-6), and the four `conductor AC-16 rows` assertions that pin the old `ship-change` wording
  rewritten to the new one (AC-4).
- No behaviour, message key, exit code, flag or file format changes. Not breaking.

Non-goals: the `tick` verb, `tick-gate.mjs` and the task fields stay (ADR 0054 decision 10; roadmap
line `tick-leftover-code-removal`); no accepted ADR is edited; the sibling texts listed under "Left as
they are" in `tasks.md` (the boarded message "by the conductor's tick" and its copies, the
`requirements-grill` and `pr-verifier` sentences of devkit-core, the other "tick's session" lines of
`roadmap-conductor`) are not edited; no new roadmap line is added (the retro notes them).

## Acceptance criteria

- AC-1: In `docs/openspec-flow.md`, no passage of the `/devkit roadmap` text, the model paragraph above it included, states the pre-ADR-0054 model as current: a typed run is described with its item sessions, the run's session and the item's session doing the tick's work, and no scheduled task; the scheduled-task text left is marked as applying to a run an earlier release left.
- AC-2: The Claude driver bullet of `docs/coordination-design.md` and its 2026-11-28 superseded note no longer give ADR 0044's model as current; each names ADR 0054.
- AC-3: The roadmap-run entries of `docs/roles.md`, `plugins/openspec/README.md` and `README.md` describe the model of ADR 0054, with no run "through one scheduled task" and no session "running on the run's ticket".
- AC-4: `plugins/openspec/skills/ship-change/SKILL.md` names the session that writes a delegated gate as ADR 0054 does (the run's session; a tick's session only in a run that records a scheduled task), with the gate's condition and the written words unchanged.
- AC-5: In `plugins/openspec/hooks/roadmap-loop.mjs` the comment above `const MEDIATOR` and the refusals of `conductedAgent` name the driver's session (a tick's or an item's), and so do the `roadmap-conductor` scenarios "The map is recorded" and "A map for a group that does not exist" (line `mediator-driver-wording-nits`).
- AC-6: The tests `overlap AC-3 agent` and `overlap AC-7 text` of `plugins/openspec/hooks/roadmap-overlaps.test.mjs` fail when the `description` of `plugins/openspec/agents/overlap-mediator.md` or the `overlap-mediator` entry of `docs/roles.md` names only a tick's session (line `mediator-driver-text-test`).
- AC-7: `plugins/openspec/skills/devkit/SKILL.md` names the title line `# Request: <one line>` wherever it lists the headings of a gate request's draft, and a test fails when that sentence loses it (line `request-draft-title-line`).
- AC-8: The change carries `release.md` for the packs whose files it edits, and `python3 scripts/check.py`, `openspec validate session-per-change-doc --strict` and the change's own test files pass.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "The overlap map is kept in a file beside the run file, one
  entry per group" keeps its text; its scenarios "The map is recorded" and "A map for a group that
  does not exist" name the driver's session (a tick's or an item's) in place of the tick's session
  (AC-5). The behaviour is unchanged: `overlap-record` reads no session.

## Impact

- devkit-openspec (pack): `hooks/roadmap-loop.mjs` (one comment, four refusal strings),
  `skills/devkit/SKILL.md` (one sentence), `skills/ship-change/SKILL.md` (two rows), `README.md`
  (four rows), three test files. Released as a patch (`release.md`).
- Repository docs, no pack: `docs/openspec-flow.md`, `docs/coordination-design.md`, `docs/roles.md`,
  `README.md`.
- Specs: the `roadmap-conductor` delta above, applied at the archive.
- Dependencies: ADR 0054 and ADR 0059, both accepted; the code they describe is on `main`
  (`roadmap-run-preopens-sessions`, `session-titles-show-stage`, `board-next-tick-wording` and
  `mediator-from-item-session`, all archived). No open decision is touched.
- Decisions cited: ADR 0054 decisions 1 to 10, ADR 0059 decision 1, ADR 0044 as ADR 0054 decision 9
  keeps or reverses it, ADR 0034 (the release note). No ADR is written.
- Exit criteria: `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`,
  `openspec validate session-per-change-doc --type change --strict` and
  `python3 scripts/gen-catalog.py --check` exit 0, each its own row of `evidence.md`.
