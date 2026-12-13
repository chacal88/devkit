<!-- devkit-stage proposal result=passed attempt=2 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Proposal

- Change: `board-roadmap-lines-outside-block`
- Date: 2026-12-12
- Owner: the repository owner (requirements answered through the coordinator's session, see [requirements.md](requirements.md))
- PRD / tech spec: n/a; inputs are [requirements.md](requirements.md), [decisions.md](decisions.md), the roadmap line in `openspec/roadmaps/panels.md` (Round 62) and ADR 0042 (`docs/adr/0042-coordination-panels.md`)
- Links: [design.md](design.md), [tasks.md](tasks.md), [release.md](release.md), the spec delta [roadmap-coordination](specs/roadmap-coordination/spec.md)
- Plan base: `origin/main` at `96a99218` plus the open commit `3bd026db`

## Why

Under "Outside the roadmap" the text `/devkit status` lists three kinds of roadmap line: ticked but not
archived, archived with the line not ticked, and begun under the previous script. The JSON board that
`roadmap-loop.mjs status --board` prints for the panels has none of them, so a reader of the JSON
cannot tell those lines from lines that need nothing (board-change-outside-roadmaps' retro,
2026-12-07). The owner narrowed this change to the data: the JSON board gets the rows, and the panel
rows become a later roadmap line.

## What Changes

- Every roadmap's object in `roadmaps[]` of `status --board`, named roadmaps included, gets one new
  key, `outsideLines`, beside `groups`: one row `{ id, kind, text }` per line of that roadmap of one of
  the three kinds. `kind` is the classifier's class, `ticked`, `archived-unticked` or `previous`;
  `text` is the words the text board prints under "Outside the roadmap" for that class, in the
  `--lang` of the run (`outside.ticked`, `outside.unticked`, `outside.previous`). The text `status`
  lists the default roadmap's lines only, so a named roadmap's rows have no text row to match, but
  they take the same words from the same placing. The rows keep the roadmap's file order. The key is
  always present, `[]` when the roadmap has no such line; `version` stays 1.
- The rows come from the one placing both boards read (`boardPlaces` in
  `plugins/openspec/hooks/roadmap-loop.mjs`), read by `boardJsonOf`: no second classification, and
  `boardPlaces` itself does not change.
- An archived-unticked line stays in `groups.archived` too, since the pane draws the ids of that group.
- The panel pack's board fixture (`plugins/panel/hooks/fixtures/board.ts`) gains the key, as the
  loop's fixture test requires. Two panel tests prove that the pane draws the same rows with and
  without the key. No panel source file changes.
- The board's guide (`docs/openspec-flow.md`) names the key.

Non-goals: drawing these lines on the roadmap panel (a later roadmap line); the `@train` and `@run`
rows and the unfinished changes no roadmap lists (the latter already in the top-level `outside` key);
any change to the text board's words, to the five groups or to the top-level `outside` key; a new
board `version`.

## Acceptance criteria

- AC-1: a roadmap line ticked whose change is not archived is in its roadmap's `outsideLines` with `kind` `ticked` and the words of its text `status` row, in `en` and `pt-BR`.
- AC-2: a line whose change is archived and whose line is not ticked is in `outsideLines` with `kind` `archived-unticked`, and its id is still in `groups.archived`.
- AC-3: a line whose open change began under the previous script is in `outsideLines` with `kind` `previous`.
- AC-4: a roadmap with none of the three kinds has `outsideLines` `[]`, and `version` is 1.
- AC-5: the pane draws the same rows for a board that carries `outsideLines` rows as for the same board without the key.
- AC-6: no behaviour changes in the text `status` output, in the five `groups` or in the top-level `outside` key.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: one ADDED requirement, the JSON board's `outsideLines` per roadmap. No
  existing requirement is modified: "One key per field" lists what a board's object holds and does
  not say "only"; "Roadmap lines the text board files outside" concerns the top-level `outside` key,
  which this change leaves as it is.

No `devkit-panel` delta: no requirement of the pane changes, and the pane's parser already drops
keys it does not read (`plugins/panel/hooks/model.ts`, `parseBoard`).

## Impact

- devkit-openspec: `plugins/openspec/hooks/roadmap-loop.mjs`, the function `boardJsonOf` and one new
  module constant beside `ARCHIVED_CLASSES`; the tests in `plugins/openspec/hooks/roadmap-board.test.mjs`.
- devkit-panel: `plugins/panel/hooks/fixtures/board.ts` (the composed key) and one test each in
  `plugins/panel/hooks/model.test.tsx` and `plugins/panel/hooks/screens.test.tsx`; no source file.
- Repository: `docs/openspec-flow.md` (one clause of the `status --board` sentence); the spec delta.
  `scripts/test-map.json` is not edited: no test file is added or moved.
- Dependencies: board-change-outside-roadmaps (archived 2026-12-07) delivered the top-level `outside`
  key and the fixture's `outside` row this change keeps. No open decision is inherited.
- Siblings: other changes in flight edit `collectRoadmap`, `tickCmd`, `readAction`, `itemTurnCmd`,
  `helperEnd`, `helperNext` and `conductCmd` of `roadmap-loop.mjs`; this change touches none of them.
  `fixtures-test-map-importers` edits `scripts/test-map.json` and `guard.test.mjs`, which this change
  does not touch.

## Exit criteria

- `openspec validate board-roadmap-lines-outside-block --type change --strict` passes.
- The gates of [tasks.md](tasks.md): the panel pack's `plugin test plugins/panel`,
  `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`, each green on its own row.

## Decisions cited

- ADR 0042 (`docs/adr/0042-coordination-panels.md`), decision 2: one classifier feeds the text board
  and the JSON board; the board is a versioned contract between the two packs.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; no task bumps a version.
- ADR 0036 and ADR 0037 decision 5: the selective gates. ADR 0026 decision 6: the panel's tests run
  outside the suite, through `plugin test`.
- [decisions.md](decisions.md): no new record is needed.

Open decisions inherited: none.
