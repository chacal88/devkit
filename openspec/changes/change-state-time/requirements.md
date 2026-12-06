<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> change-state-time (after: coordination-panels) — found by coordination-panels' plan and retro (2026-11-30): the change state carries no time, so no panel shows when a stage began or how long a change has waited (the mock's times). Add the time each state began to the state command, then draw it in the panels.

## Classification

Classification: domain=process type=feature flags=[ui, contract] (confirmed by the coordinator's session on the owner's delegation of 2026-12-05)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The time is "how long the change has been in its current state", drawn on the board's in-progress card and in the Now box of the change panel. The change's age, the time each stage began and the stage lines' times stay out, unless the change's age costs no new source.
- The instant comes from the run file's records of the fact that decided the state, not from a new store: `inflight[id].at` (running, waiting-on-github), `ownerWaits[id].at` (waiting-for-owner by an owner line), `holds[id].at` (held states). A declared end (`declared[id]`, `blocked` or `waiting-for-owner`) gets an `at` recorded when it is declared. Where no record carries a time (a change outside a roadmap run, an old run file, a state derived from the action alone), the value is `null` and nothing is drawn; a time is never invented or read from file times or from git.
- The field is `since` on the state entry that `changeState` in `plugins/openspec/hooks/change-loop.mjs` builds: an ISO UTC string or `null`. It is additive: the text outputs of the `state` command, the status line and the text board do not change, and the JSON board row carries the same field as the row's `state`.
- The panel types (`PanelsState` in `plugins/panel/types`) gain `since`; the panels draw the time with the pane's own clock (`$.clock.now()`), as `agora` / `now` under one minute, then whole minutes, hours and days (`12 min`, `5 h`, `2 d`), in `pt-BR` and `en` through the existing i18n tables. A state with `since` null draws no time.
- The base of the screens is the approved mock of `coordination-panels` (`openspec/changes/archive/2026-11-29-coordination-panels/mock/`); the mock of this change redraws only the parts with a time (the board's in-progress card and the change panel's Now box), with a real example's data, and the owner approves it before the plan.
- Before readiness the plan searches every test that pins the state object by a list of fields and every panel sample table (`plugins/openspec/hooks/change-state-*.test.mjs`, `plugins/panel/hooks/*.test.tsx`, the fixtures), by field and key names as well as by the literal output.
- Out of scope, kept as the roadmap's own lines: the stage results in the state entry (`change-state-stage-results`), a change open only on another machine (`change-state-other-machine`), the board extras (`panels-board-extras`), the owner's look at the desktop pane (`panels-owner-look`).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `since-in-state`: for a change whose state a run-file record decides (an in-flight stage or wait, an owner line, a hold, a declared end), `changeState` returns `since` equal to that record's time as an ISO UTC string.
- AC-2 `since-null-unknown`: for a change with no such record (outside a roadmap run, or a state derived from the action alone), `since` is `null`; no time is invented.
- AC-3 `declared-end-time`: a declared end (`blocked` or `waiting-for-owner`) records the time it was declared, and the state entry's `since` is that time.
- AC-4 `json-carries-since`: `change-loop.mjs state --json` entries and the JSON board's in-progress rows carry `since`; the text outputs of `state`, the status line and the text board are unchanged.
- AC-5 `board-card-time`: the roadmap panel's in-progress card shows how long the change has been in its state when `since` is set (`agora`/`now`, `<n> min`, `<n> h`, `<n> d`) and no time when it is null, in `pt-BR` and `en`.
- AC-6 `now-box-time`: the change panel's Now box shows the same time under the same rule.
- AC-7 `no-behaviour-change`: no other behaviour changes: states, reasons, stages, titles and the order of changes read as before.

## Out of scope

- The change's age, the start of each stage and times on stage lines.
- Stage results in the state entry, another machine's changes, the board extras and the owner's desktop look (the roadmap's own lines).
