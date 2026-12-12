<!-- devkit-stage requirements result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Requirements

## Request

> The sessions a roadmap run starts, and the session of a lone `/devkit change`, carry a title that tells the owner at a glance what the session is doing: `<mark> <machine> · <stage> · <change id>`, with the marks `▶` working, `❓` waiting for an answer, `🚂` boarded with the pull request number, `✔` done and `⏸` queued, the machine name the run's `machines` setting gives (the local machine otherwise), and the stage in the person's language. When the change was opened from a Jira task, the title also carries the task key. The title is updated whenever the change's stage or state changes, without the owner asking. Owner, 2026-12-12: `Ficou bem bom, gostei, tá? Eu acho que nós devíamos implementar isso no projeto também. Lembrando que, dependendo do projeto, pode ser que a gente use o Gira e teria tarefas, então teria que ter o número da tarefa ali.`

## Questions asked

Answers relayed by the coordinator on 2026-12-12.

1. [scope] Which sessions get the title? → The item sessions of a roadmap run and the session of a lone `/devkit change`; not the coordinator, conductor or train sessions, and none under the CompozyOS driver.
2. [scope] Does the title of the board, the state command and the panel change? → No: `state.title` keeps its form; only the title a session is given takes the new form.
3. [end effect] Where does the Jira task key go? → `<mark> <machine> · <stage> · <KEY> · <change id without the key prefix>`.
4. [end effect] Which stage words? → pt-BR / en: open and grill `pedido` / `request`; mock-up to approval `plano` / `plan`; implementation `implementação` / `build`; unit tests, e2e tests and evidence `testes` / `tests`; review `revisão` / `review`; delivery `entrega` / `delivery`; retro and archive `arquivando` / `archiving`.
5. [end effect] Which marks, and for which states? → The owner was shown five sets and typed `c`: `🏃` working, also while waiting on CI or GitHub; `💤` waiting for a place, the load or a dependency; `🙋` anything that needs a person (questions, approvals, blocked, red gate, budget, pause, a pull request left for the owner to merge); `🚂` boarded or on the train, with the pull request number; `🏁` merged or archived. These replace the marks in the request above; an earlier answer the same day ruled out marks that look like a control the owner could press: `os botoes play e pause ficaram estranhos, por que parece botao ai a pessoa se confunde e acha que estao trocados`.
6. [edges] What is cut when the title is too long? → At most 59 code points; the end of the change id is cut, what comes before it is kept whole.
7. [edges] A change's state moves while its session is idle: who renames it? → Both: the session renames itself on its own turns, and the run's tick renames the item sessions it knows whose state moved while they were idle (boarded, merged by a train, archived). The owner's words: `precisaria colocar isso que eu estou te pedindo numa espécie de loop para sempre estar verificando e atualizando`.
8. [edges] The rename tool is absent or refuses (the person renamed the session by hand)? → One call per new title; no retry of the same title and no message.
9. [end effect] The machine in the title? → The owner asked to see `qual máquina está acessando`. The label comes from the run's `machines` setting and, for the local machine, a label the plan names; no real hostname is written into the repository's files or tests.

## Assumptions

- The rename is `mcp__ccd_session_mgmt__set_session_title` (`session_id`: `self` or a `local_…` id; `title`), called by a main session only, never by a subagent; a script never calls it, it only prints the title.
- A new proposed ADR records the new title form, because it changes what ADR 0014 decision 3 and ADR 0017 decision 4 say; the change stays on `devkit-lite`, and the plan's approval is the owner's.

## Acceptance criteria

- AC-1 `title-form` — The action a loop gives a change's session carries a title `<mark> <machine> · <stage> · <change id>`, with the stage word of answer 4 in the call's language.
- AC-2 `marks-follow-state` — Each state of a change gives the mark of answer 5, and a boarded change's title carries `#<pull request number>`.
- AC-3 `task-key` — A change opened from a Jira task carries the key as answer 3 says, and the key does not appear twice.
- AC-4 `long-title` — A title is never longer than 59 code points, and only the end of the change id is cut.
- AC-5 `machine-label` — The machine in the title is the run's `machines` name for a change placed on another machine, and the local label otherwise.
- AC-6 `session-renames-itself` — The `devkit` skill tells an item session and a lone change session to set its title when it changes, once per new title, saying nothing when the tool is absent or refuses; no other session does it for itself.
- AC-7 `tick-renames-idle` — A tick of a roadmap run gives its session a rename for each known item session whose title changed since the last one it gave.
- AC-8 `state-title-unchanged` — `state.title`, the board, the state command and the panel keep their current form.

## Out of scope

- Titles of the coordinator, conductor and train sessions, and of CompozyOS runs.
- A new timer or wake-up to refresh titles.
