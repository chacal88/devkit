<!-- devkit-stage proposal result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Proposal

Change: `session-titles-show-stage` · Date: 2026-12-12 · Owner: the coordinator, for the owner · PRD / tech spec: n/a
([requirements.md](requirements.md), [design.md](design.md), [tasks.md](tasks.md), [decisions.md](decisions.md),
[release.md](release.md); the record `docs/adr/session-titles-show-stage.md`, cited `ADR [session-titles-show-stage]`).
Plan base: the branch at `24de934c` (`main` at `5728575d`, the merge of `specs-strict-validation`). Script: `devkit-lite`.

## Why

The owner cannot tell from the app's sidebar what each change session is doing: an item session of a
roadmap run keeps the title `devkit: <id>` it was started with, a `/devkit change` session is never
renamed, because no part of the `devkit` skill says to set a title (the loop prints `sessionTitle` and
nothing reads it), and a session sitting idle while its change is boarded, merged by a train or
archived shows nothing of it. The owner asked on 2026-12-12 for a title that says, at a glance, the
state, the machine, the stage and the change, and that the run keeps current by itself.

## What Changes

- A change session's title becomes `<mark> <machine> · <stage> · <change id>` (`requirements.md`
  answers 3 to 6 and 9): five marks (🏃 working, 💤 waiting, 🙋 needs a person, 🚂 boarded with
  ` #<pull request>`, 🏁 merged or archived), the machine the change's claim names, the stage word in
  the call's language, the Jira key after the stage for a change opened from a task, at most 59 code
  points with only the end of the change id cut. The change loop's action carries it in
  `sessionTitle`, which no longer equals `state.title`.
- `state.title`, the board, the state command, the status line and the panels keep their form.
- The `devkit` skill tells a `/devkit change` session and an item's session to set its own title with
  the app's `mcp__ccd_session_mgmt__set_session_title`, once per new title, silently when the tool is
  absent or refuses; the scripts only print.
- A roadmap run's item session starts with its waiting title; `helper-next` gives the item's own
  session its title when it changed; the run's session's `conduct` prints a `rename` action for each
  idle item session whose title moved (no order yet, held for GitHub or boarded, archived). The run
  file gains `titles`, the last title given to each item's session.
- Review round 1: an end a session declares (`change-loop.mjs reply`) prints the session's title with the
  end's mark on a last line `devkit-title: <title>`, recorded in the run file first for an item's change; the commands that end an item's drive (`request`,
  `owner-wait`, `roadmap-loop.mjs reply`) give the item's session its title with the mark of the state they
  record, recorded in the run file; a drive the stopping run ends gives the item's session its title with
  💤; an archived item's rename keeps its Jira key; the skill's title rule
  names only the `/devkit change` session and the item's session, and an item's session sets every title
  printed for it (`design.md` D-11, D-13 to D-16).
- `docs/openspec-flow.md` says the new form and the new field; ADR 0013, 0014, 0017, 0020 and 0054 get
  a Note and a `- Amended by` line, their decisions untouched.

Non-goals (`requirements.md`, Out of scope): no title for the coordinator, the run's own session, a
scheduled tick's session, the train or a CompozyOS run; no timer or wake-up; no new setting (a shorter
machine label would need one); `openspec/config.yaml`'s ADR line is not edited.

## Acceptance criteria

- AC-1 `title-form` — The action a loop gives a change's session carries a title `<mark> <machine> · <stage> · <change id>`, with the stage word of answer 4 in the call's language.
- AC-2 `marks-follow-state` — Each state of a change gives the mark of answer 5, and a boarded change's title carries `#<pull request number>`.
- AC-3 `task-key` — A change opened from a Jira task carries the key as answer 3 says, and the key does not appear twice.
- AC-4 `long-title` — A title is never longer than 59 code points, and only the end of the change id is cut.
- AC-5 `machine-label` — The machine in the title is the run's `machines` name for a change placed on another machine, and the local label otherwise.
- AC-6 `session-renames-itself` — The `devkit` skill tells an item session and a lone change session to set its title when it changes, once per new title, saying nothing when the tool is absent or refuses; no other session does it for itself.
- AC-7 `tick-renames-idle` — A tick of a roadmap run gives its session a rename for each known item session whose title changed since the last one it gave.
- AC-8 `state-title-unchanged` — `state.title`, the board, the state command and the panel keep their current form.

Proven on this branch: AC-1 to AC-5 and AC-8 by tests; AC-6 by the skill's prose test and three real
runs (a session renaming itself and the title of an end it declares, R4, both in the app; the tool absent, in
a `claude -p` session); AC-7 by tests and one real run of a
`rename` action on a `local_...` session id. Proven only by the next roadmap round's real use: an item
session renaming itself through `helper-next`, and the run's session renaming an item session that
sat idle while a train merged its change or its archive landed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-state`: the title a session is given (form, stage words, marks, machine, key, length) beside
  the state's own title, which keeps its form; the state command's wording names the state's title.
- `roadmap-conductor`: the item session's start title, `helper-next`'s title for the item's own
  session, the run file's `titles`, and `conduct`'s `rename` actions.
- `change-coordination`: a session sets its own title from the skill; the held-by-coordinator
  requirement names the state's title, not the session's.

## Impact

- `plugins/openspec/hooks/change-loop.mjs`: the title helpers, seven message keys in both languages,
  `nextAction`'s `sessionTitle`, `OUTLIVES`; in round 1 `markedTitle`, `declaredOf`, `titleLine`,
  `declaredTitle`, `declaredTitleLine`, `declaredStep`'s reply branch and the export of `readRequirements`.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `startInputOf`, `startedCmd`, `sessionDecide`,
  `helperNext`, `conductCmd`; in round 1 `endTitleForItem`, `replyCmd`, `ownerWaitCmd`, `requestCmd`.
- `plugins/openspec/hooks/run-file.mjs`: `emptyRun`, `readSessions`, two helpers for the titles; in round 1
  `itemSessionOf`, and the run file's writer moved here (`writeRun`, `RUN_LOCK`) with `updateRun` of
  `roadmap-loop.mjs` kept as its wrapper.
- `plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md`, five ADR Notes, the new record.
- Tests: ten existing test files edited (design.md, "Existing tests the design alters"; the ninth,
  `change-loop-declared-ends.test.mjs`, in round 1, and the tenth, `change-loop-next.test.mjs`, only the
  folder two tests run from); no test file added, so `scripts/test-map.json` is not
  edited.
- Packs: devkit-openspec, minor (`release.md`). No manifest field beyond the version the delivery writes.

Dependencies and inherited open decisions: none open. A sibling, `board-next-tick-wording`, edits
`change-loop.mjs`'s message table now; the keys this change adds are listed in design.md D-3 so the
order of the two can be set before approval.

Exit criteria: the gates of `tasks.md` (`node scripts/test-suite.mjs --own-files --direct` per phase,
`node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` at the evidence gate,
`claude plugin validate .`), and `openspec validate session-titles-show-stage --type change --strict`.
