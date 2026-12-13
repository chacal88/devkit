<!-- devkit-stage requirements result=passed attempt=1 commit=cece99eff39d27896df1f8b5f235737cf5e9d329 -->
# Requirements

## Request

> mediator-from-item-session (after: roadmap-run-preopens-sessions) — found by the retro of roadmap-run-preopens-sessions (2026-12-06): the overlap mediator is now also reachable from an item's session, and D-11 of that change's design only names the run's session; record it in the roadmap skill and its tests.

Classification: domain=process type=docs flags=[] (read from the files; no question reached the owner)

## Assumptions

<!-- No owner question: each line is settled by a file, named after it. -->
- The behaviour already exists and does not change: `plugins/openspec/hooks/roadmap-loop.mjs#conductedAgent` lets a driver's session (a tick's or an item's) with a claim hand `overlap-mediator`, and the tests `sessions T-35 hand-off` of `roadmap-loop-sessions.test.mjs` pin it (source: that code and those tests).
- The skill records it in the `claim` bullet of "An item's session" of `plugins/openspec/skills/devkit/SKILL.md`; an item's session already follows "A tick" step 2, where the overlap check is (source: that file).
- The same statement is corrected where the files still name only the tick's session: two requirements of `openspec/specs/roadmap-conductor/spec.md`, the description of `plugins/openspec/agents/overlap-mediator.md` with its row in the pack's README and the catalog, and the entry of `overlap-mediator` in `docs/roles.md` (source: those files).
- "D-11 of that change's design" is in an archived change, which is not edited; the current records above say it instead (source: `openspec/changes/archive/2026-12-06-roadmap-run-preopens-sessions/`).
- No ADR: ADR 0054 already moved the driving of a change to the item's session, and nothing accepted is reversed (source: `docs/adr/0054-roadmap-run-preopens-sessions.md`).

## Acceptance criteria

- AC-1 `skill-names-the-item-mediator` — the `claim` bullet of "An item's session" says that the overlap check of "A tick" step 2 runs in this session too and that it hands `overlap-mediator` for its claimed change, and a test of `roadmap-loop-sessions.test.mjs` fails without that sentence.
- AC-2 `spec-names-both-drivers` — the requirements "One read-only mediator per overlapping group" and "The mediator's proposal decides nothing" name a driver's session (a tick's or an item's) in place of the tick's session only.
- AC-3 `documents-name-both-drivers` — the agent's description, its README row, the catalog and `docs/roles.md` name no tick's session as the only caller of the mediator.

## Out of scope

- Any change of behaviour, of a message key, of the agent's body or tools, and of `roadmap-loop.mjs` (its comment above `const MEDIATOR` still names a tick's session).
- The archived design of roadmap-run-preopens-sessions.
