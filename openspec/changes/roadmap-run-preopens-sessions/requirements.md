<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> `Tá, eu quero que tu resolva o problema do roadmap então para funcionar dessa forma, porque senão não vamos ter como trabalhar. É para quando você rodar o roadmap já abrir todas as sessões de uma vez e deixar elas esperando a ordem de ser executado.`

## Answered by triage

The triage left all ten drafted questions to the owner: no written file settles any of them.

## Questions asked

The coordinator session answered on the owner's delegation; the two questions on ADR 0044 went to the owner.

1. [scope] Is "run the roadmap" the product's typed `/devkit roadmap` or only this coordinator's manual way of working? → The product's command (coordinator).
2. [project rules] Does the request replace the scheduled-task model of ADR 0044 or add a second mode? → Owner: `4 aceito`; the coordinator's reading (not the owner's words): option 1, the typed run replaces the scheduled-task model, with a new ADR that supersedes the parts of ADR 0044 it reverses.
3. [scope] Which items get a session? → Every pending, unticked, unarchived item of the chosen roadmap and round, also one whose `after:` is not archived; no limit of its own; an item the host refuses is listed as without a session (coordinator, recommended).
4. [end effect] What does a waiting session do before the order? → Prints one waiting line; opens no change and creates no worktree, branch, claim or file; asks nothing (coordinator, recommended).
5. [end effect] Who gives the order? → The session the run was typed in, by message, by itself, in the readiness the tick uses today: `after:`, places, load, train (coordinator, recommended).
6. [project rules] Is the typed `/devkit roadmap` the go-ahead for each opened session to run `change-loop.mjs open` on its order, in any project? → Owner: `4 aceito`; the coordinator's reading (not the owner's words): option 1, yes, written in the new ADR.
7. [project rules] Where are the owner gates answered? → As ADR 0044 has it: no question box in an opened session; a gate is an owner line in the run's session and its decision travels by file; a message carries only the order or a wake-up (coordinator, recommended).
8. [edges] A line added later, or a session dead or archived before its order? → The run shows the item as without a session; typing the command again opens sessions only for the items that have none (coordinator, recommended).
9. [edges] Other machines? → Only local sessions in this change; opening on other machines becomes a roadmap line in the retro (coordinator).
10. [scope] What is out of scope? → See Out of scope (coordinator confirmed).

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=feature flags=[architecture, contract] (confirmed by the coordinator). Script `devkit`, reason `capability`.
- The change edits the product's roadmap run: `plugins/openspec/hooks/roadmap-loop.mjs` (the typed `run` and what it installs), `plugins/openspec/hooks/run-file.mjs` (the run file `<git common dir>/devkit/roadmap-run[-<name>].json`), `plugins/openspec/skills/devkit/SKILL.md` (the roadmap sections), the tests that pin them and `scripts/test-map.json` where `node scripts/test-suite.mjs --own-files` refuses the map. The planner lists the exact functions and the tests that pin the replaced rules before readiness.
- The host tools the plan relies on are `mcp__ccd_session__start_session` (a session of the project, on the owner's typed turn only) and `SendMessage` (the order, to a session id); the planner gives their exact fields.
- A new ADR in `docs/adr/` records the replacement; its status is `proposed` until the owner's plan approval, as the project's rules say. The number is the next free one on `origin/main` when the change merges the base.
- The owner's words on the two ADR questions are `4 aceito`; what they chose is the coordinator's reading, and the ADR states it as such.
- `/devkit change` keeps `disable-model-invocation: true`; the opened sessions open their change with `node plugins/openspec/hooks/change-loop.mjs open` as the tick sessions do today, and the owner's user-level exception for this repository is not part of the product.
- The leftover code of the scheduled-task tick that the typed run no longer uses is deleted in a later roadmap line, not here.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `typed-turn-opens-all`: one typed `/devkit roadmap [<name>] [round <k>]` turn starts one session per pending, unticked, unarchived item of the chosen roadmap and round (an item whose `after:` is not archived included), records each session in the run file, and lists an item the host refused as without a session.
- AC-2: `waiting-does-nothing`: before its order a started session prints one waiting line and creates no worktree, branch, change folder, claim or file, and asks no question.
- AC-3: `order-by-message`: the run's session sends an item's session its order by message only when the item is ready by the readiness the tick uses today (`after:` archived, a place free, load below the limit, train rules); no item is ordered twice.
- AC-4: `order-opens-change`: on its order a session opens its change with `change-loop.mjs open` and no typed command; the `devkit` skill stays not invocable by the model.
- AC-5: `gates-by-file`: an ordered session calls no AskUserQuestion; each owner gate reaches the run's session as an owner line and its decision travels by file; a message carries only an order or a wake-up.
- AC-6: `retype-fills-gaps`: typing the command again starts sessions only for the items that have none, never a second one for an item with a live session.
- AC-7: `no-scheduled-task`: the typed run of a Claude Code project creates no scheduled task.
- AC-8: `adr-recorded`: a new ADR with status `proposed` supersedes the decisions of ADR 0044 this change reverses (named one by one), states that the typed command is the go-ahead of the opened sessions, and records the owner's `4 aceito` and the coordinator's reading apart.
- AC-9: `local-sessions-only`: the sessions are started on the machine the command was typed on; an item placed on another machine is listed as without a session and never started over SSH.
- AC-10: `live-run-proof`: a real run on the host with at least two pending items shows both sessions started and waiting, then one ordered session opening its change, recorded as text in `evidence.md`.

## Out of scope

- The CompozyOS driver, the lone `/devkit change`, and the train's behaviour.
- Opening sessions on other machines (a roadmap line is written in the retro).
- Deleting the tick code that the typed run no longer uses.
- Any edit of `CLAUDE.md`.

## Escalations

- REQUIRES HUMAN DECISION, answered: the request reverses decisions of ADR 0044 (accepted); the owner answered `4 aceito` and the ADR in this change records it.
