<!-- devkit-stage proposal result=passed attempt=27 commit=ebefdde142e1519d66709fdd01547423dfc317ac -->
# Proposal

Change: `coordination-panels` · Date: 2026-11-29 · Owner: Kaue (chacal88) · Inputs:
[requirements.md](requirements.md), [mockup.md](mockup.md) and [mock/](mock/),
[decisions.md](decisions.md), `ADR 0042` (`docs/adr/0042-coordination-panels.md`), the study
`openspec/changes/archive/2026-11-24-roadmap-panel-study/design.md`, D-6 and D-11 of
`docs/coordination-design.md`. PRD: n/a. Plan base: `100d2730`; revised at `e8caf4fa` (origin/main
`1ec70d1e`, split-roadmaps, merged), after readiness attempt 1, and with origin/main `e1a8a7b7` (train 31,
`round-29-link-and-criteria-fixes`, ADR 0040) merged after phase 5, and the head of `git-seam-tests`
(`a948641f`, pull request 204) stacked on it in `a415a994`, then its updated head (`1f40885e`, which numbers
that change's record `docs/adr/0041-git-seam-tests.md` by hand) merged in `fee40503`; pull request 204 has
since landed on main with train 33 (`1a1994d0`), merged into the branch in `7c42e09b`.

## Why

The owner approved five read-only screens on 2026-11-19 (D-6) and, on 2026-11-29, asked why they are
still not built (`O que que falta para implementar os painéis que a gente já tem os mocks, já tem tudo pronto, os design, fizemos tudo e até agora nada?`).
The pack `devkit-panel` still draws the old pane of ADR 0006: one conducted change found from the
transcript, read from `conduct-check` and `deliver-check`, with buttons that fill the prompt. The
roadmap run, the named roadmaps of ADR 0039 and the change state of ADR 0017 are on no screen.

## What Changes

- `plugins/openspec/hooks/roadmap-loop.mjs` gains `status --board`: the board of every roadmap as
  JSON (`version` 1), placed by the one function that also places the rows of the text board, so
  `/devkit status` and the panels put every change in the same group; each in-progress row carries its
  change's state entry, built by the function the state command prints with (design.md D-22). `status`, `status --json` (the
  machine probe) and the text board's words do not change.
- `plugins/panel/` draws the five approved screens, element by element (design.md, "The mock, element
  by element"): the roadmap coordinator's panel (one board per roadmap, with the count line, the train
  strip of rounds and the stage dots the coordinator's decision added), the change coordinator's panel,
  the stage detail, the help panel and the band above the prompt box, in pt-BR and en.
- The pane reads the JSON board, whose in-progress rows carry each change's state entry (the same object
  `change-loop.mjs state` prints for that change, built by the same function from the run file that records
  it, design.md D-22), and `change-loop.mjs state
  --change <id>` only for the session's change and the change shown (never the whole listing); for the one change the
  change panel shows, `flow-check.mjs <id> --json`, its `tasks.md` and its proposal's summary line; on
  every refresh, the state and `tasks.md` of the session's own change, for the band's phase and task
  counts; and the project's `openspec/config.yaml` (ADR 0042, decision 3).
- `roadmap-loop.mjs status` no longer exits 3 when a change a named roadmap lists is open in a worktree
  whose branch is not its id: the base's loop over those changes (merged from `e1a8a7b7`) also survives a
  `FlowUsageError`, and that change shows outside the roadmap (design.md D-21, AC-18).
- Several roadmaps: each board keeps its own counts, strip and groups; the Now box (drawn once, above
  the first board), the change panel's "› Roadmap" and the band's roadmap line count every roadmap. On
  this repository the default roadmap now holds 1 unticked line of 74 (69 archived) and the open work
  is in five named roadmaps, so no figure for the whole project reads the default board alone. The pane
  runs neither
  `conduct-check` nor `deliver-check`, reads no transcript, lists no session and opens none.
- **BREAKING** for the pane's users: the old pane's buttons (`Conduzir`, `Continuar aqui`, `Aprovar
  plano`, `Responder retro`), its detail pane of documents and delivery items, its child-session rows
  and its conducted-change search are no longer drawn. `register.tsx` stops importing `commands.ts`,
  `conducted.ts`, `detail.ts`, `steps.ts`, `report.ts`, `sessions.ts` and the old `pane.tsx`; the files
  stay on disk for `coordination-cleanup` to delete.
- The panel-button scenarios of the `change-coordination` spec go; the pack's README, types and the guide's panel
  section follow; the manifest description is left to `coordination-cleanup`.

**Non-goals.** No change to `change-loop.mjs state` (no stage results, time, session or who acts in it);
the study's board A extras (the five counts, the machine on every card, an Open link to a session, the
"who owes" foot line, the age of the work); the state of a change open on another machine; deleting the
old files or `check_panel_parity` (`coordination-cleanup`); anything `helper-conductor` brings; the
status line.

## Acceptance criteria

Copied from [requirements.md](requirements.md), with their ids.

- AC-1 `roadmap-panel-from-the-mock`: in a session whose worktree branch is no change, the pane shows the roadmap coordinator's panel with every element of `mock/Manager.dc.html`: the title bar with Refresh, the header (roadmap name, "N of M changes archived. K left.", the run's places), the "Now" box with who acts, the groups In progress, Ready to start, Waiting for another change (each naming the change it waits for) and Stuck (with the reason, or the empty line), the folded Archived with its count, "› How to use" and the footer.
- AC-2 `train-strip-and-dots`: the roadmap panel draws, above the groups, one wagon per round of the roadmap that has lines and is not yet complete, with its delivered count out of its total (a round with no line is not drawn; a board whose every round with lines is complete says so in one line), and each line under In progress carries a row of stage dots, one per stage of the change's `stages`, with the stages before the current one marked done and the current one marked now.
- AC-3 `one-board-per-roadmap`: with `openspec/roadmap.md` and `openspec/roadmaps/alpha.md`, the roadmap panel draws two boards, `default` first, each with its own name, counts, strip and groups; the board of a roadmap with no run file reads "no run under way"; with only the default roadmap one board is drawn.
- AC-4 `board-json`: `roadmap-loop.mjs` prints the board as JSON, per roadmap: name, archived and total counts, the run's places or none, the rounds with their counts, and the five groups with, for a waiting change, the id it waits for and, for a stuck one, the reason; the text board and the JSON board put every change in the same group.
- AC-5 `change-panel-from-the-mock`: in a session whose worktree branch is an unarchived change, the pane shows that change's panel with every element of `mock/Main.dc.html`: the header (id, the proposal's one-line summary, repository and branch, driver and ship mode), the "Now" box with who acts, the stages with ✓, ●, ○ or – and "N of M", the Subagents section, the Documents (each name a press that opens the document's text in the second pane), "› Roadmap" with its count, "› How to use" and the footer.
- AC-6 `stage-detail-from-the-mock`: a press on the current stage opens the stage detail with the elements of `mock/Stage.dc.html`: the stage's place ("Stage 7 of 13"), its phases with tasks done out of total and the bar, who is in the stage, the gate command, the open tasks of the current phase and the stage's file (a press that opens its text in the second pane); Esc closes it.
- AC-7 `help-from-the-mock`: "› How to use" opens the help panel with the elements of `mock/Help.dc.html`; its command list holds only the verbs that work today, and "This project" shows the values of this project's `openspec/config.yaml`.
- AC-8 `band`: the band above the prompt box shows the mock's one line for the session's change or for the roadmap, and its button opens the pane and nothing else.
- AC-9 `read-only`: no press on any panel submits a prompt, fills the prompt box, starts a session or writes a file; a refresh, a timer tick or a render opens nothing; the old pane's buttons are not drawn.
- AC-10 `who-acts`: a change in state `waiting-for-owner` or `blocked` reads "you act" and the "Now" box of the roadmap panel counts it; a change in any other state reads "Claude acts".
- AC-11 `no-invented-time`: no panel shows a time of day or a duration other than the footer's "updated ... ago, next in ...".
- AC-12 `sources`: the pane runs the JSON board of `roadmap-loop.mjs`, whose in-progress rows carry each change's state entry (the roadmap panel's one read), `change-loop.mjs state --change <id>` for the session's change and the change shown, and, for the one change the change panel shows, `flow-check.mjs <id> --json`, each with `--lang` set to the pack's `language` option; it reads `tasks.md` for the change shown and, on every refresh, the state and `tasks.md` of the session's own change, for the band; it runs neither `conduct-check` nor `deliver-check`.
- AC-13 `refresh-rule`: the pane reads on open, on Refresh, at a turn's end and every 5 minutes while open, never two reads at once and never while closed; after a `gh` rate-limit line it pauses 15 minutes and says so.
- AC-14 `switch-inside-the-pane`: a press on a change's line of the roadmap panel shows that change's panel in the pane, and "› Roadmap" shows the roadmap panel again; neither opens a session.
- AC-15 `edges`: outside a devkit project the pane shows one line and runs no command; with no roadmap file the roadmap panel reads "This project has no roadmap"; a change open only on another machine reads "open on <machine>" with no dots; "› Archived N" unfolds into at most 20 ids and "… and N more".
- AC-16 `both-languages`: every label of the five screens exists in `pt-BR` and `en`, and the pane draws the language of the pack's `language` option.
- AC-17 `real-run`: a headless session of the desktop app's bundled binary, loading the pack from this worktree on this repository's real roadmaps, opens the pane with `/devkit-panel`, lets the real reads run, and the text form of each screen (the roadmap panel, a change panel, the stage detail and the help panel, in `pt-BR` and in `en`) is recorded in `evidence.md` with the board JSON and the states behind it.
- AC-18 `status-survives-an-unreadable-change`: with a worktree holding a change on a branch that is not its id, and that change listed by a named roadmap, `/devkit status` (the text board) prints every roadmap's board with that change in the "Outside the roadmap" block, exit 0; `status --board` exits 0 and prints its boards before and after the fix, unchanged by it: with that worktree the JSON board of the roadmap that lists the change shows it under stuck with the reason "its folder is on a branch with another name", and every other board is as without the worktree.

## Capabilities

### New Capabilities

- `devkit-panel`: the read-only panels of the devkit flow in the desktop app (the roadmap coordinator's
  panel, the change coordinator's panel, the stage detail, the help panel and the band), what each
  draws, which session sees which, what they read and when.

### Modified Capabilities

- `roadmap-coordination`: `/devkit status` gains a JSON form of every roadmap's board, placed alike with
  the text board.
- `change-stages`: `flow-check.mjs --json` adds, per stage, `titleText` and `reasonText` in the `--lang`
  language (and `reasonText` on `next`), so the panels draw stage names and reasons in the person's
  language; `title` and `reason` stay English (design.md D-19).
- `change-coordination`: the requirement "The conduct command is no longer shipped" loses its two
  panel scenarios (the panel's buttons, the panel finding the conducted change); OpenSpec cannot drop a
  scenario under MODIFIED, so it is REMOVED and ADDED again as "The conduct command is not shipped".

## Limits the mock stage found, and the behaviour chosen

- A session cannot open its own pane in the desktop app, so the real run of AC-17 is headless: the
  bundled binary with `--plugin-dir`, reaching each screen's text form through `/devkit-panel status
  [roadmap|change|stage|help]` (a new optional word, design.md D-12). The desktop look is the owner's
  one look (Workflow follow-up).
- A change whose worktree branch is not its id has no `stage` and no `stages` in the state (the state's
  checkout rule, `change-state` spec, "The checkout a change is read in"): its roadmap line has no dots and
  no stage count, and its change panel says its stages cannot be read instead of drawing stage rows.
- The state's `stages` (15 for the devkit script here, the stages that apply) and `flow-check.mjs --json`
  (17, every stage of the script) differ: both panels and the band draw the state's list and count
  "N of M" from it by one helper; the change panel takes each listed stage's result from `flow-check`
  by id and draws no row for a stage the state does not list.
- `roadmap-loop.mjs status` prints `coordination-cleanup` as `ready: starts in a session of its own at
  your next message` while `classifyLines` puts it in waiting: in a run with a session per change a
  waiting line also opens at the next message (ADR 0021), and the text board files ready and waiting
  lines in one block, "In the queue". The JSON board puts it under waiting with the id it waits for; the
  one placing function and a test pin that both boards agree on the group. The text's words stay, as
  the `roadmap-coordination` requirement "The board places each open change by its state" keeps them.
- Three mock texts have no source the requirements name: `1 ADR proposta` (decisions row), `Última
  execução: fase 5, verde.` (stage detail) and `Tarefas: sem Jira configurado` (help; the project keeps
  no Jira setting, `docs/openspec-flow.md`, "A Jira task"). Design.md, "Texts with no source", says what
  is drawn instead.

## When `helper-conductor` merges

This change does not depend on it. Its merge changes, for the panels: a change of a run no longer has
a session of its own, so no element links to a session (none does here); `startedSessions` and
`tickets` leave the run file, which the pane never reads (the JSON board and the state read it); a
`waits-for-owner` line reaches the run file, and the pane shows it through `change-loop.mjs state`
(`waiting-for-owner`, "you act") with no change of screen. Whichever merges second re-runs the board
and parity tests of `plugins/openspec/hooks/roadmap-board.test.mjs` on the merged base.

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/roadmap-loop.mjs`): a new `status --board` output, one
  placing function under the text board, and the repository-wide reads of the board made once for every
  roadmap (design.md D-18); `plugins/openspec/hooks/flow-check.mjs`: the `--json` output's `titleText` and
  `reasonText` (design.md D-19); `scripts/test-map.json` names the new test.
- `devkit-panel` (`plugins/panel/`): a new pane in new modules, `register.tsx` rewritten, the old files
  undrawn; `panel.test.tsx` rewritten; new fixtures from real output; README and types; no manifest
  is edited.
- Repository docs: `docs/openspec-flow.md` (the panel section and `status --board`), `README.md`,
  `docs/conventions.md`, `openspec/config.yaml` (the ADR list) and
  ADR 0017's header.
- Dependencies: `roadmap-coordinator`, `change-state`, `roadmap-panel-study` (archived) and
  `multi-roadmaps` (ADR 0039, archived on the base); `split-roadmaps` (archived on the base: this
  repository's open lines now live in `openspec/roadmaps/*.md`).

**Exit criteria.** Every phase gate of [tasks.md](tasks.md) exits 0; the last product phase runs
`node scripts/test-suite.mjs --own-files`; `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
`claude plugin validate .` and `openspec validate coordination-panels --type change --strict` pass;
the desktop app's `plugin test plugins/panel` passes; the headless real run of AC-17 is in `evidence.md`
before the first review round; and the refresh bound under AC-13 (design.md D-12): a refresh on this
repository's six roadmaps, the roadmap panel's (one read, run B) and the change panel's (run A), measured in
the headless runs of tasks 1.7, 6.1 and 6.2 from
the `/devkit-panel` message to the landed read by the stream's timestamps, takes at most 15 s with the
1-minute load average below the core count at the start of the run (recorded in `proof/live-skeleton.md`
and `proof/live-run.md`); a miss is run once more on a calmer machine, and a second miss stops the work
and goes to the coordinator with the numbers.

**The record's number, an exception.** This change has a release note, and the project's rule is that
such a change numbers no ADR (`openspec/config.yaml`, "Conventions" and the tasks rules; `CONTRIBUTING.md`,
the release-note rule). Its record is numbered by hand, `ADR 0042` (`docs/adr/0042-coordination-panels.md`,
`decisions.md`'s `Numbering:` line), on the coordinator's order of 2026-11-29. The delivery train's own pull request failed its `devkit-reviews` check when the join numbered a record the change's folder cites (train 32, pull request 206): `66dda83 (chore(train): join a1bb10e and renumber its release above the train) changes openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt: the train's own commits change only release files, the CI pin, the roadmap files and openspec/trains/32.md`. So a join that numbers an ADR rewrites its citations inside the change's folder, and the train's CI refuses that commit. The same exception as ADR 0041's, on main; it ends with the roadmap line `train-ci-citation-allowlist` (`openspec/roadmaps/train.md:13`), which lets the train's CI accept those rewrites. 0041 is `git-seam-tests`'. A numbered record is
nothing to number for the delivery: `deliver-check.mjs#changeAdrs` (`:2340-2346`) keeps only `- ADR:` paths
with no `NNNN-` prefix, and `decisions.md` names `docs/adr/0042-coordination-panels.md`.

**Decisions cited.** ADR 0042 (amends ADR 0017 decision 1); ADR 0010 decisions 3 and
7; ADR 0017 decision 1; ADR 0020; ADR 0021; ADR 0034 decision 3 (the release note); ADR 0037 decision 5
(the direct tier); ADR 0039 decision 1; D-6, D-9 and D-11 of `docs/coordination-design.md`.
**Open decisions inherited.** None: the open points of `docs/coordination-design.md` do not touch the
panels, and ADR 0042 decision 3 names every read beyond the state and the board (the
shown change's `flow-check`, `tasks.md` and proposal summary line, the session's change's state and
`tasks.md` on every refresh for the band, and `openspec/config.yaml` for the help panel and the change
panel's driver and ship mode).
