<!-- devkit-stage mockup result=passed attempt=1 commit=100d2730c1ce7818d22392f84e3829ca2084f378 -->
# Mock-up

The screens are not drawn from scratch: they are the five screens the owner approved in
`orchestrator-replan` (decision D-6, `openspec/changes/archive/2026-11-19-orchestrator-replan/mock/`),
copied into `mock/` with every element kept, and edited only where `requirements.md` asks. The screens'
text stays in Brazilian Portuguese, as approved; below, each screen string is quoted in a backtick
span. `planning-page.pt-BR.html` was not copied.

The approval to record is the owner's words of 2026-11-29 already quoted in `requirements.md`
("Request"): the owner calls the mocks done and asks why the panels are not built yet. The session
records it; this file stays `result=pending` until then.

## Files

| Screen | File | Board in `mock/canvas.json` |
| --- | --- | --- |
| Roadmap coordinator's panel | `mock/Manager.dc.html` | 1, 400 x 2140 (was 1040), new title |
| Change coordinator's panel | `mock/Main.dc.html` | 2, 400 x 1260 (was 1180) |
| Stage detail | `mock/Stage.dc.html` | 3, 400 x 940 (was 860) |
| Band above the prompt box | `mock/Band.dc.html` | 4, 760 x 132, moved to y 2260 under the taller board 1 |
| Help panel | `mock/Help.dc.html` | 5, 400 x 1100 (was 980) |
| Canvas | `mock/canvas.json` | board 1's title, the heights and position above, and the data note naming the real sources |

The files keep the approved Claude Design format (`<x-dc>`, a local `support.js` that is in neither
folder, and the `{{accent}}` colour, `#B0502C` by default). No file fetches anything and no image file
is kept. Every element is one the pane can draw (`plugins/panel/hooks/pane.tsx:25-30`: Box, Text,
Button, Link, Code, Markdown): text, the glyphs ✓ ● ◐ ○ – ›, buttons, links, a code block, and the
approved progress bar of the stage detail.

## Where the data comes from (2026-11-29, at `100d2730`)

- Board `default`: `openspec/roadmap.md` (86 lines in 69 rounds) and the folders under
  `openspec/changes/archive/` (68 of those lines archived; 53 rounds complete, 7 rounds with no line).
  The groups follow `classifyLines` of `plugins/openspec/hooks/roadmap-loop.mjs` and
  `roadmap-loop.mjs status`: in progress `coordination-panels`, `compozy-driver-gaps`,
  `helper-conductor`, and `split-roadmaps` (open on the machine `avell`); nine ready; `coordination-cleanup`
  waits for `coordination-panels` (its `after:` is not archived). The run's places (4) come from
  `<git-common-dir>/devkit/roadmap-run.json`.
- Board `coordinator`: `openspec/roadmaps/coordinator.md` as `split-roadmaps` writes it on branch
  `train/30` (rounds 24 and 29, three lines); no run file for it.
- States and stage lists: `node plugins/openspec/hooks/change-loop.mjs state --lang pt-BR`. Its
  `stages` list for this repository's `devkit` script has 15 stages (`open` to `retro`, no unit or E2E
  stage). Every change of the board reads `running`, so the "Now" box reads Claude acts and nothing
  waits for the owner. `flow-check.mjs coordination-panels --json` gives the agent the flow names for
  each stage.
- Change panel, stage detail and band: `compozy-driver-gaps` in its worktree
  `compozy-driver-gaps-mac-proof`: its stage file headers (`readiness.md` attempt 2, `approval.md`
  passed, no `mockup.md`, a classification without `ui`), its `tasks.md` (5 phases, 21 of 23 tasks,
  phase 5 open with 5.1 and 5.2, phase 5's gate line) and its roadmap line's text for the summary.
  `helper-conductor`'s line uses its `tasks.md` (6 phases, open tasks only in phase 6).
- Help: the verbs of `requirements.md` (assumption 33) and `openspec/config.yaml` (`driver: claude`,
  `delivery.model: trunk-auto` with `ship: merge`, `language: en`, no Jira key, no E2E command).

## Elements per screen

Marks: **[mock]** an element of the approved mock, kept as it is; **[mock, edited]** kept, with the
change the requirements ask or with today's data; **[added: coordinator decision]** one of the three
elements the coordinator's decision on question 3 adds; **[required]** an element another assumption of
`requirements.md` asks for.

### `mock/Manager.dc.html`: the roadmap coordinator's panel

1. **[mock]** Title bar: `devkit · manager` and the `↻ Atualizar` button.
2. **[mock]** Board header caption `Esta conversa cuida do roadmap`.
3. **[mock, edited]** Board header title: the roadmap's name, `default` (was the project's name).
4. **[added: coordinator decision]** Header count line `68 de 86 changes arquivadas. Faltam 18.` (the mock's line, kept as the decision's count line).
5. **[mock, edited]** Places line `até 4 changes ao mesmo tempo, nesta execução`.
6. **[mock, edited]** "Now" box: caption `Agora`, the pill `Claude age` (green, as on the change panel; the accent pill `você age` is the same element when a change is `waiting-for-owner` or `blocked`), headline `Nada espera a sua aprovação`.
7. **[mock, edited]** "Now" box text `As 4 changes em andamento seguem sozinhas. Quando uma precisar de você, ela aparece aqui.` (the time part of the mock's text is gone, AC-11).
8. **[mock]** "Now" box foot line `Responda na conversa. O painel só mostra.`
9. **[added: coordinator decision, narrowed on 2026-11-29]** Train strip: the heading `Rodadas` with `54 de 58 completas` (complete rounds out of the rounds that have lines), and one wagon per round with lines not yet complete, in file order (on the merged tree's `default` roadmap 4 wagons: `17i 1/2`, `25d 4/6`, `20b 0/1`, `28j 0/1`, from `roadmap-loop.mjs status --board --lang pt-BR`; its 7 rounds with no line are notes, neither wagons nor counted). Each wagon is a bordered box with a glyph (◐ some lines archived, ○ none), its label and its delivered count out of its total. A board whose every round with lines is complete shows the line `Todas as rodadas completas.` in the place of the wagons; a board with no round with lines draws neither heading nor strip.
10. **[mock, edited]** Group `Em andamento` with `4 de 4` (places used out of the run's places).
11. **[mock, edited]** Lines `coordination-panels` (`2 de 15 etapas ›`, `mock-up de tela · Claude age`), `compozy-driver-gaps` (`10 de 15 etapas ›`, `implementação, fase 5 de 5 · Claude age`) and `helper-conductor` (`10 de 15 etapas ›`, `implementação, fase 6 de 6 · Claude age`), each with ◐ and a link to the change panel. The mock's highlight of a line waiting for the owner is not drawn: no line waits today.
12. **[added: coordinator decision]** Row of stage dots on each line under `Em andamento` that has a stage list, one glyph per stage of the state's `stages`: ✓ before the current stage, ● the current one, ○ the rest (`coordination-panels` 2 ✓, 1 ●, 12 ○; `compozy-driver-gaps` and `helper-conductor` 10 ✓, 1 ●, 4 ○).
13. **[required]** Line `split-roadmaps`: ◐ and `aberta em avell`, with no stage count, no dots and no link (assumption 30).
14. **[mock, edited]** Group `Prontas para começar` with its count (9) and one ○ line per change, the first with `próxima da fila`.
15. **[mock, edited]** Group `Esperando outra change` with its count (1): ○ `coordination-cleanup` and `depois de coordination-panels`.
16. **[mock]** Group `Travadas` with 0 and the empty line `Nenhuma. Uma change travada aparece aqui com o motivo.`
17. **[mock, edited]** Folded `› Arquivadas` with its count (68).
18. **[required]** Second board, the named roadmap `coordinator` (assumption 21), under a heavier divider: its header (caption `Roadmap`, title `coordinator`, `0 de 3 changes arquivadas. Faltam 3.`, and `sem execução em andamento` in the places line's place), its own strip (`24 0/1`, `29 0/2`, `0 de 2 completas`) and its groups: `Em andamento` 1 (`helper-conductor` with its dots), `Prontas para começar` 1 (`roadmap-named-nits`), `Esperando outra change` 1 (`coordination-cleanup`), `Travadas` 0 with the empty line, `› Arquivadas` 0. It has no "Now" box.
19. **[mock]** Link `› Como usar` to the help panel, with `comandos`, once, under the last board.
20. **[mock, edited]** Footer `Atualizado há 2 min · próxima em 3 min` (the 5-minute rule; was 6 s and 54 s).

### `mock/Main.dc.html`: the change coordinator's panel

1. **[mock]** Title bar: `devkit · tech lead` and the `↻ Atualizar` button.
2. **[mock]** Header caption `Esta conversa conduz`.
3. **[mock, edited]** Header id `compozy-driver-gaps`.
4. **[mock, edited]** Header summary line, in the files' language: `carries on the CompozyOS driver what compozy-driver left out` (the roadmap line's words; the pane takes it from the proposal).
5. **[mock, edited]** Repository and branch `devkit · branch compozy-driver-gaps-mac-proof`.
6. **[mock]** Driver and ship mode `motor Claude · entrega trunk com merge automático`.
7. **[mock]** "Now" box: caption `Agora` and the green pill `Claude age`.
8. **[mock, edited]** "Now" headline `Implementação, fase 5 de 5` and text `O tdd-implementer está nesta etapa. Depois: demonstração, code review e entrega.`
9. **[mock]** "Now" foot line `Nada espera você agora.`
10. **[mock, edited]** `Etapas` with `10 de 15`.
11. **[mock, edited]** One row per stage of the state's 15 stages: ✓ `Abrir a change`; ✓ `Requisitos` with `grill` (the answer count is gone: no source names it); – `Mock-up` with `não se aplica, sem tela`; ✓ `Decisões e ADRs` with `1 ADR proposta`; ✓ `Proposta`; ✓ `Specs`; ✓ `Design`; ✓ `Tarefas` with `5 fases, 23 tarefas`; ✓ `Prontidão` with `aprovada na 2ª tentativa`; ✓ `Sua aprovação` (the date is gone); ● `Implementação`, highlighted, `fase 5 de 5 · 21 de 23 tarefas ›`, a link to the stage detail; ○ `Demonstração`; ○ `Code review`; ○ `Entrega`; ○ `Retro e arquivo`. The mock's single plan row is four rows, and its unit and E2E test rows are gone: the state lists neither stage for this repository.
12. **[mock]** `Subagentes` with `1 rodando`.
13. **[mock, edited]** Agent entries, the agent the flow names for each stage with the stage's state and no time (assumption 27): ● `tdd-implementer · implementação` with `rodando ›` (a link to the stage detail); ✓ `plan-readiness-reviewer · prontidão` with `aprovou na 2ª`; ✓ `change-planner · plano` with `entregou`; ✓ `adr-author · decisões` with `entregou`; › `1 que já entregou` (`change-coordinator`). The mock's two durations are gone.
14. **[mock]** `Documentos`: `Requisitos`, `Decisões`, `Proposta`, `Design`, `Tarefas`; each name is a press that opens the file's text in the second pane (the mock draws them as links; the host draws no `file://` link, decided on 2026-11-29, design.md D-20).
15. **[mock, edited]** Link `› Roadmap` with `68 de 86 arquivadas`.
16. **[mock]** Link `› Como usar` with `comandos`.
17. **[mock, edited]** Footer `Atualizado há 2 min · próxima em 3 min`.

### `mock/Stage.dc.html`: the stage detail

1. **[mock, edited]** Back link `‹ compozy-driver-gaps` and `Esc fecha`.
2. **[mock, edited]** Stage place `Etapa 11 de 15`.
3. **[mock]** Stage title `Implementação`.
4. **[mock, edited]** `Fase 5 de 5 · 21 de 23 tarefas`.
5. **[mock, edited]** The approved progress bar, at 91% (21 of 23).
6. **[mock, edited]** `Fases` with `4 de 5 fechadas`.
7. **[mock, edited]** One row per phase of `tasks.md`, with the file's title in the files' language and its tasks done out of total: ✓ `1 · The view and the run record` 5 of 5, ✓ `2 · The train commands` 4 of 4, ✓ `3 · The kit and its docs` 7 of 7, ✓ `4 · The records and the config` 3 of 3, each with `portão verde`; ● `5 · Validation` 2 of 4, highlighted, with `em andamento`. The mock's attempt counts per phase are gone: no source the requirements name gives them.
8. **[mock]** `Quem está nesta etapa`.
9. **[mock, edited]** ● `tdd-implementer` with `rodando` (the duration is gone) and its skills line `test-driven-development, systematic-debugging`.
10. **[mock]** `Portão desta etapa` and `O comando de teste de cada fase precisa sair verde.`
11. **[mock, edited]** Code block with phase 5's gate command: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check`.
12. **[mock, edited]** `Última execução: fase 5, verde.` (the time of day is gone).
13. **[mock, edited]** `Tarefas abertas da fase 5`: ○ `5.1 Conductor: real run on CompozyOS.` and ○ `5.2 Conductor: the evidence.`
14. **[mock]** `Arquivo desta etapa` with `Tarefas`, a press that opens the file's text in the second pane in the detail's place (design.md D-20).
15. **[mock, edited]** Footer `Atualizado há 2 min · próxima em 3 min`.

### `mock/Help.dc.html`: the help panel

1. **[mock]** Title `devkit · como usar` and `Esc fecha`.
2. **[mock]** Intro `Você digita o comando na caixa de texto da conversa, com o pedido junto. O painel só mostra.`
3. **[mock]** Section `Começar um trabalho`.
4. **[mock, edited]** `/devkit change <tarefa ou link>` with `Uma tarefa só, pelo código ou pelo link do Jira.` (was an example key).
5. **[mock, edited]** `/devkit change <texto>` with `Uma tarefa só, descrita em texto.`
6. **[mock, edited]** `/devkit roadmap [<nome>]` with `Um roadmap inteiro, uma change por vez: sem nome, o default.`
7. **[mock, edited]** `/devkit roadmap [<nome>] <n>` with `Um roadmap inteiro, com até n changes ao mesmo tempo.`
8. **[mock, edited]** `/devkit project <fatia>` with `Planejar a fundo nas quatro fases. Termina no roadmap.`
9. **[mock]** Section `Acompanhar` with `/devkit status` and `Onde está cada coisa e o que espera você.`; the mock's `/devkit help` entry is removed (assumption 33).
10. **[required]** Section `Entregar e preparar` with `/devkit train` (`Despacha juntas, num trem de entrega, as changes revisadas.`) and `/devkit setup` (`Deixa o projeto pronto para o /devkit change, ou atualiza o que já está.`), the two verbs of assumption 33 the mock lacked.
11. **[mock]** Section `Quando ele espera você` and its text.
12. **[mock]** Section `Os símbolos`: the five glyphs ✓ ● ◐ ○ – with their meaning.
13. **[mock]** Section `Este projeto`: `Motor: Claude`, `Entrega: trunk com merge automático`, `Arquivos em inglês, conversa em português`, `Tarefas: sem Jira configurado`, `Testes E2E: não roda`.

### `mock/Band.dc.html`: the band above the prompt box

1. **[mock, edited]** Change line: ◐ `compozy-driver-gaps` and `· implementação, fase 5 de 5 · 21 de 23 tarefas · Claude age`, with the `Abrir painel` button.
2. **[mock, edited]** Roadmap line: ◐ `roadmap` and `· 4 em andamento · nada espera você · 68 de 86 arquivadas` (◐ green, since nothing waits today), with the `Abrir painel` button.

## What the mock reveals

For the requirements and the plan; none of these changes a decision already taken:

- `change-loop.mjs state` today gives `compozy-driver-gaps` and `helper-conductor` no stage and no
  `stages`: each worktree's branch (`compozy-driver-gaps-mac-proof`, `helper-conductor-mac-proof`) is
  not the change's id. Their lines would then have no dots and no count; the mock shows what their
  files hold.
- `coordination-panels` reads `running` (reason `ready`) with this file pending, though the next step is
  the owner's approval of the mock, so the roadmap panel shows Claude acting for it.
- The approved mock's 13 stage rows (one plan row, unit and E2E rows) match neither the state's 15
  `stages` here nor the 17 stages of `flow-check.mjs --json` (which keeps `unit-tests` and
  `e2e-tests`). The mock uses the state's 15 on both panels so their counts agree.
- `roadmap-loop.mjs status` prints `coordination-cleanup` as ready, while `classifyLines` puts it in
  waiting (its `after: coordination-panels` is not archived); the mock follows the classifier.
- Until `split-roadmaps` merges, `openspec/roadmaps/` does not exist on `main`, and once it merges the
  default roadmap keeps only done rounds. The two boards here show today's default file beside the
  `coordinator` file of branch `train/30`, so `helper-conductor` and `coordination-cleanup` appear on
  both.
- The help panel needs a section for `/devkit train` and `/devkit setup`, which the approved mock did
  not have.

## Owner's approval

- Date: 2026-11-29
- Owner's words: `O que que falta para implementar os painéis que a gente já tem os mocks, já tem tudo pronto, os design, fizemos tudo e até agora nada?`
