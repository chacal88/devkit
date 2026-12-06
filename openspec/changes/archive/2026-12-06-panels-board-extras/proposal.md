<!-- devkit-stage proposal result=passed attempt=1 commit=45e7d5b3d58b820e95886752cbac4e1b70333db5 -->
# Proposal

- Change: `panels-board-extras`
- Date: 2026-12-06
- Owner: the repository owner (grill answered by the coordinator's session on the owner's delegation, see [requirements.md](requirements.md))
- PRD / tech spec: n/a; inputs are [requirements.md](requirements.md), the study's board A (`openspec/changes/archive/2026-11-24-roadmap-panel-study/design.md`, "Views") and the roadmap line in `openspec/roadmaps/panels.md`
- Links: [tasks.md](tasks.md), [release.md](release.md), [the spec delta](specs/devkit-panel/spec.md)

## Why

`coordination-panels` drew the roadmap panel from the approved mock and left out what the study's
board A adds: the five counts on top, the machine on every card, an Open link from a card, the foot
line that says who owes the next action, and the age of the work. With several roadmaps running, the
owner reads the board to know who must act next; today the panel says it only through the Now box and
the band, and a card does not say on which machine its change runs.

## What Changes

- The roadmap panel draws, once, under the Now box and above the first board's rounds strip, one line
  of five counts over every roadmap: delivered (the archived lines), working (the changes in progress
  that do not wait for the owner), waiting for you (the Now box's count), in line (Ready to start) and
  waiting on another change. An id on two boards counts once.
- After the last board, before the help link, one line `quem deve: você (n) · agentes (m)`
  (`who owes: you (n) · agents (m)`): n is the Now box's count (`actingCount`), m the "working" count.
- Every card of this clone under In progress gets one more row: this machine's name and an
  `Abrir`/`Open` press that shows that change's panel in the pane, the press the card's id already
  makes (`changePress`; the pane has no way to switch sessions). A card on another machine keeps its
  `aberta em <machine>` line and gets no Open press.
- The pane reads this machine's name once when it opens (`hostname`, cut at its first dot with the
  rule `change-loop.mjs` names a claim's machine by), keeps it in the module's memory only and draws it
  only in the pane. `/devkit-panel status` and the `mcp__devkit-panel__status` tool print `esta
  máquina` (`this machine`) instead, so the name never reaches a transcript, an evidence file or a
  proof. A missing or unreadable name draws `esta máquina` on the pane too.
- The card's age stays the `since` label of `change-state-time`; no new state field is read.
- The README of the pack names the new lines and the new read.

Non-goals: opening a session from the pane; the age since the change opened; the panel's colours
(`panels-owner-look`); another machine's state (`change-state-other-machine`); the study's dropped
fields (the reference's "asleep" count, the row of figures, the ahead list).

## Acceptance criteria

- AC-1: The roadmap board header shows five counts (delivered, working, waiting for you, in line, waiting on another change), summed over every board, in both languages.
- AC-2: Every in-progress card shows its machine: the other machine's name, or for this clone the name given to the builder; a test uses a made-up name.
- AC-3: Every in-progress card of this clone carries an Open press that opens that change's panel; a card on another machine has none.
- AC-4: The board ends with the foot line `who owes: you (n) · agents (m)`, n matching `actingCount` and m the working count (the in-progress changes minus those owed to you), so with 4 in progress and 1 owed m is 3.
- AC-5: The card's age is the existing `since` label, unchanged; no new field is read.
- AC-6: The hostname is read once at pane open, appears in no file this change writes (the flow's own `x-devkit-machine` claim in `.openspec.yaml`, ADR 0020, is outside it), and a missing hostname draws "this machine".
- AC-7: No existing screen test changes meaning: lines, groups and the Now box keep their text.

Reading of the criteria, decided by the planner and open to the readiness review:

- AC-1 and AC-4: "working" and the foot line's m are one figure, the changes in progress that do not
  wait for the owner, so a line never read and a line on another machine count there (the board puts
  them under In progress, and the Now box already counts them for nobody). "Waiting for you" and n are
  `actingCount`, the Now box's figure, stuck lines included.
- AC-6, "no file of the repository": no file this change adds or edits, and nothing the pane writes
  (it writes nothing). The `x-devkit-machine` claim that `change-loop.mjs open` commits in every
  change's `.openspec.yaml` (ADR 0020, decision 1) is the flow's own record and is out of this
  change's reach.
- AC-7: existing lines, groups and the Now box keep their text. The tests that assert the line right
  after a card or the list of a group's lines see the new machine row there; tasks.md lists each one,
  and its edit adds that row and changes no other assertion.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `devkit-panel`: the roadmap panel's counts line and who-owes line, the machine row with its Open
  press on a card of this clone, and the read of this machine's name when the pane opens (ADDED
  requirements; no existing requirement's text changes).

## Impact

- devkit-panel: `hooks/model.ts` (one shared helper for the owed ids, the counts, the machine-name
  rule), `hooks/reads.ts` (the name read), `hooks/register.tsx` (the read at open, the name kept in
  memory, passed only to the pane's render), `hooks/roadmap-panel.ts` (`RoadmapCtx`, `boardRows`,
  `roadmapRows`, `inProgressRows`), `hooks/rows.tsx` (the machine row), `hooks/text.ts` (four labels in
  both tables), `screens.test.tsx`, `panel.test.tsx`, `model.test.tsx`, `README.md`. `hooks/i18n.ts`,
  `types/index.d.ts` and the fixtures do not change. No test file is added, so `scripts/test-map.json`
  is not edited (the panel's tests run under `plugin test`, outside the suite's folders, ADR 0026).
- One new process at pane open (`hostname`), with no `--lang`, as the branch read before it.
- The release note `release.md` (`devkit-panel: minor`).

## Dependencies

- `coordination-panels` (archived) and `change-state-time` (merged, its folder not yet archived): the
  roadmap panel, the card's `since` label and the Now box this change extends.
- Sibling lines on the same code, opened and with no panel code yet: `change-state-other-machine` (the
  other-machine branch of `inProgressRows`), `change-state-stage-results` and `panels-owner-look`. The
  order against them is the coordinator's, before plan approval (tasks.md, Workflow follow-up).

## Decisions cited

- ADR 0042 (`docs/adr/0042-coordination-panels.md`), decisions 1 and 2: who acts and the groups come
  from the board's state entries; the counts are sums over that one board read. Decision 4 ("No other
  source"): the pane runs no `conduct-check` or `deliver-check`, reads no transcript and stores nothing
  outside the session; the machine's name is a fact of the host, read once and kept in memory, not a
  source of a change's state.
- ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), decision 1: the other machine's
  name on a board row, and the claim's naming rule the pane reuses for this machine.
- ADR 0017, decision 1: the state stays derived in one place; nothing here reads or derives a state.
- ADR 0026, ADR 0036 and ADR 0037: the panel's tests run under `plugin test`; the phase gates run the
  own files' direct tier and the evidence gate the own-files tier.
- ADR 0034: the release note carries the pack bump; no task bumps a version.

## Open decisions inherited

None. The roadmap line's "Open link to its session" is the in-pane press (requirements, assumption 3).

## Exit criteria

- `openspec validate panels-board-extras --type change --strict` passes.
- Each phase gate of tasks.md is green; the evidence gate (the panel's `plugin test`,
  `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`) is green after the last base
  merge, each selective part its own `pass` row in `evidence.md`.
- No file this change adds or edits holds this machine's name (tasks.md, task 3.4).
