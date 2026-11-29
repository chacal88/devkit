<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> coordination-panels: read-only panels for the roadmap coordinator, the change coordinator and help in the devkit-panel pack (plugins/panel/), built from the mocks the owner approved in orchestrator-replan (D-6, openspec/changes/archive/2026-11-19-orchestrator-replan/mock/) and the recommendation of roadmap-panel-study. The panels read each change's state from the change-state command (study item F-1) and the roadmap run files, one board per named roadmap run. The owner, on 2026-11-29: `O que que falta para implementar os painéis que a gente já tem os mocks, já tem tudo pronto, os design, fizemos tudo e até agora nada?`

## Classification

Classification: domain=process type=feature flags=[ui, contract] (confirmed by the coordinator's session on the owner's delegation of 2026-11-29)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The base of every screen is the approved mock under `openspec/changes/archive/2026-11-19-orchestrator-replan/mock/`: `Manager.dc.html` (the roadmap coordinator's panel), `Main.dc.html` (the change coordinator's panel), `Stage.dc.html` (the stage detail), `Help.dc.html` (the help panel) and `Band.dc.html` (the band above the prompt box). The five are delivered, element by element.
- Three elements of the owner's reference in the roadmap line `coordination-panels` (`openspec/roadmap.md`) enter the roadmap coordinator's panel, drawn in the approved mock's visual language and added to the change's `mock/` files: the header count line ("N of M delivered"; the mock's "11 of 17 changes archived. 6 left." line carries it), a train strip above the groups where each round with lines not yet complete is a wagon with its count of delivered changes out of its total, and a row of stage dots on each change's line under "In progress".
- Everything else that only the study's board A has (the five counts, the machine on every card, an Open link to a session, the "who owes" foot line, the age of the work) stays out and becomes follow-up lines of the roadmap.
- The new pane replaces the old one inside this change: the pack's `plugins/panel/hooks/register.tsx` draws only the new panels, and the old pane's prompt-filling buttons (`plugins/panel/hooks/commands.ts`) are no longer drawn. Deleting the old files nobody imports any more is `coordination-cleanup`'s.
- The pane is read-only (D-6 of `docs/coordination-design.md`): no press starts, sends, fills the prompt or changes anything. A press only refreshes, switches the panel shown in the pane, unfolds a list, opens the stage detail or the help panel, opens a document, or (the band's button) opens the pane. A refresh, a timer tick or a render opens nothing.
- Which panel a session sees: when the branch of the session's worktree is the id of an unarchived change (a folder `openspec/changes/<id>/` in that worktree), the pane opens on that change's panel; otherwise it opens on the roadmap coordinator's panel. The mock's links switch inside the pane: a change's line on the roadmap panel opens that change's panel, and "› Roadmap" on the change panel opens the roadmap panel.
- Named roadmaps (ADR 0039): the roadmap panel draws one board per roadmap, one under the other, `default` (`openspec/roadmap.md`) first, then `openspec/roadmaps/<name>.md` by name; each board has the mock's header with the roadmap's name. With only the default roadmap the screen is the mock's. A roadmap with no run file (`<git-common-dir>/devkit/roadmap-run.json`, `roadmap-run-<name>.json`) shows "no run under way" in the place of the mock's "up to 2 changes at a time, in this run" line, and its groups are still read from the roadmap file.
- `plugins/openspec/hooks/roadmap-loop.mjs` gains a JSON form of the board: per roadmap, its name, the archived and total counts, the run's places when a run file exists, the rounds (label, title, delivered count, total), and the groups in progress, ready to start, waiting for another change (with the id it waits for), stuck (with the reason) and archived (ids). One classifier feeds the text board and the JSON board. The flag's name is the planner's. The pane reads this JSON; it parses neither the text board nor a roadmap file.
- Each change's state, reason, stage, phase and list of stages come from `node plugins/openspec/hooks/change-loop.mjs state` (ADR 0017 decision 1). `change-loop.mjs state` is not changed by this change.
- The row of stage dots and the "6 of 13 stages" count on the roadmap panel come from the state's `stages` list and its `stage`: the stages before the current one are done, the current one is now, the rest have not started.
- On the change coordinator's panel, the result of each stage (done, not applicable, pending) comes from `node plugins/openspec/hooks/flow-check.mjs <id> --json`, for the one change the panel shows. The stage detail reads `openspec/changes/<id>/tasks.md` (phases, tasks done, open tasks, the gate command) and the stage file's `<!-- devkit-stage ... attempt=<n> -->` header of that one change. Both are a written exception to "the panels read the command", recorded in the spec delta.
- Who acts: the states `waiting-for-owner` and `blocked` read "you act"; every other state (running, a wait on GitHub, a held change) reads "Claude acts".
- The "Subagents" section of the change panel and "Who is in this stage" of the stage detail list the agent the flow (`plugins/openspec/flow.json`) names for each stage, with the stage's state (running, delivered, not applicable). No time is shown. The agents of finished stages beyond the three newest fold into "N that already delivered".
- No time that no command gives is drawn: the mock's "since 10h12", "4 min ago", "delivered in 7 min" and "last run: phase 1, green, at 10h31" texts are drawn without their time part. Only the footer's "updated ... ago, next in ..." carries times, which the pane itself measures.
- Refresh: the pane reads when it opens, on a press of Refresh, at the end of a turn of its session and every 5 minutes while it is open; one read at a time; a `gh` rate-limit line pauses the reads for 15 minutes and the pane says so. The footer shows the real numbers.
- A change open only on another machine appears under "In progress" with "open on <machine>" when the JSON board carries it; it has no stage line, no stage count and no dots.
- Outside a devkit project (`openspec/config.yaml` without `schema: devkit` or `devkit-lite`) the pane shows one line and runs nothing. In a devkit project with no `openspec/roadmap.md` the roadmap panel reads "This project has no roadmap" and the change panel still works.
- "› Archived N" unfolds on a press into a list of ids only: the 20 newest and a line "… and N more".
- The help panel lists only the commands that work today: `/devkit change <task key or link>`, `/devkit change <text>`, `/devkit roadmap [<name>] [<n>]`, `/devkit project <slice>`, `/devkit status`, `/devkit train`, `/devkit setup`. `/devkit help` is not listed (the verb replies "not built yet"); the help panel opens from "› How to use". "This project" reads `openspec/config.yaml` (the driver, the ship mode, the files' language, the Jira setting, the E2E command) and the person's panel language.
- The panel's language is the pack's own `language` option (`pt-BR` by default, `en`), passed as `--lang` to every command the pane runs.
- The band above the prompt box keeps the mock's one line (the change with its stage, phase and who acts, or the roadmap with its counts) and its "Open panel" button, which only opens the pane.
- The change does not depend on `helper-conductor`. The proposal says what its merge changes for the panels: a change of a run no longer has a session of its own (so no panel element links to a session), `startedSessions` and `tickets` leave the run file, and a `waits-for-owner` line reaches it, which the panels read through `change-loop.mjs state` with no change of screen.
- The spec delta adds a capability for the panels and removes the panel-button scenarios of `openspec/specs/change-coordination/spec.md`; `plugins/panel/README.md`, `plugins/panel/types/index.d.ts` and the panel section of `docs/openspec-flow.md` follow. The grammar parity check of `scripts/check.py` stays until `coordination-cleanup` removes `plugins/panel/hooks/grammar.ts`.
- The gate of panel code is `claude plugin test plugins/panel`, by the absolute path of the desktop app's binary, before the suite part (`CONTRIBUTING.md`).

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `roadmap-panel-from-the-mock`: in a session whose worktree branch is no change, the pane shows the roadmap coordinator's panel with every element of `mock/Manager.dc.html`: the title bar with Refresh, the header (roadmap name, "N of M changes archived. K left.", the run's places), the "Now" box with who acts, the groups In progress, Ready to start, Waiting for another change (each naming the change it waits for) and Stuck (with the reason, or the empty line), the folded Archived with its count, "› How to use" and the footer.
- AC-2 `train-strip-and-dots`: the roadmap panel draws, above the groups, one wagon per round of the roadmap that has lines and is not yet complete, with its delivered count out of its total (a round with no line is not drawn; a board whose every round with lines is complete says so in one line), and each line under In progress carries a row of stage dots, one per stage of the change's `stages`, with the stages before the current one marked done and the current one marked now.
- AC-3 `one-board-per-roadmap`: with `openspec/roadmap.md` and `openspec/roadmaps/alpha.md`, the roadmap panel draws two boards, `default` first, each with its own name, counts, strip and groups; the board of a roadmap with no run file reads "no run under way"; with only the default roadmap one board is drawn.
- AC-4 `board-json`: `roadmap-loop.mjs` prints the board as JSON, per roadmap: name, archived and total counts, the run's places or none, the rounds with their counts, and the five groups with, for a waiting change, the id it waits for and, for a stuck one, the reason; the text board and the JSON board put every change in the same group.
- AC-5 `change-panel-from-the-mock`: in a session whose worktree branch is an unarchived change, the pane shows that change's panel with every element of `mock/Main.dc.html`: the header (id, the proposal's one-line summary, repository and branch, driver and ship mode), the "Now" box with who acts, the stages with ✓, ●, ○ or – and "N of M", the Subagents section, the Documents links, "› Roadmap" with its count, "› How to use" and the footer.
- AC-6 `stage-detail-from-the-mock`: a press on the current stage opens the stage detail with the elements of `mock/Stage.dc.html`: the stage's place ("Stage 7 of 13"), its phases with tasks done out of total and the bar, who is in the stage, the gate command, the open tasks of the current phase and the stage's file link; Esc closes it.
- AC-7 `help-from-the-mock`: "› How to use" opens the help panel with the elements of `mock/Help.dc.html`; its command list holds only the verbs that work today, and "This project" shows the values of this project's `openspec/config.yaml`.
- AC-8 `band`: the band above the prompt box shows the mock's one line for the session's change or for the roadmap, and its button opens the pane and nothing else.
- AC-9 `read-only`: no press on any panel submits a prompt, fills the prompt box, starts a session or writes a file; a refresh, a timer tick or a render opens nothing; the old pane's buttons are not drawn.
- AC-10 `who-acts`: a change in state `waiting-for-owner` or `blocked` reads "you act" and the "Now" box of the roadmap panel counts it; a change in any other state reads "Claude acts".
- AC-11 `no-invented-time`: no panel shows a time of day or a duration other than the footer's "updated ... ago, next in ...".
- AC-12 `sources`: the pane runs `change-loop.mjs state`, the JSON board of `roadmap-loop.mjs` and, for the one change the change panel shows, `flow-check.mjs <id> --json`, each with `--lang` set to the pack's `language` option; it reads `tasks.md` for the change shown and, on every refresh, the state and `tasks.md` of the session's own change, for the band; it runs neither `conduct-check` nor `deliver-check`.
- AC-13 `refresh-rule`: the pane reads on open, on Refresh, at a turn's end and every 5 minutes while open, never two reads at once and never while closed; after a `gh` rate-limit line it pauses 15 minutes and says so. A refresh of the roadmap panel on this repository's six roadmaps, measured in the headless run from the `/devkit-panel` message to the landed read by the stream's timestamps, takes at most 15 s with the 1-minute load average below the core count at the start of the run.
- AC-14 `switch-inside-the-pane`: a press on a change's line of the roadmap panel shows that change's panel in the pane, and "› Roadmap" shows the roadmap panel again; neither opens a session.
- AC-15 `edges`: outside a devkit project the pane shows one line and runs no command; with no roadmap file the roadmap panel reads "This project has no roadmap"; a change open only on another machine reads "open on <machine>" with no dots; "› Archived N" unfolds into at most 20 ids and "… and N more".
- AC-16 `both-languages`: every label of the five screens exists in `pt-BR` and `en`, and the pane draws the language of the pack's `language` option.
- AC-17 `real-run`: a headless session of the desktop app's bundled binary, loading the pack from this worktree on this repository's real roadmaps, opens the pane with `/devkit-panel`, lets the real reads run, and the text form of each screen (the roadmap panel, a change panel, the stage detail and the help panel, in `pt-BR` and in `en`) is recorded in `evidence.md` with the board JSON and the states behind it.

## Answered by triage

1. [project rules] Is the panel's language the pack's own `language` setting, passed as `--lang` to every command? → yes; `pt-BR` by default, `en` (source: `docs/coordination-design.md:277`, `plugins/panel/hooks/i18n.ts:556`)
2. [project rules] Does the change need a spec delta, and which docs follow? → yes; `openspec/specs/change-coordination/spec.md:515-521` pins the old pane's buttons; `plugins/panel/README.md`, `plugins/panel/types/index.d.ts`, the manifest and the panel section of `docs/openspec-flow.md` follow; the grammar parity of `scripts/check.py` goes with `coordination-cleanup` (source: `openspec/changes/archive/2026-11-24-roadmap-panel-study/design.md:201`)
3. [project rules] What is the gate for panel code? → `claude plugin test <dir>` with the desktop app's binary by absolute path, first in the gate (source: `CONTRIBUTING.md:92`)

## Questions asked

1. [scope] Which screens are delivered? → the five of the mock, the band included (answered by the coordinator's session on the owner's delegation of 2026-11-29)
2. [scope] Does the new pane replace the old one inside this change? → yes; deleting the old files is `coordination-cleanup`'s (answered by the coordinator's session on the owner's delegation of 2026-11-29)
3. [scope] The approved mock's layout or the study's board A for the roadmap panel? → the approved mock, element by element, plus three elements of the owner's reference in the roadmap line: the header count line, the train strip of rounds and the row of stage dots; the rest of board A becomes follow-up lines (answered by the coordinator's session on the owner's delegation of 2026-11-29)
4. [scope] How are several roadmaps shown? → one board per roadmap, one under the other, `default` first; a roadmap with no run reads "no run under way" (answered by the coordinator's session on the owner's delegation of 2026-11-29)
5. [scope] Which panel does a session see? → the change's panel when the worktree branch is an unarchived change, else the roadmap panel; the mock's links switch inside the pane (answered by the coordinator's session on the owner's delegation of 2026-11-29)
6. [scope] May `roadmap-loop.mjs` gain a JSON form of the board? → yes, one classifier for text and JSON, with tests for each group (answered by the coordinator's session on the owner's delegation of 2026-11-29)
7. [scope] May `change-loop.mjs state` change? → no; the stage results come from `flow-check.mjs --json` for the one change of the change panel (answered by the coordinator's session on the owner's delegation of 2026-11-29)
8. [end effect] Who acts for each state? → `waiting-for-owner` and `blocked` are the owner's; every other state is Claude's (answered by the coordinator's session on the owner's delegation of 2026-11-29)
9. [end effect] What do "Subagents" and "Who is in this stage" show? → the agent the flow names for each stage with the stage's state, no times (answered by the coordinator's session on the owner's delegation of 2026-11-29)
10. [end effect] The mock's times? → left out until a command gives them, never invented; a follow-up line asks for a time in the state (answered by the coordinator's session on the owner's delegation of 2026-11-29)
11. [end effect] May the stage detail read `tasks.md` and the stage file? → yes, for the one change of the panel, as an exception written in the spec delta (answered by the coordinator's session on the owner's delegation of 2026-11-29)
12. [end effect] What does a press on a change's line open? → that change's panel in the pane; no link to a session (answered by the coordinator's session on the owner's delegation of 2026-11-29)
13. [end effect] What does the help panel list? → only the verbs that work today; "This project" from `openspec/config.yaml` (answered by the coordinator's session on the owner's delegation of 2026-11-29)
14. [edges] Which refresh rule? → the study's: on open, on Refresh, at a turn's end, every 5 minutes, a 15 minute pause on a `gh` rate limit (answered by the coordinator's session on the owner's delegation of 2026-11-29)
15. [edges] A change open only on another machine? → under In progress with "open on <machine>" when the JSON board carries it (answered by the coordinator's session on the owner's delegation of 2026-11-29)
16. [edges] No roadmap, no devkit project, the Archived list? → one line and nothing run outside a devkit project; "This project has no roadmap"; the 20 newest ids and "… and N more" (answered by the coordinator's session on the owner's delegation of 2026-11-29)

## Coordinator decisions

Recorded on 2026-11-29 from the coordinator's session, which answers for the owner under the delegation `Você tem que responder. Eu não vou responder.`:

- Every recommendation of questions 1, 2 and 4 to 16 stands as asked.
- Question 3: the base is the approved mock; the header count line, the train strip (each round a wagon with its count, above the groups) and the row of stage dots on each change's line enter this change, drawn in the mock's visual language and added to the change's `mock/` files; the machine column beyond question 15, the Open link and the extra counters stay out and become roadmap follow-up lines.
- Question 6: one classifier for the text board and the JSON board, with a test for each group.
- Question 10: no invented times; a follow-up line is added to the roadmap.
- Question 13: the list keeps to the verbs that work today.
- No pack manifest is edited in this change: the `devkit-panel` description in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` goes to `coordination-cleanup`, so the pull request rides the delivery train.
- AC-17 changed on 2026-11-29: a session cannot open its own pane in the desktop app (the pane opens only when a person types `/devkit-panel` or presses the band's button, and the app's window is read-only to a session), so the real run is the headless one the criterion now states; the look on the desktop surface is a Workflow follow-up line, "the owner opens the pane once and looks".
- AC-12 widened on 2026-11-29: besides the change shown, the pane reads on every refresh the state and `tasks.md` of the session's own change, and only those (`flow-check` and the proposal's summary stay for the change shown), so the band shows that change's phase and task counts as the approved mock does whatever panel is open.
- The strip of rounds narrowed on 2026-11-29: it keeps its title with the count of complete rounds out of the rounds that have lines ("Rodadas · N de M completas" / "Rounds · N of M complete") and draws a wagon only for each round with lines not yet complete; a round with no line is a note, not work, and is neither a wagon nor counted (on the real default roadmap 4 wagons, `54 de 58 completas`); a board whose every round with lines is complete shows one line saying so ("Todas as rodadas completas." / "Every round complete.") instead of an empty row; a board with no round, or whose rounds all have no line, draws neither title nor strip.
- A refresh on this repository's six roadmaps must take a time a person will wait for, about 15 s or less, whatever ceiling the plan states; a figure above that with no design change stops the work and goes back to the coordinator with the numbers.

## Escalations

- REQUIRES HUMAN DECISION — none open.

## Out of scope

- The study's board A elements not named above: the five counts, the machine on every card, an Open link to a change's session, the "who owes" foot line, the age of the work. Each becomes a follow-up line of the roadmap.
- Any change to `change-loop.mjs state` (stage results, a time, who acts, the session).
- The state and stage of a change open on another machine (the probe's object).
- Deleting the old pane's files and the grammar parity check (`coordination-cleanup`).
- Anything `helper-conductor` brings.
- The status line (`plugins/openspec/hooks/status-line.mjs`).
