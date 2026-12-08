<!-- devkit-stage mockup result=pending attempt=1 commit=57d1def4f6a68abfe6cf6dbea63ccec45470d397 -->
# Mock-up

## Screens

| Screen | File | Real example it draws from |
| --- | --- | --- |
| The pane's In progress group of a roadmap board: four cards (1, 2a, 2b, 3), once in pt-BR and once in en | `mock/in-progress-group.html` | Ids `change-state-time` and `change-state-stage-results` are lines of this repository's roadmap; the 15 stages and the stage titles come from `plugins/panel/hooks/fixtures/state.ts`; the words from `text.ts` (pt-BR and en tables); the times (`3 h`, `12 min`, `4 min`) are example elapsed values `sinceLabel` would return; machine `avell` is the owner's second machine. |

## The cards

1. A line of this clone: pressable id, `10 de 15 etapas ›`, `implementação · Claude age · 3 h`, dots, machine row `esta máquina` + `Abrir`.
2a. A line open on `avell` with a state, Claude acts: `aberta em avell · implementação · Claude age · 12 min`, `10 de 15 etapas ›`, dots, green glyph, no press, no machine row, no Open link.
2b. The same waiting on the owner: `aberta em avell · aprovação · você age · 4 min`, `9 de 15 etapas ›`, accent glyph, tint, time in accent.
3. A line open on `avell` with `state` null: id and `aberta em avell`, green glyph, nothing else (today's row).

## Elements to code (for design D-4)

| Element in the mock | Drawn by |
| --- | --- |
| Group heading `Em andamento` / `In progress` | `boardRows` group heading, unchanged |
| Glyph `◐`, green | `inProgressRows`: `glyph { char: IN_PROGRESS, color: MOCK.done }`; for a remote row with a state, `stateLine` `glyph` |
| Glyph `◐`, accent (2b) | `stateLine` `glyph`, `MOCK.accent` when `whoActs(state)` is `owner` |
| Id in semibold | `text: line.id`, `strong: true` |
| Id as a press (card 1 only) | `press: changePress(line.id)`; absent on cards 2a, 2b, 3 (D-4 "no `press`") |
| Stage count at the right `10 de 15 etapas ›` / `10 of 15 stages ›` | `stateLine` `right`: `text.roadmap.stages(stageCount(stages, stage), stages.length)`; absent on card 3 |
| Sub line, card 1: `implementação · Claude age` | `stateLine` `sub`: `inlineTitle(stageTitle)` (+ `, text.roadmap.phase` when `phase` and `line.phases` are set) + ` · ` + `text.now.who[who]` (`PT_WHO` / `EN_WHO`) |
| Sub line, cards 2a and 2b: words first | `sub: \`${where} · ${sub}\`` with `where` = `text.roadmap.otherMachine(machine)` (`aberta em avell` / `open on avell`; `anotherMachine` for `''`) |
| Sub line, card 3: `aberta em avell` / `open on avell` | `sub: where` alone, `line.state === null`, today's row |
| Time after the sub ` · 12 min` | `stateLine` `time { text: sinceLabel(state.since, ctx.now, text), who }`, drawn by `rows.tsx` after the sub, accent when `who` is `owner` (2b), body otherwise; `text.since.minutes` / `hours` |
| Dots `✓✓…●○○…` | `stateLine` `marks`: `stageMarks(stages, stage)`, drawn by `rows.tsx` (`MARK_GLYPH`, `MARK_COLOR`); absent on card 3 |
| Tint behind the card (2b) | `stateLine` `tint: true` when who acts is `owner`; `MOCK.stepBg` in `rows.tsx` |
| Machine row `esta máquina · Abrir` / `this machine · Open` (card 1 only) | `machine { text: ctx.machine ?? text.roadmap.thisMachine, open { label: text.roadmap.open, press: openPress(id) } }`; absent on 2a, 2b, 3 (D-4 "no `machine`") |
| No error line above cards 2a and 2b | `inProgressRows` builds no `errorLine` on the `machine !== null` branch; it reads `line.state` only, never `states` |
| Not drawn on a remote card | Now box, owner counts and band: unchanged (D-5, `rowStatesOf` keeps its `machine === null` filter) |

No new element: every part is a field of the existing `line` row (`glyph`, `text`, `right`, `sub`, `time`, `marks`, `tint`, `press`, `machine`).

## Approval

Approved by the coordinator under the owner's delegation (cards 1, 2a, 2b and 3, pt-BR and en), 2026-12-06.
