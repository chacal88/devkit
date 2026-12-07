<!-- devkit-stage proposal result=passed attempt=1 commit=b893c27c4075f23e0998f438526f6985c080c1e1 -->
# Proposal

- Change: `board-change-outside-roadmaps`
- Date: 2026-12-06
- Owner: the repository owner (requirements answered by the coordinator's session on the owner's delegation, see [requirements.md](requirements.md))
- PRD / tech spec: n/a; inputs are [requirements.md](requirements.md), the approved mock [mock/Board.html](mock/Board.html), the roadmap line in `openspec/roadmaps/panels.md` and `coordination-panels`' design D-1, D-2 and D-22 (`openspec/changes/archive/2026-11-29-coordination-panels/design.md`)
- Links: [tasks.md](tasks.md), [release.md](release.md), the spec deltas [roadmap-coordination](specs/roadmap-coordination/spec.md) and [devkit-panel](specs/devkit-panel/spec.md)
- Plan approval: devkit-lite asks no approval of its own: the coordinator relayed the owner's delegation on 2026-12-06 (coordinator-relayed, not typed in this session).

## Why

An unfinished change that no roadmap lists is a row of the text `/devkit status` under "Outside the
roadmap", but `roadmap-loop.mjs status --board` carries only each roadmap's groups, so the roadmap panel
draws it nowhere (coordination-panels named it a non-goal and its retro left this roadmap line). The owner
reads the panel, not the text board, to see every change at work.

## What Changes

- `roadmap-loop.mjs status --board` prints one more top-level key, `outside`, beside `roadmaps` and
  `invalid`: one row per change that is unfinished in this clone, or open on another machine through its
  claim on `origin`, and that no roadmap lists. A row has the keys of an In-progress row, `id`, `machine`,
  `phases` and `state`; a row of this clone carries the state entry the state command prints for that
  change, or `null` when its next step cannot be read. `version` stays 1.
- The rows of this clone come from the text board's own classifier (`boardPlaces`, the place it files
  under "Outside the roadmap" for a change off the roadmap), so the text and the JSON name the same
  changes; the next step and run facts of each such change are read once per board.
- The text `status`, every roadmap's groups and the rows a roadmap line gets today, the line open on
  another machine included, do not change.
- The roadmap panel draws, after the last board and before the who-owes line, a block headed
  `Fora dos roadmaps` (`Outside the roadmaps`) with its count and the note
  `Changes não terminadas que nenhum roadmap lista` (`Unfinished changes that no roadmap lists`),
  then one line per change drawn as an In-progress line (its press shows that change's panel; a change open on another machine reads
  `aberta em <machine>` with no press). With no such change the block is not drawn.
- The who-owes line counts an outside change while it is in progress: one waiting for the owner in "you",
  any other in "agents". The five counts under the Now box, the Now box and the band stay per roadmap.
- The board's guide (`docs/openspec-flow.md`) and the panel's README name the key and the block.

Non-goals: drawing the three kinds of roadmap line the text outside block also shows (Workflow
follow-up); another machine's state for an outside change (`change-state-other-machine`, which lands
after this change and builds on `outside`); any change to the text board's words; a new state field.

## Acceptance criteria

- AC-1 `json-outside`: with an unfinished change that no roadmap lists, `roadmap-loop.mjs status --board` prints it under `outside` with its `id`, `machine`, `phases` and `state`; with none, `outside` is an empty array.
- AC-2 `json-not-others`: a change another roadmap lists is not under `outside`; neither is a roadmap line that is ticked but not archived, archived with its line unticked, or begun under the previous script.
- AC-3 `json-survives`: an unfinished change whose action cannot be read does not make `status --board` fail (exit 0), and its row carries no state.
- AC-4 `text-unchanged`: no behaviour changes in the text `status` output.
- AC-5 `parse`: the pane's board reader returns the `outside` rows and reads a board with no `outside` key as an empty list.
- AC-6 `draw`: the roadmap pane draws "Outside the roadmaps" with the count after the last board and before the owes line, one line per change that presses to its change panel; with no outside change the block is not drawn.
- AC-7 `owes`: an outside change in progress counts in the owes line; the header's five counts do not change.
- AC-8 `additive`: no behaviour changes in the existing in-progress rows nor in the remote/claims branch of `collectRoadmap`.

Reading of the criteria, decided by the planner and open to the readiness review:

- AC-1, "open on another machine": the board reads the claims of every change branch on `origin` once,
  from this clone's remote-tracking refs only (no GitHub call), and lists a branch whose claim it read,
  that is not archived, not unfinished here and on no roadmap, with the claim's machine (`null` when the
  claim names none, the rule a roadmap line open elsewhere follows today), no phases and `state` null. A
  branch whose claim cannot be read here (its ref not current) is not listed. The order: this clone's
  rows in the text board's order, then the remote rows by id.
- AC-1 with no valid roadmap: `outside` is `[]`; the text board then has no outside block either (it
  lists the unfinished changes under its no-roadmap heading).
- AC-3: a usage error of the change loop or of the stage checker (the two a roadmap line survives) gives
  the row `state` null; a change on the previous script also gets `state` null and keeps its row (the
  text board lists it outside too); any other error stops `status --board` with exit 3, as for a line.
- AC-7, "in progress": every outside row is an unfinished change drawn as an In-progress line, so it
  counts unless its state entry reads `archived`; `waiting-for-owner` and `blocked` count for you, any
  other state or none for agents, the rule a board's In-progress line follows. The figures come from a
  new helper; `boardCounts`, `actingCount` and `inProgressSum` are unchanged.
- AC-6: the owes line keeps the words of `panels-board-extras`; the mock's foot line wording is
  illustrative. The block's labels are new keys of `hooks/text.ts` in both tables; `hooks/i18n.ts` holds
  no labels and does not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: the JSON board lists the unfinished changes no roadmap lists, survives one
  whose next step cannot be read, and leaves the text board and the roadmaps' groups as they are (ADDED
  requirements).
- `devkit-panel`: the roadmap panel's block of the changes outside the roadmaps, and the figures over the
  boards that leave them out (ADDED); the who-owes line counts them (MODIFIED "The roadmap panel ends with
  who owes the next action", its two scenarios kept as they are).

## Impact

- devkit-openspec: `hooks/roadmap-loop.mjs` (`collectRoadmap`'s new `outside` option, `boardPlaces`' flag
  on its off-roadmap place, the new `outsideJsonOf`, `sharedReads`' second claims read, `statusBoard`).
  `hooks/change-loop.mjs` does not change. Tests in `hooks/roadmap-board.test.mjs`.
- devkit-panel: `types/index.d.ts`, `hooks/model.ts`, `hooks/roadmap-panel.ts`, `hooks/register.tsx`,
  `hooks/text.ts`, `hooks/fixtures/board.ts`, `README.md`; tests in `hooks/model.test.tsx`,
  `hooks/screens.test.tsx`, `hooks/panel.test.tsx`.
- `docs/openspec-flow.md`; the release note `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`).
- No test file or script is added or moved, so `scripts/test-map.json` is not edited.
- Cost of a board read: one more `git ls-remote` and one next-step read per outside change of this clone;
  the real run times it against the 15 s bound of the `devkit-panel` spec.

## Dependencies

- `coordination-panels` (archived) and `panels-board-extras` (archived): the JSON board, its fixture, the
  roadmap panel, the In-progress line with its machine row, the counts and who-owes lines.
- `change-state-other-machine` (open) lands after this change and builds on `outside` and the panel's
  outside block (the coordinator's order).

## Decisions cited

- ADR 0042 (`docs/adr/0042-coordination-panels.md`), decisions 1, 2 and 4: an outside row's state entry is
  built by the one `stateEntryOf` from the run facts `stateFactsOf` reads; the rows of this clone come from
  the one classifier of both boards. Decision 2's "a change sits in the same group in both" holds for every
  row of this clone; a row open only on another machine has no text row, because the text board reads no
  claim of a change off every roadmap and AC-4 keeps it as it is.
- ADR 0017, decision 1: the state stays derived in one place. ADR 0020, decision 1: a claim names the
  machine a change is open on.
- ADR 0026, ADR 0036, ADR 0037 and ADR 0041: the panel's tests run under `plugin test`; the phase gates
  run the direct tier, the evidence gate the own-files tier; the suite runs on the fake git, one row on
  real git.
- ADR 0034: the release note carries the bumps; no task bumps a version. ADR 0052: the short script's
  plan approval (delegated, above).

## Open decisions inherited

None.

## Exit criteria

- `openspec validate board-change-outside-roadmaps --type change --strict` passes.
- Each phase gate of tasks.md is green, and the evidence gate (the panel's `plugin test`,
  `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`) is green after the last base
  merge, each selective part its own `pass` row in `evidence.md`, plus the real-git row of the touched
  suite test file.

## Workflow follow-up

- One roadmap candidate for the retro: draw on the boards the three kinds of roadmap line the text outside
  block shows (ticked but not archived, archived with the line unticked, began under the previous script).
