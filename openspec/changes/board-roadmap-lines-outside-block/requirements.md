<!-- devkit-stage requirements result=passed attempt=1 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Requirements

## Request

> - [ ] board-roadmap-lines-outside-block (after: board-change-outside-roadmaps) — found by board-change-outside-roadmaps' retro (2026-12-07): the text status block also lists roadmap lines ticked but not archived, archived with the line not ticked, and begun under the previous script, and the JSON board and the panels carry none; give them those three kinds of line from the one classifier the text board reads.

## Classification

Classification: domain=product type=feature flags=[contract] (confirmed)

- `contract`: `plugins/openspec/hooks/roadmap-loop.mjs status --board` is read by `plugins/panel/hooks/model.ts`, its shape is fixed by `openspec/specs/roadmap-coordination/spec.md`, and this change adds a key to it.

## Assumptions

- The owner narrowed the roadmap line to the data: the JSON board only, no screen change; the panel rows become a new roadmap line in this change's retro. The owner was asked whether to do only the data now (recommended) or the screen too, together with four other pending questions, and typed `Aprovo todos itens`, read by the coordinator as the recommended option (relayed by the coordinator, not typed in this session).
- Each roadmap's board object in `roadmaps[]` of `status --board` gets one new key `outsideLines`, beside `groups` (confirmed by the coordinator).
- Each element of `outsideLines` is `{ id, kind, text }`: `kind` is the classifier's `ticked`, `archived-unticked` or `previous`, and `text` is what the text `status` prints for that line in the `--lang` of the run (`outside.ticked`, `outside.unticked`, `outside.previous`) (confirmed by the coordinator).
- `outsideLines` is always present, `[]` when the roadmap has no such line, and `version` stays 1 (confirmed by the coordinator).
- The rows come from the one placing both boards read, `boardPlaces` in `plugins/openspec/hooks/roadmap-loop.mjs`; no second classification.

## Acceptance criteria

- AC-1: a roadmap line ticked whose change is not archived is in its roadmap's `outsideLines` with `kind` `ticked` and the words of its text `status` row, in `en` and `pt-BR`.
- AC-2: a line whose change is archived and whose line is not ticked is in `outsideLines` with `kind` `archived-unticked`, and its id is still in `groups.archived`.
- AC-3: a line whose open change began under the previous script is in `outsideLines` with `kind` `previous`.
- AC-4: a roadmap with none of the three kinds has `outsideLines` `[]`, and `version` is 1.
- AC-5: the pane draws the same rows for a board that carries `outsideLines` rows as for the same board without the key.
- AC-6: no behaviour changes in the text `status` output, in the five `groups` or in the top-level `outside` key.

## Out of scope

- Drawing these lines in the panel (a later roadmap line).
- The `@train` and `@run` rows, and the unfinished changes no roadmap lists (already in the top-level `outside` key).

### Answered by triage

1. [edges] Does an archived-unticked line stay in `groups.archived` as well as appear under the new key? → Yes; the pane draws the ids of `groups.archived`, so removing it would change the screen (source: `plugins/panel/hooks/roadmap-panel.ts:204`).
2. [scope] Are the other rows of the text board's outside block, and the `@train` and `@run` rows, out of scope? → Yes; the line asks only for those three kinds (source: `openspec/roadmaps/panels.md:27`).
3. [project rules] Does this need a spec delta on `roadmap-coordination`? → Yes; it changes what the JSON board prints (source: `openspec/schemas/devkit-lite/schema.yaml:65`).
