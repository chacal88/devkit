<!-- devkit-stage proposal result=passed attempt=1 commit=f4880107604f47169f732f7eb45e2764f60a43bb -->
# Proposal

Change: `board-next-tick-wording` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `tasks.md` holds the how, `release.md`). Plan base: `f4880107` on `main`
`5728575d`. Script: `devkit-lite`.

## Why

The review of `roadmap-run-preopens-sessions` (2026-12-06) found that the status board's row for a
ready open change of a conducted run always reads `running.next-tick`, "goes on at the next tick of
the run". Since ADR 0054 a typed `/devkit roadmap` run has no scheduled task and no tick: each change
goes on in its own item session, or has none until the owner types the command again. The row tells
the owner to wait for something that never comes.

## What Changes

- `plugins/openspec/hooks/roadmap-loop.mjs`, `stateRow`: the row of a ready change of a conducted run
  (`s.reason.code === 'ready'` and `facts.conducted`) is chosen by the run it reads. A run that records
  its scheduled task keeps `running.next-tick`, byte for byte. A run with no task (an items run) says
  `running.item-session` when the change's item holds a live session (its `session` a string and its
  `lost` null), else `running.item-no-session`.
- `plugins/openspec/hooks/change-loop.mjs`, the message table: two new keys in `en` and `pt-BR`,
  `running.item-session` ("goes on in its own session") and `running.item-no-session` ("has no
  session: type /devkit roadmap again to start one"). `running.next-tick` keeps its two texts.
- `plugins/openspec/hooks/run-file.mjs`: `sessionOfItem`, the one predicate for "the item holds a live
  session" (D-6 of `roadmap-run-preopens-sessions`), is exported, its body unchanged, so the board
  reads the same rule `orderReady` and `wakeDue` read.
- Tests: four new tests in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; the expected row of
  the typed-run status test in `plugins/openspec/hooks/roadmap-loop.test.mjs` (line 1009 at the plan
  base), whose run file is an items run whose item has no session yet, changes to the new text.
- `docs/openspec-flow.md`: the clause that says the board reads "goes on at the next tick" gains the
  two item-session rows.

Non-goals (from `requirements.md`, Out of scope): the other "next tick" texts of the specs, the skill
and code comments, the legacy loop, and the removal of the tick. No order, wake, session start, claim
or hold changes. The state command's entry and the JSON board keep their `ready` reason and text: the
JSON board carries no row text, and `changeState` is not edited. The rest of the paragraph of
`docs/openspec-flow.md` that holds the edited clause is not rewritten. No ADR: nothing here is a new
locked decision.

## Acceptance criteria

- AC-1: on the status board of an items run, a ready open change whose item holds a live session reads, in `en` and `pt-BR`, that it goes on in its own session, and nothing about a tick.
- AC-2: on the same board, a ready open change with no live session (lost, refused, not started yet, or not an item of the run) reads that it has no session and that typing `/devkit roadmap` again starts one.
- AC-3: on the status board of a run that records its scheduled task, the same change still reads `running.next-tick`, byte for byte.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: the requirement "The board places each open change by its state" has a
  scenario, "A change waiting for the next tick", that says every ready open change's row reads that
  it goes on at the next tick. It is modified to name the run that records its scheduled task, and one
  requirement is added: the row of a ready change of a conducted run says how the change goes on (the
  next tick, its own session, or no session and the command to type).

## Impact

- `devkit-openspec` (pack): `roadmap-loop.mjs` (`stateRow` and one import), `change-loop.mjs` (four
  message lines), `run-file.mjs` (one `export`), two test files, `docs/openspec-flow.md` (one clause).
  A patch release, through `release.md`.
- Other packs, `scripts/`, CI: none. No test file is added or moved, so `scripts/test-map.json` is not
  edited.
- Decisions cited: ADR 0017 decision 1 and ADR 0042 decisions 1 and 2 (the state is derived in one
  place and the JSON board carries it; neither changes), ADR 0044 decision 4 (a run with its task: the
  next tick goes on from the files), ADR 0054 decisions 1 and 4 (an items run: each item's session is
  ordered by message; typed again, the command starts sessions only for the items that have none),
  ADR 0034 (the delivery writes the version from `release.md`), ADR 0036 and ADR 0037 decision 5 (the
  gates run the tests the change's own files map to). Open decisions inherited: none (the repository
  keeps no open-decisions log).
- Exit criteria: `openspec validate board-next-tick-wording --type change --strict`,
  `node scripts/test-suite.mjs --own-files --direct`, `node scripts/test-suite.mjs --own-files` and
  `python3 scripts/check.py` pass.
