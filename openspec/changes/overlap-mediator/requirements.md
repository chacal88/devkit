<!-- devkit-stage requirements result=passed attempt=1 commit=17cae069959ca6a34d121ef62f3cb78817a7b728 -->
# Requirements

## Request

> overlap-mediator (after: helper-conductor) — asked by the owner in round 33 (2026-12-04), where three changes of the train roadmap edit the same functions of `train-loop.mjs` and `trainCheck` of `deliver-check.mjs`: when the overlap check of a roadmap run finds two or more changes in flight on the same function, spec requirement or test file, the run starts one read-only mediator on a cheaper model. Each change sends it the functions, requirements, test files and message keys its plan edits; it keeps one overlap map, proposes the order in which the changes land (or which board one train), names the shared helper one change owns and the others reuse, and tells each change what moved when a sibling's plan changes. It edits no file and approves no plan: its proposal goes to the conductor, and plan approval stays where it is. With a test that two overlapping changes get one mediator and a change with no overlap gets none.

## Classification

domain=process type=feature flags=[architecture, contract] (confirmed: coordinator's delegated answer, session message of 2026-12-06)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The answers below are the coordinator's, under the owner's delegation; none is a typed owner approval of the plan.
- The overlap check does not exist today: `plugins/openspec/hooks/roadmap-loop.mjs` has no overlap code; the nearest is the `siblings --change <id> [--order <text>]` verb (`plugins/openspec/hooks/roadmap-loop.mjs`, design D-20), which compares only the paths named in `tasks.md`. This change builds the check, minimal, by extending `siblings`.
- One shared helper reads each plan's edit sets (functions, spec requirements, test files, message keys); `siblings` and the mediator's input both use it. `roadmap-run-preopens-sessions` is in flight on `roadmap-loop.mjs`: the plan lists every function it edits there.
- The mediator is a new read-only agent, `plugins/openspec/agents/overlap-mediator.md`, `model: haiku`, one per overlapping group (two or more changes sharing a function, spec requirement, test file or message key), started by the roadmap tick's session (ADR 0044, decision 3). A change with no overlap gets none.
- The mediator edits no file. It returns the overlap map, the proposed landing order (or which changes board one train), the shared helper one change owns and the others reuse, and, when a sibling's plan changes, what moved for each affected change, as text. The tick's conducting session writes the map into the run file through the run's command (ADR 0044, decisions 4 and 7), one entry per group.
- A change sends its edit sets once its `tasks.md` is written (the point `siblings` reads). A sibling's plan change recalculates the map and the mediator reports only what moved; a sibling's merge recalculates the map without it.
- The proposal goes to the tick's session, never to the owner's typed session; plan approval and retro answers stay with the owner's own typed words (ADR 0044, decision 6, unchanged).
- ADR 0044 is not edited. The spec delta is in the `roadmap` capability and `docs/roles.md` gets the role's entry. If the decisions stage finds a decision that needs a record, it is a new proposed ADR.
- Delivery: a pull request with auto-merge off, boarded on the train (`next` until `waiting-train`).

## Answered by triage

1. [scope] Does an overlap check of a roadmap run exist? -> No; only `siblings` (paths of `tasks.md`) exists (source: `plugins/openspec/hooks/roadmap-loop.mjs`, `siblings` verb, D-20; `openspec/roadmaps/coordinator.md:34`).
2. [project rules] Is "its proposal goes to the conductor" compatible with the owner gates? -> Yes: a text-only proposal touches no gate (source: `docs/adr/0044-helper-conductor.md`, decision 6).

## Questions asked

1. [scope] Only the mediator, or the check too? -> Both, minimal, by extending `siblings` with one shared helper for the edit sets (coordinator).
2. [scope] Where it lives, who starts it, which model? -> Read-only agent, one per overlapping group, `haiku`, started by the tick's session (coordinator).
3. [end effect] Where is the map kept? -> The conducting session writes it through the run's command (coordinator).
4. [edges] When do edit sets arrive, what when a sibling changes? -> At `tasks.md` written; recalculated, mediator reports what moved (coordinator).
5. [project rules] ADR? -> No edit to ADR 0044; spec delta in `roadmap` plus `docs/roles.md` (coordinator).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `two-overlap-one-mediator` — when two changes of a roadmap run name the same function, spec requirement, test file or message key in their edit sets, the run starts exactly one mediator for that group; a test covers it.
- AC-2 `no-overlap-no-mediator` — when no two changes share any of those, no mediator is started; a test covers it, and a third change in a different group gets its own group's mediator only.
- AC-3 `mediator-read-only` — the mediator agent has no write or edit tool, `model: haiku`, and edits no file; its output is the map, the order, the shared-helper owner and what moved, as text.
- AC-4 `map-in-run-file` — the conducting session records the map in the run file through the run's command, one entry per group; a sibling's plan change updates the entry and a sibling's merge removes it.
- AC-5 `shared-edit-set-helper` — `siblings` and the mediator input read the edit sets through one helper; no second copy of the reading exists.
- AC-6 `approval-untouched` — no code path records a plan approval or a retro answer from the mediator's proposal; a test names the guard.
- AC-7 `docs-and-spec` — the `roadmap` spec delta and `docs/roles.md` describe the role; `python3 scripts/check.py` passes.

## Out of scope

- Editing ADR 0044 or `CLAUDE.md`.
- Ordering by the mediator without the conductor's say: it only proposes.
- Any change to plan approval or the review bench.
