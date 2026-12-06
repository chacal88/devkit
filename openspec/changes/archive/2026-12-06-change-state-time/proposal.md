<!-- devkit-stage proposal result=passed attempt=1 commit=0a4efc431a1b3e9bce2a6f0700066160d8eea8b0 -->
# Proposal

- Change: `change-state-time`
- Date: 2026-12-06
- Owner: the repository owner (grill and mock delegated to the coordinator's session, see `requirements.md` and `mockup.md`)
- PRD / tech spec: n/a; inputs are [requirements.md](requirements.md), [decisions.md](decisions.md) and the approved mock ([mockup.md](mockup.md), `mock/`)

## Why

The change state carries no time, so no panel can show how long a change has been in its current
state: the approved mock of `coordination-panels` drew those times and the panels left them out
(ADR 0042's review trigger, "a time no command gives"). The run file already records when each fact
that decides a state happened, so the state command can give that time without a new store.

## What Changes

- `changeState` (`plugins/openspec/hooks/change-loop.mjs`) adds `since` to every state it derives: the
  ISO UTC time of the run-file record that decided the state (`inflight[id].at`, `ownerWaits[id].at`,
  `holds[id].at`, `declared[id].at`), or `null` when no record decided it or the record holds no
  readable time. The state command's entries, the JSON board's in-progress rows (they carry the same
  state entry) and the `state` of `next`'s action gain the field; no text output changes.
- The three places `roadmap-loop.mjs` writes a declared end (`reply` of a declared key, an id `open`
  refuses, a change only the base holds) record `at`, the time it was declared.
- The panel pack reads `since` (`PanelsState`), formats it with the pane's clock (`agora`/`now` under
  one minute, then whole `min`, `h`, `d`) through the label tables of both languages, and draws it at
  the end of the sub line of a card under In progress and left of the who-acts pill of the change
  panel's Now box, as the approved mock draws them. `since` null draws nothing.
- Documents: the state paragraph of `docs/openspec-flow.md` names the field; the panel README says
  which time the pane draws.

Non-goals: the change's age, the start of each stage, times on stage lines, a time in the roadmap
panel's Now box, the band or the stage detail; stage results in the state entry, another machine's
changes, the board extras and the owner's desktop look (their own roadmap lines). No new run-file
field other than `at` on a declared end; no time read from file times, git or GitHub.

## Acceptance criteria

- AC-1 `since-in-state`: for a change whose state a run-file record decides (an in-flight stage or wait, an owner line, a hold, a declared end), `changeState` returns `since` equal to that record's time as an ISO UTC string.
- AC-2 `since-null-unknown`: for a change with no such record (outside a roadmap run, or a state derived from the action alone), `since` is `null`; no time is invented.
- AC-3 `declared-end-time`: a declared end (`blocked` or `waiting-for-owner`) records the time it was declared, and the state entry's `since` is that time.
- AC-4 `json-carries-since`: `change-loop.mjs state --json` entries and the JSON board's in-progress rows carry `since`; the text outputs of `state`, the status line and the text board are unchanged.
- AC-5 `board-card-time`: the roadmap panel's in-progress card shows how long the change has been in its state when `since` is set (`agora`/`now`, `<n> min`, `<n> h`, `<n> d`) and no time when it is null, in `pt-BR` and `en`.
- AC-6 `now-box-time`: the change panel's Now box shows the same time under the same rule.
- AC-7 `no-behaviour-change`: no other behaviour changes: states, reasons, stages, titles and the order of changes read as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-state`: each entry carries `since`, the time its state began, from the run-file record that
  decided it; a declared end records when it was declared.
- `devkit-panel`: a card under In progress and the change panel's Now box draw how long the change has
  been in its state; the requirement "The panels show no time a command does not give" is restated to
  allow that time, which the state command now gives.

## Impact

- devkit-openspec: `hooks/change-loop.mjs` (`changeState`, one helper), `hooks/roadmap-loop.mjs` (the
  three declared-end writers and the run-file shape comment), their tests, one new test file and
  `scripts/test-map.json`. Additive JSON field; no command's text changes.
- devkit-panel: `types/index.d.ts`, `hooks/model.ts`, `hooks/text.ts`, `hooks/rows.tsx`,
  `hooks/roadmap-panel.ts`, `hooks/change-panel.ts`, the two state-bearing fixtures, the panel tests
  and `README.md`.
- Repository: `docs/openspec-flow.md`; the release note `release.md`.

## Dependencies

- `coordination-panels` (archived 2026-11-29): the JSON board, the state entry on its rows and the
  panels this change extends.
- Sibling lines on the same code, still open: `board-survives-unreadable-line` (train 66, the board
  code of `roadmap-loop.mjs`), `change-state-stage-results` (the state entry and `PanelsState`),
  `change-state-other-machine` and `panels-board-extras` (the in-progress card). The plan merges
  `origin/main` before its final verify; the order against the open siblings is the coordinator's.

## Decisions cited

- ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1: the state is derived
  in one place and stored nowhere; `since` is derived on each read.
- ADR 0042 (`docs/adr/0042-coordination-panels.md`), decisions 1 and 2 and its review trigger: the panels
  read the state command and the JSON board; the time now comes from the state command.
- ADR 0044 (`docs/adr/0044-helper-conductor.md`): the conducted run's holds and owner lines, whose `at`
  the state reads.
- [decisions.md](decisions.md): no new record.

## Open decisions inherited

None.
