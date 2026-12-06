<!-- devkit-stage mockup result=passed attempt=1 commit=9e926d54cf2969ced418892d12f6e1504f0f3d13 -->
# Mock-up

The base is the screens the owner approved in `coordination-panels`
(`openspec/changes/archive/2026-11-29-coordination-panels/mock/`), copied whole into `mock/` with every
element kept (text in Brazilian Portuguese, as approved). Only the parts that gain a time are redrawn:
the board's in-progress card and the change panel's Now box. Stage detail, band and help are the
approved files, unchanged (`Stage.dc.html`, `Band.dc.html`, `Help.dc.html`).

Time format drawn: `agora` under one minute, then `12 min`, `5 h`, `2 d`; nothing when `since` is null.
The time is grey text, in the accent colour on a card where the owner acts.

## Files

| Screen | File | What changed |
| --- | --- | --- |
| Roadmap board | `mock/Manager.dc.html` | Board `default`, "Em andamento": the sub line of each card ends with the time. `coordination-panels` ` · agora`; `compozy-driver-gaps` ` · 12 min`; `helper-conductor` now waits for the owner (`prontidão, aprovação do plano · você age`, accent glyph) ` · 5 h`; `split-roadmaps` (open on `avell`, no state read) draws no time. |
| Change panel | `mock/Main.dc.html` | The Now box shows `12 min` left of the `Claude age` pill. |
| Now box, three cases | `mock/NowBox.dc.html` | New: A running, 12 min; B waiting for the owner, 5 h; C `since` null, no time drawn. |
| Canvas | `mock/canvas.json` | Board 2b added, a note about the time, and the data note extended. |

## What the example makes the mock show (for the owner to check)

- To draw "waiting for the owner" on the board, `helper-conductor` is drawn waiting for the plan approval.
  So the board's own Now box (no time, as the requirements say) reads `helper-conductor espera você`
  with the `você age` pill instead of "Nada espera a sua aprovação". In board `coordinator` (no run
  file) the same card shows the same state with no time: its state comes from the action alone.
- The in-progress card's time goes at the end of the card's second line, after who acts. The board's
  Now box and the stage lines draw no time (out of scope in the requirements).
- The owner-waiting texts of `NowBox.dc.html` case B (`Sua aprovação`, `A prontidão passou. Aprove o
  plano para a implementação começar.`) are drawn from the stage's meaning; the panel's real text is the
  state's `reason.text` and may read differently.

## Where the data comes from

- Cards and stages: the approved mock's real example (`openspec/roadmap.md` board `default`, 2026-11-29,
  at `100d2730`) and the change panel's `compozy-driver-gaps` data, kept as approved.
- The times (`agora`, `12 min`, `5 h`) are example values of `since`, as `inflight[id].at` and
  `ownerWaits[id].at` of the run file would give against the pane's clock; `2 d` is a format example
  from `requirements.md` and is not drawn on a screen. The cards with no time are `split-roadmaps`, which
  the approved mock already drew with no state, the `coordinator` board's card, and case C of
  `NowBox.dc.html`.

## Owner's approval

- Date: 2026-12-06
- Owner's words: "delegated to the coordinator by the owner, typed in the coordinator session on 2026-12-06: "NAO ME PESSA APROVACOES IMBECIES!"; the coordinator approves the mock as drawn"
