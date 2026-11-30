<!-- devkit-stage design result=passed attempt=27 commit=ebefdde142e1519d66709fdd01547423dfc317ac -->
# Design

Change: `coordination-panels` · Date: 2026-11-29 · Owner: Kaue (chacal88) · PRD / tech spec: n/a.
Motivation: [proposal.md](proposal.md), "Why". Behaviour: the three deltas under [specs/](specs/). Record:
`ADR 0042` ([docs/adr/0042-coordination-panels.md](../../../../docs/adr/0042-coordination-panels.md)).
Screens: [mockup.md](mockup.md) and [mock/](mock/). Plan base `100d2730`; every line number below was
read there and holds at `e8caf4fa`, the branch with `origin/main` `1ec70d1e` (split-roadmaps) merged in
`84451766`. That merge touched no code, but it moved the work: `openspec/roadmap.md` now holds 1 unticked
line of 74 (`jira-entry-live`; 69 lines archived, 4 ticked but not archived), and the other 12 open lines are in five named roadmaps
(`openspec/roadmaps/compozy.md` 1, `coordinator.md` 3, `panels.md` 2, this change's line among them,
`suite.md` 4, `train.md` 2). So no total of the pane may read the default board alone: D-13's
several-boards rule decides every count that spans roadmaps. Task 1.1 keeps its ancestor check.
After phase 5, origin/main `e1a8a7b7` (train 31, `round-29-link-and-criteria-fixes`, ADR 0040) is merged:
the roadmaps hold 74 + 1 + 3 + 2 + 6 + 3 = 89 lines, 69 archived (`suite.md` 6, `train.md` 3;
`status-roadmap-of-open-change`, `train-renumber-links` and `archive-rewrite-links` now ticked), and the
base changed the text board (D-21). On the coordinator's order the branch then merged the head of `git-seam-tests` (`a948641f`, pull request 204) in `a415a994`, so the evidence and review run once on the base this change will land on, and its updated head `1f40885e` (that change's record numbered by hand, `docs/adr/0041-git-seam-tests.md`, ADR 0041) in `fee40503`; pull request 204 has since landed on main with train 33 (`1a1994d0`), merged into the branch in `7c42e09b`, so nothing of the stack is left to land. The stack puts every script's git calls behind one seam
(`plugins/openspec/hooks/guard.mjs`, ADR 0041, `CONTRIBUTING.md`) and runs most test files on a
fake git by default, the real one with `DEVKIT_SUITE_GIT=real`; `roadmap-board.test.mjs` turns the fake on
with `fakeGitFile()` (`scripts/git-fake.mjs`), its tests fitting none of the real-git rules, and passes in
both modes. This branch adds no direct git call: its one conflict with the stack was the import block of
`roadmap-loop.mjs` (`execGit` from the seam beside `FlowUsageError`). The panel pack's `git rev-parse` runs
through the host's `$.process.run` and is outside the seam's scan. The times in `proof/board-timing.txt` and
`proof/gate-1*.txt` to `proof/gate-5*.txt` were measured before the stack, on real git. `plugins/panel/hooks/fixtures/board.ts` stays the capture of
2026-11-29 before that merge (six boards, 86 lines) and still parses; the real runs of phase 6 show
today's numbers.

## Context

- **The text board.** `/devkit status` is `statusCmd` (`plugins/openspec/hooks/roadmap-loop.mjs:1687`; `:1839`
  on the stacked head, `statusBoard` `:1821`, `boardPlaces` `:643`, `boardRows` `:728`, `stateRow` `:784`,
  `collectRoadmap` `:917`):
  `collectRoadmap` (`:809`) with `wheres: 'board', readFlying: true`, then `boardOf` (`:597`), which prints
  one count row per roadmap when a named one exists (`roadmapRows`, `:1675`) and then `boardRows` (`:613`;
  `:724` in the merged working tree, beside `boardPlaces` at `:643`)
  of the **default** roadmap only. `boardRows` walks `f.lines` (`classifyLines`, `:188`) with the entries
  of `entriesOf` (`:224`) and files each line into one of five blocks: `owner`, `running`, `blocked`,
  `queue`, `outside` (`:643-655`); `stateRow` (`:702`; `:780` merged) turns an open change's state into its block and
  words (a held change goes to `queue`, `:707`). `status --json` (`statusJson`, `:1638`) is the machine
  probe's output (remote-worker D-6): no roadmap, no groups. No JSON form of the board exists.
- **The waiting line.** In a run with a session per change a waiting line is pending too (`:398`,
  ADR 0021) and, once announced `waits-turn`, its text row reads `queue.turn` (`:650`), "ready: starts in
  a session of its own at your next message": that is why `coordination-cleanup` reads ready on the
  board while `classifyLines` files it `waiting`.
- **The state.** `change-loop.mjs state [--change <id>] [--offline] --lang <l>` (`runState`, `:3499`;
  `stateEntries`, `:2120`) prints `{ version: 1, changes: [{ change, state, reason: { code, text },
  stage, stageTitle, phase, stageIcon, stateIcon, title, script, root, branch, stages? }] }`. Measured at
  the plan base: `state --change coordination-panels` 3.2 s; the listing `state --offline` 15.9 s
  (40 entries; 15.8 s and about 150 CPU-seconds at load 9 on the merged tree, about 20 worktrees);
  `status` 12.95 s on the merged tree (the default board only); `flow-check.mjs coordination-panels --json`
  1.5 s. `status --board` on the six roadmaps took 80.82 s in its first form and 6.36 s (load 2.6) and
  6.6 s (load 9) after D-18 (`proof/board-timing.txt`). A change whose
  worktree branch is not its id (`compozy-driver-gaps` on `compozy-driver-gaps-mac-proof`) has
  `stage: null` and no `stages`.
- **The stage results.** `flow-check.mjs <id> --json --lang <l>` prints `{ version: 1, change, schema,
  script, head, stages: [{ n, id, title, file, state, result, attempt, commit, role, skills, reasonCode,
  params, reason }], next, end, previous, flow }`; `state` is one of `passed`, `failed`,
  `not-applicable`, `stale`, `pending`, `blocked`. It lists all 17 stages of the devkit script; the state
  lists the 15 that apply here (no `unit-tests`, no `e2e-tests`).
- **The pane today.** `plugins/panel/hooks/register.tsx` (646 lines) finds the conducted change from the
  transcript and the child sessions (`conducted.ts`, `sessions.ts`), runs `conduct-check` and
  `deliver-check` (`report.ts`), draws `pane.tsx`'s six screens with `steps.ts`, `detail.ts` and
  `commands.ts`, and fills the prompt (`$.prompt.fill`). Its reusable parts: `project.ts`
  (`isDevkitProject`, `projectAbove`, `locateChecker`), `i18n.ts` (`langOf`), `grammar.ts`
  (`SECTION_RE`, `TASK_RE`, `isChangeId`), the refresh machinery (one run in flight, the 15-minute
  back-off) and the pane/band hooks.
- **The host.** The pack is a Claude Code desktop mod (`hooks/hooks.json` registers `./register.tsx`).
  It registers `$.command.register('devkit-panel')`, `$.tool.register('status')` (tool id
  `mcp__devkit-panel__status`) and `$.clock.every`, and hooks `session.start`, `turn.complete`,
  `command.run`, `tool.call`, `ui.render` (`Pane` by requestId `devkit-panel` and `devkit-panel-detail`,
  `AbovePrompt` for the band) and `ui.close`. The elements are Box, Text, Button, Link, Code, Markdown. On
  the desktop surface the host draws a `file://` Link as plain text (it delivers only https links; the
  kit's `LinkProps` says the same for remote surfaces), so the pane draws no `file://` link: a document
  opens in the second pane (D-20); a second pane opens with `$.ui.open({ id, title,
  focus: true, closeOnEscape: true })`. On the desktop a Box takes `backgroundColor`, a one-row Box is a
  full line tall, nothing clips: dividers are spacing and bars are Boxes with a percentage width
  (`CONTRIBUTING.md`, "Testing a mod pack"; the old pane's bar, `pane.tsx:1211-1213`).
- **Tests.** The panel's tests (`hooks/*.test.tsx`) run only under the desktop app's bundled binary,
  `plugin test plugins/panel`; they are not in `node scripts/test-suite.mjs` (its `TEST_FILE` is
  `\.test\.mjs$`, `scripts/test-suite.mjs:37`). `scripts/test-map.json` maps `plugins/panel/` to
  `change-loop-compozy`, `deliver-check-archive-summary`, `deliver-check-cli` and `test-suite`
  (`:1442-1447`), and `plugins/openspec/hooks/roadmap-loop.mjs` to 5 direct tests (`:1614-1620`).

## Goals / Non-Goals

**Goals:** the five approved screens, element by element, from the sources of ADR 0042;
one placing of the roadmap's lines for the text and the JSON board; a pane that cannot submit, fill, open
a session or write; tests for every guard; a real run on this repository's roadmaps.

**Non-Goals (design level):** no new field in `change-loop.mjs state`; no cache of reads between
sessions (`$.state` only); no rewording of the text board; no removal of old files, of
`check_panel_parity` or of `report.test.tsx`; no change to the status line. An unfinished change on no
roadmap (`git-seam-tests`, `release-merge-live-check`, `roadmap-live-checks` on the merged tree) is on no
board: D-2 gives it no group, the text board keeps listing it under "Outside the roadmap", and its own
session still sees its change panel (D-6).

## Decisions

### D-1 `status --board`: the JSON board

`statusCmd` takes a new flag `--board` (with `--lang`; `--load-limit` and `--machines` as `status` takes
them). `--board` with `--json` is the usage error (exit 3). For every valid roadmap of
`listRoadmaps(start).roadmaps` (`guard.mjs:1697`; `:1714` on the stacked head), `default` first then by name, it runs
`collectRoadmap(cwd, { ...statusCmd's options, roadmap: name, withDates: true })` and maps the facts with
`boardJsonOf(facts, { name, file, rounds, runExists })`, where `rounds` is that roadmap's parsed rounds as
the same `listRoadmaps(start).roadmaps` entry gives them (`{ title, items }[]`, `parseRoadmap`): the
facts' `lines` carry only each line's round title, so a heading with no line exists only there.
`collectRoadmap`'s return is not widened for it. It prints:

```json
{ "version": 1,
  "roadmaps": [
    { "name": "default", "file": "openspec/roadmap.md", "archived": 69, "total": 74, "places": 4,
      "rounds": [{ "label": "29", "title": "Round 29: ...", "delivered": 2, "total": 11 },
                 { "label": "Notes", "title": "Notes", "delivered": 0, "total": 0 }],
      "groups": {
        "inProgress": [
          { "id": "a", "machine": null, "phases": 5,
            "state": { "change": "a", "state": "running", "reason": null, "stage": "implementation",
                       "stageTitle": "Implementação", "phase": 2, "stageIcon": "🛠", "stateIcon": null,
                       "title": "🛠 a", "script": "devkit", "root": "/w/.claude/worktrees/a", "branch": "a",
                       "stages": ["open", "requirements", "implementation"] } },
          { "id": "u", "machine": null, "phases": null, "state": null },
          { "id": "s", "machine": "avell", "phases": null, "state": null } ],
        "ready": [{ "id": "r" }],
        "waiting": [{ "id": "w", "waitsFor": "a" }],
        "stuck": [{ "id": "b", "reason": "a step of the archive failed" }],
        "archived": ["newest-id", "older-id"] } } ],
  "invalid": ["openspec/roadmaps/Beta.md"] }
```

- `state` on a `groups.inProgress` row of this clone (D-22): the change's state entry, built by the same
  `stateEntryOf` the state command prints with, the same object the state command prints for that change, its facts read from the run file that records the change (`stateFactsOf`, D-22); its texts in the board's `--lang`;
  `null` when the board holds no readable action for that change or no facts for it in `f.stateFacts` (the row keeps its place, and the pane
  draws it without dots, no count and no who-acts text, the never-read rule of D-13), and `null` on a row
  open on another machine (no state on this clone). Every row has the same keys, `id`, `machine`, `phases`
  and `state`: one key set per path (T-20) and one parser rule. `version` stays 1: the board has not shipped in a release, so a field added before the
  first release keeps it.
- Keys: a roadmap object holds `name`, `file`, `archived`, `total`, `places`, `rounds` and `groups`, each
  once; `groups` holds the five groups and nothing else. `archived` is always the count and
  `groups.archived` always the id list.
- `invalid`: the path of each invalid roadmap file, sorted (`listRoadmaps`' `{ file, why }` reduced to
  `file`; the pane draws only that the file is invalid).
- `archived` and `total`: lines of the classes `archived` and `archived-unticked`, and all lines, of
  `classifyLines`. `places`: `run.places` when `runFilePath(start, name)` exists (`run-file.mjs:23`; `:22` stacked),
  else `null` (`readRun` gives one place for a missing file, so existence is checked first).
- `rounds`: every `## ` heading of the `rounds` argument in order (`parseRoadmap`, `guard.mjs:1754`; `:1771` stacked), `label` from
  `roundLabelOf(title)` (`guard.mjs:1667`; `:1684` stacked, the heading's title when it gives `null`), `delivered` its archived lines, `total` its lines (an id
  counts at its first line, as `classifyLines` does: a later duplicate counts in no round). `delivered` reads
  each line's class from the facts' `lines` by id. A heading with no line has `total` 0.
- `groups.archived` (ids): newest archive date first, from `archivedDates` (`change-loop.mjs:1999`), ties in
  reverse file order. `collectRoadmap` gains `withDates = false`: when true it reads `archivedDates` once
  (its keys are the `archived` set it reads today) and returns `archivedOn` (`{ id: 'YYYY-MM-DD' }`);
  without it the facts are what they are today.
- `phases` on a `groups.inProgress` item: `f.phaseTotals[id]` (`:891-900`, read because `wheres` is `board`), or
  `null`. `machine`: the remote entry's machine (ADR 0020), `null` for this clone.
- The reasons are in `--lang`: a stuck change's is the text `stateRow` gives; a line blocked by another
  roadmap carries the `line.<why>` message (`:651`).
- `version` is 1 and the panel's tests read a fixture of it (ADR 0042, Consequences):
  `plugins/panel/hooks/fixtures/board.ts` holds the real output (task 1.4), and
  `roadmap-board.test.mjs` checks that the fixture's key paths are the ones `boardJsonOf` prints, so a
  rename in one pack fails the other's test.
- It writes nothing, like `status` (spec: "Nothing is written").

### D-2 One placing function for both boards

`boardPlaces(f)` (new, pure, in `roadmap-loop.mjs` beside `boardRows`) is the one classifier of the board:
it walks `f.lines` and the unfinished changes as `boardRows` did at the plan base, plus the base's rule of
`e1a8a7b7` for a change another roadmap lists (D-21), and returns, per line,
`{ id, group, block, text, waitsFor?, machine?, reason?, phases? }`:

| Line or entry (today's branch in `boardRows`) | `block` (text) | `group` (the JSON's key under `groups`) |
|---|---|---|
| remote entry (`far`) | `running` | `groups.inProgress` with `machine` |
| placed entry, `stateRow` block `owner` or `running` | `owner` / `running` | `groups.inProgress` |
| placed entry, `stateRow` block `blocked` | `blocked` | `groups.stuck`, `reason` = the row's text |
| placed entry, `stateRow` block `queue`, reason `held-place` or `held-load` | `queue` | `groups.ready` |
| placed entry, `stateRow` block `queue`, reason `held-after` | `queue` | `groups.waiting`, `waitsFor` = `f.waitsFor[id]` |
| class `ready` | `queue` | `groups.ready` |
| class `waiting` | `queue` | `groups.waiting`, `waitsFor` = `waitsToken ?? waitsFor` |
| class `unresolved` | `blocked` | `groups.stuck`, `reason` = the row's text |
| class `archived` | none | `groups.archived` |
| class `archived-unticked` | `outside` | `groups.archived` |
| class `ticked`, `previous`; unfinished not on the roadmap and listed by no other roadmap, or whose action does not read | `outside` | none |
| unfinished, listed by another roadmap (`f.heldBy`), with a readable action (D-21) | `stateRow`'s block (`owner`, `running` or `blocked`), text `status-roadmap-row` | none (that roadmap's own board places it once) |
| class `open` whose entry is `archived` (N8) | none | none |

`boardRows` keeps its intro, counts, machines block, padding and every word: it builds `rows[block]`
from `boardPlaces(f)` instead of its own loop (`:644-657`), so the text output is the base's, byte for
byte (the existing board tests named in "Tests that pin the rules" pin it, and T-22 the base's new rows). `boardJsonOf` groups the same places.
The waiting line of the Context keeps its text row; the JSON puts it under `groups.waiting`; test T-9 pins
both. Alternative rejected: a second loop in `boardJsonOf` (two classifiers that can drift, the split
ADR 0017 removed); rewording `queue.turn` for a waiting line (the `roadmap-coordination` requirement "The
board places each open change by its state" keeps every row's words; a follow-up line asks for it).

### D-3 The new pane's files, and the old ones

The new pane lives in new modules under `plugins/panel/hooks/`; `register.tsx` is rewritten to import
only them, `project.ts`, `i18n.ts` (`langOf`) and `grammar.ts`. The old files stay byte-identical except
where a helper moves (one helper per mechanism):

| File | Fate |
|---|---|
| `register.tsx` | rewritten: registration, atoms, reads, refresh rule, the two panes, the band, command and tool |
| `reads.ts` (new) | runs the commands (D-4) and returns their parsed answers or one error line each |
| `model.ts` (new) | parsers of the state, board and flow-check JSON (version 1), `stageCount`, `stageMarks`, `whoActs`, `actingCount`, `inProgressSum`, `archivedSum`, `totalSum`, `archivedCut`, `inlineTitle` |
| `phases.ts` (new) | `readPhases(tasksText)`: phases, tasks done and total, open tasks, each phase's gate command; uses `SECTION_RE` and `TASK_RE` of `grammar.ts` and the fence rule below |
| `text.ts` (new) | `panelText(lang)`: every label of the five screens in pt-BR and en (D-13) |
| `rows.tsx` (new) | the row model, `renderRows` (elements) and `rowsText` (plain lines), one view model per screen |
| `roadmap-panel.ts`, `change-panel.ts`, `stage-detail.ts`, `help-panel.ts`, `band.tsx` (new) | the five screens' builders (D-7 to D-11) |
| `document-screen.ts` (new, task 5.2) | the document screen's builder (D-20) |
| `lines.ts` (new) | `clip`, `summaryOf` (moved from `detail.ts`), `isRateLimited`, `checkerError`, `CheckerRun` (moved from `report.ts`); `detail.ts` and `report.ts` re-export them, so `report.test.tsx` and the old files keep working and the pane calls the same functions |
| `look.ts` (new) | the mock's palette `MOCK` and `paneColor` (moved from `pane.tsx:70-92`); `pane.tsx` imports them |
| `project.ts` | kept, plus `readProject(configText)` (D-10) and `changeOfBranch(branch, exists)` (D-6) |
| `i18n.ts`, `grammar.ts`, `hooks.json` | unchanged |
| `pane.tsx`, `commands.ts`, `conducted.ts`, `detail.ts`, `steps.ts`, `report.ts`, `sessions.ts` | no longer imported by `register.tsx`; unchanged except the moves above; deleted by `coordination-cleanup` |
| `fixtures/change.ts`, `deliver.ts`, `deliver-open.ts`, `messages.ts`, `proposal.ts`, `sessions.ts`, `tasks.ts`, `worktrees.ts` | kept for `report.test.tsx` |
| `fixtures/board.ts`, `state.ts`, `flow.ts`, `phases.ts`, `config.ts` (new) | real output captured in tasks 1.4 and 2.1 (roots rewritten to `/w/...`, no home path) |
| `panel.test.tsx` | rewritten (D-15) |
| `report.test.tsx` | unchanged (D-15) |
| `model.test.tsx`, `screens.test.tsx` (new) | the model's and the screens' tests (D-15) |
| `types/index.d.ts` | the new view's types added; the old ones kept, marked as the old pane's |

`readPhases` reads as `deliver-check.mjs` does (`parseTasks` and `fencedLines`, `:595-642`), so the stage
detail's counts equal the delivery checker's: a line opening with three or more backticks or tildes
opens a fence that the next line of at least as many of the same character closes, and every line inside
a fence (the fence lines too) is skipped, so a checkbox or a `## N.` line in a fenced block is no task and
no phase; a fence with no closing line opens no fence, and the lines after it are read; an empty or
whitespace-only text gives no phases (the stage detail then draws its place, title, who and file, and
no phase, gate or open-task section). `check_panel_parity` compares `SECTION_RE` and `TASK_RE`, not the
fence rule; the model tests pin the three fence cases with the inputs of `deliver-check`'s own rule.

`phases.ts` is a second reader of `tasks.md` in the pack while `steps.ts#readTasks` exists: `readTasks`
is entangled with the old pane's task phrasing (`buildTask`, owner-run tags, `detail.ts`), the new pane
must not import it, and both take `SECTION_RE` and `TASK_RE` from `grammar.ts`, which
`check_panel_parity` (`scripts/check.py:211`) keeps equal to `deliver-check.mjs`'s; `steps.ts` goes in
`coordination-cleanup`, leaving `phases.ts` the one reader. No second roadmap parser is added: the pane
reads only the JSON board.

### D-4 What the pane runs

The scripts' folder is `locateChecker($, root)` (`project.ts:84`): the repository's own
`plugins/openspec/hooks` in this repository and its worktrees, else the installed devkit-openspec. Every
run is `$.process.run(argv, { cwd: root, env: { DEVKIT_HOST: 'app' }, timeoutMs })` with `--lang
<langOf(options)>`:

| Read | argv after `node <dir>/` | When | Time limit | Measured |
|---|---|---|---|---|
| board | `roadmap-loop.mjs status --board --lang <l>` | every read | 120 s | 6.36 s after D-18; 9.9 to 10.5 s at load about 2 after the merge of `e1a8a7b7` (D-18's second step) |
| states | `change-loop.mjs state --change <id> --lang <l>`, once per id | every read, started with the board (step 1 below): the session's own change and the change the change panel shows when it differs, and no other id (the boards' in-progress rows carry their own state entries, D-22) | 30 s each | 6.0 to 6.2 s each at load about 2 |
| stage results | `flow-check.mjs <id> --json --lang <l>`, cwd the state's `root` of `<id>` | step 3 below, for the change the change panel shows only (the session's or a pressed one); never for the session's change while it is not shown, and never with the roadmap panel shown | 30 s | 1.5 s |
| the session's `tasks.md` | read under `<root>/openspec/changes/<id>/` of the session's state answer | step 3 below, on every read whatever panel is shown, for the band's counts | n/a | n/a |
| the session's branch | `git -C <root> rev-parse --abbrev-ref HEAD` | when the pane opens | 10 s | n/a |

The pane does not run the listing (`state` with no `--change`, 15.8 s and about 150 CPU-seconds here): it
reads every worktree of the clone, and the panels draw a state only for the in-progress lines, the shown
change and the session's change. The order of one refresh, every process under one cap of 4 at once:

1. The session's own change (when the session is on a change's branch, D-6) and the change the change
   panel shows (when it differs) get their own `state --change <id>` first, started with the board and
   needing nothing from it: the session's change is known from its branch, the pressed one from its line.
2. The board, with each in-progress row's state entry inside it (D-22). No `state --change` runs for a
   board id; a row on another machine carries `state: null`, as it has no state here. The roadmap panel's
   refresh is this one read.
3. When a state read of step 1 lands, the reads that need its `root` start (ADR 0042
   decision 3, AC-12):
   - for **the change the change panel shows** (the session's or a pressed one): `flow-check.mjs <id>
     --json` with cwd that `root`, and its `tasks.md` and `proposal.md` under
     `<root>/openspec/changes/<id>/`;
   - for **the session's own change while it is not shown** (the roadmap panel, or a pressed change's
     panel, is shown): its `tasks.md` only, for the band's phase and task counts (D-11 #1); no
     `flow-check`, no `proposal.md`.
   After "› Roadmap" a pressed change is no longer read. A session on no change's branch with the roadmap
   panel shown makes no step-3 read. These start only after the state answer, because only it gives the
   root (the change's worktree, which differs from the session's root for a pressed change and for a
   change open in another worktree). A state read that
   fails, times out or gives `root: null` starts none of that change's step-3 reads: the change panel draws its failed-read line
   (D-8's row "The change's state not read", both languages: one line for a failed read, one for no
   root) and no stage rows, a stage detail opened on it shows the same line, and for the session's change
   not shown the band draws its line without the phase and task part (D-11 #1).
 A line open on another machine (`machine` not null) has no
state on this clone and gets no read. The state reads are online (no `--offline`): offline, GitHub reads as
not answering for the whole read, so a change in delivery whose block only GitHub tells (its merge setup,
`change-loop.mjs:1482-1483`; the `change-state` spec, "The state is read without GitHub on request")
reads as a wait on GitHub, which would show "Claude acts" where the owner acts; online keeps `blocked` and `waiting-for-owner`
right, at a few GitHub calls per in-progress change per refresh (three changes on this repository today),
and a rate-limit line pauses the reads as below. The change panel, its roadmap line and the band read
the same state answer for one id, and the band of a session's change behind another panel reads that
change's own state and `tasks.md` (`own`, D-5). A refresh on the six roadmaps is then about the board's 6.4 s plus one round of
state reads of about 4 s (D-12's bound). The files read: `<root>/openspec/changes/<id>/tasks.md` and
`proposal.md` of the change the change panel shows, the `tasks.md` of the session's change when it is not
shown, `<root>` from each one's state answer, a document of the change shown at its press only (D-20), and
`<session root>/openspec/config.yaml`.

A run that fails (exit not 0, unparsable JSON) is one error line, `checkerError`'s. A run past its time
limit is the line "the read of <the roadmap / the state of <id> / the change> passed its <n> s limit"; in
both cases the view keeps the last good answer of that read (its boards, that id's state or its change,
with the time it was read) and draws it under the error line, so a slow or failed read never blanks a
panel that had data; with no earlier answer only the line is drawn, and an in-progress line whose state
was never read keeps its line with no dots, no stage count and no who-acts text. Each read keeps its own
last good answer: a timed-out board leaves the states of the same read drawn, and one failed state read
leaves the others. With no board answer at all, no state read runs (there are no ids to read). A JSON
`version` above 1 is the line "devkit-openspec is newer than this panel"; the board's exit 3 with a
`usage:` text is the line "this devkit-openspec has no board: update it". A rate-limit line
(`isRateLimited`) in any run's stdout, stderr or error starts the 15-minute pause (D-12). Nothing runs
`conduct-check`, `deliver-check`, `$.session.messages`, `$.tool.call`, `$.tool.list`, `$.prompt.*` or
`$.fs.write`.

### D-5 The view and the row model

`$.state` atoms (`register.tsx`): `view` (shape tag `panels-1`, so a stored old view is declined): `{
kind: 'not-devkit' | 'no-scripts' | 'report', boards, invalid, states, change?: { id, isSession, state,
flow, phases, summary }, own?: { id, state, phases }, project, refreshedAt?, nextAt?, pausedUntil?,
errors: { board?, states: { <id>: line }, change?, own? } }` where `change` holds the reads of the change
the change panel shows (D-4 step 3, first bullet) and `own` the session's change's state and `tasks.md`
phases when that change is not the one shown (step 3, second bullet; `errors.own` its failed-read line);
when the session's change is shown, `own` is absent and `change.isSession` is true. With a pressed change
shown in a session on a change's branch, both are held at once. The band's change line (D-11 #1) reads
`change` when `change.isSession`, else `own`. `states` is `{ <id>: entry }`: for a board id the `state` of its in-progress row in the last good board (a
`null` there leaves the id with no entry: the board is that id's one source, so no older entry is kept for
it), for the session's change and the change shown the `changes[0]` of their own `state --change` answer,
kept from its last good read; for an id that is both a board row and the session's or shown change, the
change's own read wins, as `register.tsx:144-145` does today; `shown` (`{ kind: 'roadmap' } | { kind: 'change', id }`); `sessionChange` (the id of D-6, or
`null`); `unfolded` (`{ 'archived:<roadmap>': true, agents: true }`); `detail` (`{ kind: 'stage' } | {
kind: 'help' } | { kind: 'document', file, path, from: 'change' | 'stage', text?, isCut?, error? } | null`, the document's
text read at its press and held only while the second pane shows it, D-20); `isReading`. Each screen's builder returns `Row[]`, one model drawn twice:
`renderRows` maps it to elements, `rowsText` to the plain lines of `/devkit-panel status`. A row is one
of `title`, `caption`, `heading` (left text, right text), `line` (glyph, text, right text, optional
press, optional tint; no link: the pane draws no Link element, D-20), `markdown` (a document's text, drawn
with the Markdown element, D-20), `dots` (marks), `wagons` (chips), `bar` (percent), `code`, `box` (rows on
a tint), `space` (a divider), `foot`.

### D-6 Which panel, and the switches

On open the pane reads the branch (D-4) and calls `changeOfBranch(branch, exists)`: the branch when
`isChangeId(branch)` holds and `<root>/openspec/changes/<branch>/` exists (an archived change's folder is
under `archive/`, so it is not there), else `null`. `HEAD` (detached) and a read that fails are `null`.
`shown` starts on that change, else on the roadmap. A press on an in-progress line sets `shown` to that
change and reads it; a press while a read runs waits for that read and then reads again (as built in
phase 5); "› Roadmap" sets it back; neither calls any tool. A line open on another machine has no press.
The stage detail, the help panel and a document (D-20) are subjects of the second pane
`devkit-panel-detail`, opened only on a press with `focus` and `closeOnEscape`. A back link's press clears
`detail` itself and closes the pane with `$.ui.close` (the panel's own `ui.close` hook does not hear the
pane's own call); the `ui.close` hook clears `detail` for a close the person raises (Esc, the pane's own
close mark).

### D-7 The roadmap panel, element by element (`mock/Manager.dc.html`, task 3.2)

| # (mockup.md) | Element | Model field and source | pt-BR | en |
|---|---|---|---|---|
| 1 | Title bar, Refresh | none; press: a read | `devkit · manager`, `↻ Atualizar` | `devkit · manager`, `↻ Refresh` |
| 2 | Header caption (first board) | none | `Esta conversa cuida do roadmap` | `This conversation looks after the roadmap` |
| 3 | Board title | `roadmaps[i].name` (board) | the name | the name |
| 4 | Count line | `archived`, `total` (board) | `<a> de <t> changes arquivadas. Faltam <t-a>.`, `Falta 1.` when one is left | `<a> of <t> changes archived. <t-a> left.` (`1 left.` reads the same) |
| 5 | Places line | `places` (board), `null` when no run file | `até <p> changes ao mesmo tempo, nesta execução` / `sem execução em andamento` | `up to <p> changes at a time, in this run` / `no run under way` |
| 6 | Now box: caption, pill, headline (drawn once, above the first board) | `actingCount` over every board (D-13), `whoActs(state)` (state) | `Agora`; `Claude age` / `você age`; `Nada espera a sua aprovação` / `<id> espera você` / `<n> changes esperam você` | `Now`; `Claude acts` / `you act`; `Nothing waits for your approval` / `<id> waits for you` / `<n> changes wait for you` |
| 7 | Now box text | `inProgressSum` over every board (D-13); the first waiting change by D-13's order, with its reason: the state's `reason.text` for an in-progress change, the board's `groups.stuck[].reason` for a stuck line | nothing waits: `As <k> changes em andamento seguem sozinhas. Quando uma precisar de você, ela aparece aqui.`; one waits (the headline names it): its reason; several wait (the headline gives the count): `<id>: <reason>` of the first waiting change (as built in phase 3, `roadmap-panel.ts`) | `The <k> changes in progress go on by themselves. When one needs you, it shows here.`; its reason; `<id>: <reason>` |
| 8 | Now box foot | none | `Responda na conversa. O painel só mostra.` | `Answer in the conversation. The panel only shows.` |
| 9 | Train strip | `rounds` (board), filtered by the pane: a round with no line (`total` 0) is a note and is dropped; the title counts complete rounds (every line archived) out of the rounds left; a wagon is drawn only for each round left not yet complete, in file order (glyph ◐ some delivered, ○ none); when every round left is complete, one line instead of the wagons; a board with no round left (no round, or only rounds with no line) draws neither title nor strip. The JSON keeps emitting the empty rounds (T-11); the pane filters | `Rodadas`, `<c> de <r> completas`; wagon `<glyph> <label> <d>/<t>`; `Todas as rodadas completas.` | `Rounds`, `<c> of <r> complete`; the same wagon; `Every round complete.` |
| 10 | In progress heading | `groups.inProgress.length`, `places` | `Em andamento`, `<n> de <p>` or `<n>` | `In progress`, `<n> of <p>` or `<n>` |
| 11 | In-progress line | `groups.inProgress[j].id` (board); `stageTitle`, `phase`, `state` (state); `phases` (board); `stageCount` | `<id>`, `<k> de <m> etapas ›`; `<stage>[, fase <p> de <P>] · <who>` | `<id>`, `<k> of <m> stages ›`; `<stage>[, phase <p> of <P>] · <who>` |
| 12 | Stage dots | `stageMarks(stages, stage)` (state) | ✓ ● ○ glyphs | the same |
| 13 | Line on another machine | `groups.inProgress[j].machine` (board) | `aberta em <machine>` / `aberta em outra máquina` | `open on <machine>` / `open on another machine` |
| 14 | Ready group | `groups.ready` (board) | `Prontas para começar`, `<n>`; first line `próxima da fila` | `Ready to start`, `<n>`; `next in line` |
| 15 | Waiting group | `groups.waiting[j].waitsFor` (board) | `Esperando outra change`, `<n>`; `depois de <id>` | `Waiting for another change`, `<n>`; `after <id>` |
| 16 | Stuck group | `groups.stuck[j].reason` (board) | `Travadas`, `<n>`; empty: `Nenhuma. Uma change travada aparece aqui com o motivo.` | `Stuck`, `<n>`; `None. A stuck change shows here with its reason.` |
| 17 | Archived fold | the count `archived` and the ids `groups.archived` (board), `archivedCut(ids, 20)` | `› Arquivadas`, `<n>`; unfolded `… e <n> mais` | `› Archived`, `<n>`; `… and <n> more` |
| 18 | Next boards | the other `roadmaps[i]`, each with its own header count, places line, strip and groups; no second Now box; a two-row space before each | caption `Roadmap` | caption `Roadmap` |
| 19 | Help link | none; press: the help panel | `› Como usar`, `comandos` | `› How to use`, `commands` |
| 20 | Footer | `refreshedAt`, `nextAt`, `pausedUntil` (the pane's clock) | `Atualizado há <a> · próxima em <b>`; `Atualizando…`; `Leituras pausadas: o GitHub limitou as chamadas. Voltam em <m> min.` | `Updated <a> ago · next in <b>`; `Updating…`; `Reads paused: GitHub limited the calls. Back in <m> min.` |
| n/a | No roadmap | `roadmaps` empty | `Este projeto não tem roadmap` | `This project has no roadmap` |
| n/a | Error lines | `errors.board`, `errors.states[id]` | `Não foi possível ler o roadmap: <line>`, `Não foi possível ler o estado de <id>: <line>` | `Could not read the roadmap: <line>`, `Could not read the state of <id>: <line>` |

An acting line under In progress is tinted (`MOCK.stepBg`), as the mock's highlight. Every group's
heading is drawn with its count; only Stuck draws an empty line. The wagons are chips (a Text with
`backgroundColor: MOCK.chipBg`) in a wrapping row Box, the mock's bordered boxes in the pane's chip
language; the dots are one Text per run of equal marks, coloured as the mock (`MOCK.done`, the accent,
`MOCK.pending`).

### D-8 The change panel (`mock/Main.dc.html`, task 4.2)

| # | Element | Model field and source | pt-BR | en |
|---|---|---|---|---|
| 1 | Title bar | none | `devkit · tech lead`, `↻ Atualizar` | `devkit · tech lead`, `↻ Refresh` |
| 2 | Caption | `isSession` (D-6) | `Esta conversa conduz` / `Change` | `This conversation runs` / `Change` |
| 3 | Id | `change.id` | the id | the id |
| 4 | Summary line | `summaryOf(proposal.md)` (`lines.ts`), absent: no line | the proposal's words | the same |
| 5 | Repository and branch | basename of `projectAbove(root)`; `branch` (state) | `<repo> · branch <branch>` | `<repo> · branch <branch>` |
| 6 | Driver and ship mode | `readProject(config.yaml)` (D-10) | `motor <driver> · entrega <delivery>` | `<driver> driver · <delivery> delivery` |
| 7 | Now box caption and pill | `whoActs(state)` | `Agora`, `Claude age` / `você age` | `Now`, `Claude acts` / `you act` |
| 8 | Now headline and text | `stageTitle`, `phase` (state); phases total (`readPhases`); current stage's `role` and the next three stage titles (flow-check, state's `stages` order) | `<stage>[, fase <p> de <P>]`; `O <role> está nesta etapa. Depois: <a>, <b> e <c>.` / the state's `reason.text` | `<stage>[, phase <p> of <P>]`; `The <role> is at this stage. Then: <a>, <b> and <c>.` / the reason |
| 9 | Now foot | `whoActs` | `Nada espera você agora.` / `Responda na conversa. O painel só mostra.` | `Nothing waits for you now.` / `Answer in the conversation. The panel only shows.` |
| 10 | Stages heading | `stageCount(stages, stage)` (state) | `Etapas`, `<k> de <m>` | `Stages`, `<k> of <m>` |
| 11 | Stage rows | one per state `stages` id; mark from flow-check `state` (✓ `passed`, – `not-applicable`, ● the state's `stage`, ○ every other); title from flow-check `titleText` (D-19; `title` when it is absent), a trailing `(x)` drawn as the fact `x`; facts: `not-applicable` its `reasonText` (D-19; `reason` when absent), `tasks` `<P> fases, <t> tarefas`, a passed stage with `attempt` > 1 `na <n>ª tentativa`, `failed`/`stale` its state word, the current implementation stage `fase <p> de <P> · <d> de <t> tarefas ›` (press: stage detail) | as said | `<P> phases, <t> tasks`; `on attempt <n>`; `phase <p> of <P> · <d> of <t> tasks ›` |
| n/a | No stage list | state has no `stages` | `As etapas desta change não podem ser lidas: o branch do worktree não é o id dela.` | `This change's stages cannot be read: its worktree's branch is not its id.` |
| n/a | The change's state not read | its `state --change` failed, timed out or gave `root: null` (D-4 step 3); no stage rows, no flow-check | `Não foi possível ler a change <id>: <line>` / `A change <id> não tem worktree neste clone.` | `Could not read the change <id>: <line>` / `The change <id> has no worktree on this clone.` |
| 12 | Subagents heading | 1 when the current stage's role is not `owner` and the state is `running` | `Subagentes`, `<n> rodando` | `Subagents`, `<n> running` |
| 13 | Agent entries | one per role (flow-check `role`, `owner` left out), newest stage first, labelled by its newest stage's inline title: current `rodando ›` (press: stage detail), passed `entregou` (`aprovou na <n>ª` when `attempt` > 1), all `not-applicable` `não se aplica`; beyond the three newest: `› <n> que já entregaram` (`› 1 que já entregou` for one) (press unfolds) | as said | `running ›`, `delivered`, `approved on attempt <n>`, `does not apply`, `› <n> that already delivered` |
| 14 | Documents | flow-check stages `requirements`, `decisions`, `proposal`, `design`, `tasks` whose `result` is not null; each name a press that opens the document screen (D-20) on `<root>/openspec/changes/<id>/<file>`, no `file://` link | `Documentos`: `Requisitos`, `Decisões`, `Proposta`, `Design`, `Tarefas` | `Documents`: `Requirements`, `Decisions`, `Proposal`, `Design`, `Tasks` |
| 15 | Roadmap link | `archivedSum` of `totalSum` over every board (D-13); press: roadmap panel | `› Roadmap`, `<a> de <t> arquivadas` / `sem roadmap` | `› Roadmap`, `<a> of <t> archived` / `no roadmap` |
| 16 | Help link | as D-7 #19 | | |
| 17 | Footer | as D-7 #20 | | |

The current stage row is tinted (`MOCK.stepBg`). The Now box is a Box with `backgroundColor: MOCK.nowBg`.
The Now box's `Depois:` names and the agents' stage labels take flow-check's `titleText` (D-19).

**As built in phase 4, where the design was silent** (`plugins/panel/hooks/change-panel.ts`, `proof/red-4.txt`):
- A state read of the shown change that times out or answers a `version` above 1 is a failed read: the
  panel shows its one line and no stage rows; for a timeout that line names the change (`roadmap-panel.ts:28`),
  for a newer answer it is the newer-version line (`text.ts:185`, `:348`), which names no change.
- A stage row with several facts shows one, the first that applies in this order: the current
  implementation stage's phase and tasks; not applicable with its reason; failed or stale; the `tasks`
  totals; an attempt above 1; the title's trailing parenthesis.
- The agents are counted up to the current stage; each role is labelled by its newest stage that
  applies; the fold counts every role beyond the three newest.
- When the shown change's `flow-check` fails, its last good stage results are kept; with none, the stage
  rows come from the state alone, titled by their ids (as built in phase 5).
- The stage detail's second pane is titled with the change's id (as built in phase 5).

### D-9 The stage detail (`mock/Stage.dc.html`, task 4.2)

Drawn in `devkit-panel-detail` from the same read; the phases, gate and open tasks only when the current
stage is `implementation`; any other stage shows its place, title, who is in it, flow-check's
`next.reason` and its file, or no file line when the stage has none (`open`, `delivery`).

| # | Element | Model field and source | pt-BR | en |
|---|---|---|---|---|
| 1 | Back link, hint | `change.id`; press closes the detail | `‹ <id>`, `Esc fecha` | `‹ <id>`, `Esc closes` |
| 2 | Place | `stageCount` + 1 of `stages.length` (state) | `Etapa <k> de <m>` | `Stage <k> of <m>` |
| 3 | Title | flow-check `titleText` of the current stage (D-19; `title` when absent) | the title | the title |
| 4 | Phase and tasks | `phase` (state), `readPhases` totals | `Fase <p> de <P> · <d> de <t> tarefas` | `Phase <p> of <P> · <d> of <t> tasks` |
| 5 | Bar | `round(100 * d / t)` %, two Boxes (`MOCK.done`, `MOCK.rule`) | `<d> de <t> tarefas feitas` (its label) | `<d> of <t> tasks done` |
| 6 | Phases heading | closed phases (every task ticked) | `Fases`, `<c> de <P> fechadas` | `Phases`, `<c> of <P> closed` |
| 7 | Phase rows | `readPhases`: `<n> · <title>` (the file's words), `<d> de <t>`; closed `portão verde`, current (the state's `phase` when `tasks.md` has that phase, else the first phase with a task left, else the last phase when every phase is closed; as built in phase 4, `stage-detail.ts:24`) `em andamento`, later none | as said | `<d> of <t>`, `gate green`, `in progress` |
| 8 | Who heading | none | `Quem está nesta etapa` | `Who is at this stage` |
| 9 | Who row | flow-check current `role`, `skills` | `<role>`, `rodando`; `skills: <a>, <b>` | `<role>`, `running`; `skills: <a>, <b>` |
| 10 | Gate heading and text | none | `Portão desta etapa`, `O comando de teste de cada fase precisa sair verde.` | `This stage's gate`, `Each phase's test command must exit green.` |
| 11 | Gate command | the current phase's first backticked text after `Gate:` (`readPhases`), a Code element | the command | the command |
| 12 | Last green gate | the newest phase whose `Gate:` task is ticked; none: no line | `Último portão verde: fase <n>.` | `Last green gate: phase <n>.` |
| 13 | Open tasks | the current phase's unticked tasks, `<id> <text>` clipped to 80 characters (as built in phase 4) | `Tarefas abertas da fase <p>` | `Open tasks of phase <p>` |
| 14 | Stage file | flow-check `file` (`tasks.md` for `implementation`, whose `file` is null), its name a press that opens the document screen (D-20) and replaces the detail; the folder of `specs/**/*.md` is no one document, so the specs stage draws its folder's path as text with no press; no section for another stage whose `file` is null (`open`, `delivery`) | `Arquivo desta etapa`, the document's label | `This stage's file`, the label |
| 15 | Footer | as D-7 #20 | | |

### D-10 The help panel (`mock/Help.dc.html`, task 4.2)

| # | Element | Source | pt-BR | en |
|---|---|---|---|---|
| 1 | Title, hint | none | `devkit · como usar`, `Esc fecha` | `devkit · how to use`, `Esc closes` |
| 2 | Intro | none | `Você digita o comando na caixa de texto da conversa, com o pedido junto. O painel só mostra.` | `You type the command in the conversation's text box, with your request. The panel only shows.` |
| 3-8 | `Começar um trabalho` | none: `/devkit change <tarefa ou link>`, `/devkit change <texto>`, `/devkit roadmap [<nome>]`, `/devkit roadmap [<nome>] <n>`, `/devkit project <fatia>` with the mock's lines | the mock's texts | `Start some work`: `/devkit change <task or link>` `One task, by its key or its Jira link.`; `/devkit change <text>` `One task, described in text.`; `/devkit roadmap [<name>]` `A whole roadmap, one change at a time: with no name, the default one.`; `/devkit roadmap [<name>] <n>` `A whole roadmap, up to n changes at once.`; `/devkit project <slice>` `Plan in depth in the four phases. It ends in the roadmap.` |
| 9 | `Acompanhar` | `/devkit status` | `Onde está cada coisa e o que espera você.` | `Follow`: `Where everything is and what waits for you.` |
| 10 | `Entregar e preparar` | `/devkit train`, `/devkit setup` | the mockup's texts | `Deliver and prepare`: `Sends the reviewed changes together, on a delivery train.`; `Gets the project ready for /devkit change, or updates what is there.` |
| 11 | `Quando ele espera você` | none | `Responda na conversa, no seu idioma. Se a conversa fechou, chame o mesmo comando de novo: ele continua de onde parou.` | `When it waits for you`: `Answer in the conversation, in your language. If the conversation closed, call the same command again: it goes on where it stopped.` |
| 12 | `Os símbolos` | none | `✓ feita`, `● é o que está acontecendo agora`, `◐ em andamento, sem precisar de você`, `○ ainda não começou`, `– não se aplica a esta change ou a este projeto` | `The symbols`: `✓ done`, `● what is happening now`, `◐ in progress, not needing you`, `○ not started yet`, `– does not apply to this change or project` |
| 13 | `Este projeto` | `readProject(<session root>/openspec/config.yaml)`, the pack's language | `Motor: <Claude / CompozyOS / script>`; `Entrega: <delivery>`; `Arquivos em <língua>, conversa em <língua>`; `Tarefas do Jira: pelo conector da sessão`; `Testes E2E: <command>` / `Testes E2E: não roda` | `This project`: `Driver: ...`; `Delivery: ...`; `Files in <language>, conversation in <language>`; `Jira tasks: through the session's connector`; `E2E tests: <command>` / `E2E tests: not run` |

`readProject(text)` reads the top-level `schema:` and `ship:` map and, in the `devkit:` block,
`language` (default `en`), `driver` (default `claude`), `delivery.model` and `tests.e2e`. The delivery
words: `trunk-auto` `trunk com merge automático` / `trunk with automatic merge`;
`trunk` `trunk, você faz o merge` / `trunk, you merge`; `two-prs` `dois pull requests` / `two pull requests`; no model: by
`ship.<schema>`: `merge` `com merge automático` / `with automatic merge`, `pr` `até o pull request` / `up
to the pull request`, `plan` `até o plano` / `up to the plan`. The languages: `en` `inglês` / `English`,
`pt-BR` `português` / `Portuguese`, any other tag as written. With no model and no `ship:` entry for the
schema: `não definida` / `not set`.

`readProject` reads line by line, by indentation, like the opt-in's `SCHEMA_RE` (`project.ts:22`), and
never throws: an empty or unreadable file, or one that is not YAML, gives every default (no schema, so
the pane draws its one line and runs nothing, as the spec's "The pane draws only in a devkit project" says); a key whose value it cannot read (a
quote that never closes, a mapping where a word is expected, a tab-indented block) is that key's
default, and the other keys are read; lines inside a `|` or `>` block scalar are no keys; a `#` after a
space ends the value.

### D-11 The band (`mock/Band.dc.html`, task 3.2)

| # | Element | Source | pt-BR | en |
|---|---|---|---|---|
| 1 | Change line (session on a change's branch, whatever panel is shown) | `own` or, when the session's change is shown, `change` (D-5): its state read and `readPhases` of its `tasks.md`, both read on every refresh (D-4 step 3); without the phases (a failed or rootless read) the bracket is left out, the last good stage and who-acts kept; with no state answer at all, the id alone (as built in phase 3) | `◐ <id> · <stage>[, fase <p> de <P> · <d> de <t> tarefas] · <who>` | `◐ <id> · <stage>[, phase <p> of <P> · <d> of <t> tasks] · <who>` |
| 2 | Roadmap line | `inProgressSum`, `actingCount`, `archivedSum` of `totalSum` over every board (D-13) | `◐ roadmap · <k> em andamento · nada espera você` / `<n> esperam você` `· <a> de <t> arquivadas` | `◐ roadmap · <k> in progress · nothing waits for you` / `<n> wait for you` `· <a> of <t> archived` |
| 3 | Button | press: `$.ui.open({ id: 'devkit-panel' })` and a read when it was closed | `Abrir painel` | `Open panel` |
| n/a | Before any read | none | `◐ devkit` with the button | the same |

The glyph is green (`MOCK.done`) when Claude acts and the accent when the owner does. The band passes to
the engine outside a devkit project and under a survey (`e.props.hasSurvey`). `<stage>` is the state's
`stageTitle` with its first letter lowered (`inlineTitle`), as the mock's lines are.

### D-12 Refresh, and the times the pane shows

Triggers: the pane opening (the band's button, `/devkit-panel`), Refresh, `turn.complete` of the main
loop (`e.agentId === undefined`) and `$.clock.every(5 * 60_000)`. The last two read only while the pane
is up (`$.ui.panes()`); session start reads nothing. A trigger during a read gets that read's promise
(one read at a time). A rate-limit line sets `pausedUntil = now + 15 * 60_000`; until then no trigger
runs a process and the footer says so. `refreshedAt`, `nextAt` (`refreshedAt + 5 min`) and `pausedUntil`
are the pane's own clock (`$.clock.now()`), shown in whole minutes (`agora` / `now` under one minute).
`/devkit-panel status [roadmap|change|stage|help]` prints `rowsText` of one screen from the last read and
runs nothing: with no word the screen the main pane shows (the roadmap panel or the change panel, also
while the second pane shows the stage detail or the help panel: those are reached by their words); `roadmap` the roadmap panel; `change` the change
panel of the change the change panel shows; `stage` that change's stage detail; `help` the help panel.
`change` and `stage` print one line, `Nenhuma change lida.` / `No change read.`, when no change panel is
shown or its state read has neither answered nor failed yet; when that read failed (an error, a timeout,
a newer `version`, no root), `change` prints the change panel with its failed-read line (D-4 step 3) and
`stage` the same line; with the roadmap panel shown, even in a session on a change's branch,
the shown change's `flow-check` and proposal are not read (D-4 step 3), so its panel has nothing to print; any other word prints the usage line `/devkit-panel [status [roadmap|change|stage|help]]`. The
word switches nothing: `shown` and `detail` stay as they were. This is how the text form of every screen is
reached where no pane is drawn, as in the headless run of D-17. The command's `argumentHint` becomes
`[status [roadmap|change|stage|help]]`. The tool takes no argument and prints the shown screen.
`/devkit-panel` alone toggles the pane.

**The refresh bound (pass or fail, AC-13).** A refresh of the roadmap panel on this repository's six
roadmaps (the board alone, its rows carrying their state entries, D-22) takes **at most 15 s**, measured in the
headless run of D-17 from the stream event that carries the `/devkit-panel` message to the first event
whose text form reads that the read landed, by the events' own timestamps, with the 1-minute load average
below the machine's core count at the start of the run (`uptime` and `sysctl -n hw.ncpu`, recorded). It
passes at 15.0 s or less. Above it, the run is repeated once on a calmer machine (no suite running, a lower
load average, both recorded); a second miss stops the work and goes to the coordinator with the numbers.
The 120 s and 30 s limits of D-4 only cut a read that hangs. The board's part was cut from 80.82 s to
6.36 s by D-18; the listing it replaced took 15.8 s at load 9 on its own, so it is not read (D-4). After the
merge of `e1a8a7b7` run B measured 18.1 s and 17.2 s and run A 11.1 s and 10.1 s on a calm machine: the board
(9.9 to 10.5 s) and then each in-progress change's `state --change` (6.0 to 6.2 s) ran in series and derived
the same thing twice, so the board now carries the entries (D-22) and D-18's second step takes back its own
growth; runs A and B are measured again (tasks 6.1, 6.2). No other time is drawn (AC-11): the state and flow-check carry
none, and no label holds one.

### D-13 Who acts, counts and both languages

`whoActs(state)`: `waiting-for-owner` and `blocked` are the owner's, every other state (and an id with
no state entry: no who-acts text) Claude's. `stageCount(stages, stage)` is the index of `stage` in
`stages` (the stages done before it); the roadmap line, the change panel heading, the stage detail's
place and the band all call it. `stageMarks` gives `done` before, `now` at, `todo` after.
**The waiting-for-owner count and its first change.** `actingCount` is the in-progress ids whose state
entry (the board row's `state`, D-22, or the session's or shown change's own read) says `waiting-for-owner`
or `blocked`, plus every stuck line, each id once; an in-progress line whose state
was never read counts for nobody (neither the owner nor Claude). The Now box names the first waiting change
in this order: the boards in drawn order (`default`, then by name), inside a board its in-progress lines
before its stuck lines, each in the board's own order; its reason is the state's `reason.text` for an
in-progress change and the board's `reason` for a stuck line. The band's `<n> esperam você` is the same
count.
A stuck line counts as the owner's whatever its state: a change the board files stuck is `blocked`
(`stateRow`'s block, D-2), and a line another roadmap blocks waits for the owner's edit; a stuck line gets
no state read (D-4), and reads "you act". An in-progress id counts when its state read says
`waiting-for-owner` or `blocked`, and not when its state was never read.
`archivedCut(ids, 20)` gives the first 20 and the rest's count. `text.ts` holds `PT_BR` and `EN` of one
type `PanelText`; `panelText(langOf(options))`.

**Several boards: one rule.** Each board keeps its own header count, places line, strip and groups. Every
figure that speaks for the whole project sums every board of the read, the named ones included:
`inProgressSum` (unique ids of every board's `groups.inProgress`), `actingCount` (above), `archivedSum` and
`totalSum` (the sums of each board's top-level `archived` and `total` counts). They feed the Now box, drawn once above the
first board (D-7 #6, #7), the change panel's "› Roadmap" (D-8 #15) and the band's roadmap line (D-11 #2);
nothing reads the first or the default board alone. With one roadmap the sums are that board's own
figures and the screen is the mock's. On the merged tree the default board has nothing in progress and
69 of its 74 lines archived (4 more are ticked on the roadmap but not archived: such a line counts in the
total and not as archived, as `/devkit status` counts it), while `panels`, `coordinator` and the others hold the open lines: the band
reads the in-progress lines of every board and `69 de 89 arquivadas` (74 + 1 + 3 + 2 + 6 + 3 lines on the
merged tree; `69 de 86` on the capture of `fixtures/board.ts`), not
`0 em andamento`.

### D-14 Texts with no source

| Mock text | Why no source | Drawn instead |
|---|---|---|
| `1 ADR proposta` (decisions row) | no command counts ADRs; reading `decisions.md` is no source of ADR 0042 | no fact on the row |
| `Última execução: fase 5, verde.` | no command gives a gate's last run; the mock's phase was the open one | `Último portão verde: fase <n>.`, from the ticked `Gate:` task (D-9 #12) |
| `Tarefas: sem Jira configurado` | the project keeps no Jira setting; the session reads Jira through its own connector (`docs/openspec-flow.md`, "A Jira task") | `Tarefas do Jira: pelo conector da sessão` |
| the mock's times (`há 10h12`, `4 min`, `em 7 min`, `às 10h31`) | no command gives them (AC-11) | nothing; a follow-up line asks for a time in the state |

### D-18 The board's shared reads (task 1.6b)

`status --board` first ran `collectRoadmap` once per roadmap, each run making the repository-wide reads
again and the where-text of every unfinished change off that roadmap: of the 80.82 s, about 50 s was
`whereOf` (about 1.4 s per change, six or seven per roadmap, text the JSON never prints) and about 18 s the
reads that do not depend on the roadmap (`unfinished`, `archivedDates`, `remoteClaims`, the machines'
answers), made six times (`proof/board-timing.txt`). In `roadmap-loop.mjs`: `sharedReads(start, roadmaps,
{ env, gh, lang, machines, ssh })` makes those four reads once; `collectRoadmap` takes them through a new
`shared` option; `statusBoard` passes `wheres: 'none'` with a new `phases` option (so `phaseTotals` is still
read and no `whereOf` runs); `askMachines` is the one mapping of the machines' answers, called by
`sharedReads` and by `collectRoadmap` when no `shared` is given. With neither option `collectRoadmap`
behaves as before, so `status`, `status --json`, `run`, `next` and the locks are unchanged. Invariant: the
text of `status` and every value of the JSON board stay as they were (T-9's golden text, T-20's fixture,
the six board test files). Test T-18b pins the call counts through the injected `gh`: a two-roadmap board
makes the same calls as a one-roadmap board, and three roadmaps ask for the archive listing as often as
one; its third case (task 1.6d) pins the guard on the new options: with neither `shared` nor `phases`,
`collectRoadmap` makes the calls and returns the facts it did before them; no file moves, so `scripts/test-map.json` is unchanged by it. Measured after it: 6.36 s at load 2.6
and 6.6 s at load 9, output identical to the fixture.

**D-18's second step: the board after the merge of `e1a8a7b7`** (task 5.7c). Measured on 2026-11-29
(read-only, this worktree): `status --board` 9.9 to 10.5 s at load about 2 (the coordinator's runs), 12.05 s
and 14.45 s at load 6.8 to 7.5. Its parts timed alone at load 6 to 7: `unfinished` 1.56 s (0.96 s at 1.4's
second measurement; two more worktrees), `archivedDates` 0.60 s, `remoteClaims` 2.27 to 3.47 s (1.25 s
before; of it `git ls-remote --heads origin` 0.50 s, its own repeated `archivedOnDefault` 0.54 s, and one
branch whose tracking ref lags `origin`, `compozy-driver-gaps`, read through GitHub), `nextAction` of
`coordination-panels` 5.57 to 14.03 s with the load (its delivery reads GitHub), and the two lines open in a
worktree whose branch is not their id (`compozy-driver-gaps`, `helper-conductor`) about 1.0 to 1.1 s each for
the failed locate. The base's new reads (`heldBy`, round-29 D-5) and the `FlowUsageError` catch run only
with `wheres === 'board'`, and `status --board` passes `wheres: 'none'`, so none of them leaks into it. The
step is the repository's (more worktrees and lines, a lagging branch on `origin`, one change's GitHub
reads), not a new path of the board's code. Cheap to take back with no output change: `remoteClaims` takes
the shared `archivedDates` (a new `archived` option) instead of reading the archive again (about 0.5 s);
the task times the parts again on a calm machine, takes back any other repeated read it finds only when the
output stays identical (the fixture comparison of 1.4 and T-9), and appends the numbers to
`proof/board-timing.txt`. T-18b gains a case: with `shared`, the archive listing is asked once per board,
`remoteClaims` included.

### D-22 The state entry on the board's in-progress rows (tasks 5.7d, 5.7e, 5.9c)

Coordinator decision, 2026-11-29 (ADR 0017 decision 1: one derivation). `change-loop.mjs` gains
`stateEntryOf(action, facts, { lang })`, returning `{ change, ...changeState(action, facts, { lang }),
script, root, branch, stages }`, the object `stateEntries` (`:2122`) builds today at `:2151`; `stateEntries`
calls it, so the state command's output does not change. `roadmap-loop.mjs` reaches it from what
`collectRoadmap` already holds: each open line's action (`f.actions[id]`, from the `nextAction` call it
already makes, now with `stages: true` when `statusBoard` passes a new `stages` option, as `stateEntries`
passes it), and the facts of the run file that records the change, with the one lookup the state
command makes. That lookup is inline in `stateEntries` today (`change-loop.mjs:2135`, `:2154-2158`: the run
of `runFileOfChange`, then in session mode the line's first `after:` not archived, then `runFactsOf`); it is
extracted as `stateFactsOf(start, id, action, { roadmapIds, archived })` in `change-loop.mjs`, which
`stateEntries` calls, so there is one lookup. `collectRoadmap`, given the `stages` option, calls it for each
open line with an action and returns `stateFacts: { <id>: facts }`, and `boardJsonOf` (pure) puts
`stateEntryOf(f.actions[id], f.stateFacts[id], { lang })` on each `groups.inProgress` row of this clone as
`state` (D-1); `null` when the line has no action in `f.actions`, when `f.stateFacts` holds no facts for it,
and on a row open on another machine. As built (task 5.9c): the entry is built only from `f.stateFacts[id]`,
with no fallback to the board's own run facts (an earlier draft had one that only tests reached; it was
removed with two T-24 cases, red first); the pure cases of `roadmap-board.test.mjs` get `stateFacts` through
one helper, `withStateFacts` in `jsonOf`, which makes the call production makes for a change recorded in its
own roadmap's run. The board calls `stateFactsOf` once per row and shares nothing across rows (D-22 allows
either); `status --board` measured 9.2 to 9.9 s after it (`proof/board-timing.txt`). On this repository the
`coordination-panels` row's entry now deep-equals `change-loop.mjs state --change coordination-panels`'s. So
the row's entry equals the state command's for that change, always (T-23).

Why the recording run file (coordinator decision of 2026-11-29, replacing attempt 23's): with the row's own
roadmap's run file, the entry could differ from the state command's in `state` itself, not only in
`reason`. Measured with `stateEntryOf` and `runFactsOf` on an empty run against each record (the
reviewer's comparison): a ticket only, in session mode, differs in `reason`; a place queued, in session mode,
in `reason`, `stateIcon` and `title` (in plain mode not at all); a declared blocked end, in either mode, in
`state`, `reason`, `stateIcon` and `title`; an in-flight wait on GitHub, in plain mode, in `state` as well
(in session mode in `reason` only). With `state` goes who acts: the panel could say Claude acts for a change
the state command says is stuck. What the lookup costs, per in-progress row: reads of the run files
`run-file.mjs#runFiles` lists, each found by one `git rev-parse` (`run-file.mjs:25`, `:35`, `:39`); one more for a
change no run file records (`guard.mjs:1827`, `listRoadmaps` of the main checkout); in session mode the main
checkout's git call (`change-loop.mjs:1527`); and for a line with an `after:` `locate`'s worktree and branch
reads (`:1553-1561`). No GitHub call. Task 5.9e's new measurement of the 15 s bound is the check of that
cost. Allowed, not required: the board may compute the per-run-file part (the run files and their runs)
once for all rows, with the output unchanged. `archived`: the state command passes its own cached getter
(the `archived ??= archivedOnDefault(...)` it holds today, never a fresh GitHub listing per change), and the
board passes the archive dates it already holds (`archivedOn` and its `archived` set). The text board is not changed by this: `stateRow` and `boardPlaces` keep
the board's own facts (`runFactsOf(f, id, { onRoadmap: true })`, the base's rows), and the only code they
share with the entry is `changeState` and `runFactsOf`, both unchanged; a row's `phases` (`f.phaseTotals`) and
its group (`boardPlaces`) are unchanged too. So a row placed in progress by the board's own run may carry an
entry that says `blocked` from the run that records the change; the pane draws the entry (who acts, dots,
stage) on the row where the board placed it. As built (tasks 5.7c to 5.7e), in `status --board`
`unfinished` also takes the shared dates. The entry's
texts follow the board's `--lang`. The pane's roadmap refresh is then the board alone (D-4 step 2), and the
view's `states` takes each board id's entry from its row (D-5). A row with `state: null` draws as a line
never read (no dots, no count, no who-acts text) with no error line: the board read itself succeeded.

### D-19 Stage titles and reasons in the panel's language (task 4.3)

`flow-check.mjs --json` prints each stage's `title` from `s.title.en` always (`flow-check.mjs:614`) and its
`reason` from `reasonText('en', ...)` (`:616`, and `next.reason` at `:627`), while the text readout uses
`s.title[lang] ?? s.title.en` (`:767`) and `reasonText(lang, ...)` (`:758`, `:784`): on a pt-BR panel the
stage names and the reasons came out in English (`2 tasks pending (5.1, 5.2)`, `passed`). Decision of the
coordinator, 2026-11-29: the JSON gains, beside the fields it has, `titleText` on each stage (the script's
`flow.json` title in the `--lang` language, else the English one) and `reasonText` on each stage and on
`next` (the sentence of its `reasonCode` in that language, stage names inside it in that language too, as
the readout builds them). `title` and `reason` stay as they are. A new pure `inLanguage(report, flow,
lang)` adds them on the `--json` path of `main` only, so `computeFlow`'s report, which `change-loop.mjs`
(`:1640`, `:2091`, `:2832`), `project-loop.mjs` (`:333`, `:571`) and `roadmap-loop.mjs` (`:1086`) read,
does not change. Alternative rejected: the pane builds its own labels from `reasonCode`, a copy of
flow-check's message table (`TEXT`, both languages, every code) inside the panel pack that drifts from it.
The pane reads `titleText` and `reasonText`, falling back to `title` and `reason` (an older devkit-openspec):
`parseFlow` folds them, so the parsed stage's `title` and `reason` are the drawn text and the pack's types
(`PanelsFlowStage`, `PanelsFlow.next`) gain no field.
They feed the stage rows' titles and not-applicable facts (D-8 #11), the Now box's `Depois:` names and the
agents' labels (D-8 #8, #13), the stage detail's title and its next reason (D-9 #3, a non-implementation
stage). The state's own `stageTitle` already follows `--lang`.

**Tests and readers that pin flow-check's JSON, and what happens to each** (searched by field and key
names: `model.test.tsx`, `screens.test.tsx` and `panel.test.tsx` for `FLOW_STDOUT`, `FLOW_NOT_APPLICABLE`,
`fixtures/flow` and the English stage names; every `*.test.mjs` naming `flow-check.mjs`, `flowCheck.main`
or `readoutJson`: `change-loop-compozy`, `change-loop-guard-modes`, `change-loop-next`,
`change-loop-post-merge`, `deliver-check-archive-summary`, `delivery-models-rows`, `flow-check`, `guard`,
`project-loop-documents`, `project-loop-rounds`, `project-loop-start`, `roadmap-loop`, `stage-models-spend`,
`test-suite`, `version-pin` and `changes-under-way`; only `flow-check`, `change-loop-compozy`,
`stage-models-spend` and `version-pin` read the CLI's JSON, the others import its functions or name the
file; `panel.test.tsx` reads no flow fixture and draws no stage name):

| Test or reader | Pins | Fate |
|---|---|---|
| `flow-check.test.mjs:1297` | the report's top-level keys | unchanged: no top-level key is added |
| `flow-check.test.mjs:1300` | the CLI's JSON equals `computeFlow`'s report (`liveReport`) | changed (4.3): equals `inLanguage(liveReport(root), flow, 'pt-BR')`; invariant: the CLI prints the computed report and only the language fields beside it |
| `flow-check.test.mjs:1301` | a stage's keys, `['n', 'id', 'title', ... 'reason']` | changed (4.3): `titleText` and `reasonText` appended |
| `flow-check.test.mjs:1302` | `next`'s keys | changed (4.3): `reasonText` appended |
| `flow-check.test.mjs:1285-1288`, `:1477-1516`, `:1568-1571`, `:1623-1625` | the JSON's `version`, `error`, `schema` | unchanged |
| `flow-check.test.mjs:1423-1447` | the message table's keys in both languages | unchanged (no code added) |
| `change-loop-compozy.test.mjs:2026` | one stage's `state` from the CLI's JSON | unchanged |
| `stage-models-spend.test.mjs:145` | `flowCheck.main(['feat', '--json'])` | unchanged (reads no stage key list); in 4.3's check |
| `change-loop.mjs`, `project-loop.mjs`, `roadmap-loop.mjs` (readers of `computeFlow`) | the report's fields | unchanged: the fields are added on the CLI path only |
| `plugins/openspec/README.md:24`, `docs/openspec-flow.md` (the `--json` sentence), `docs/adr/0042-coordination-panels.md` | no field list | no edit needed; the ADR's decision 3 gains one sentence (the coordinator's) |
| `plugins/panel/hooks/fixtures/flow.ts` | `FLOW_STDOUT` and `FLOW_NOT_APPLICABLE_STDOUT`, one English capture each | changed (4.3): four captures, each change taken twice back to back, `FLOW_STDOUT` and `FLOW_NOT_APPLICABLE_STDOUT` with `--lang pt-BR`, `FLOW_STDOUT_EN` and `FLOW_NOT_APPLICABLE_STDOUT_EN` with `--lang en`, roots rewritten to `/w/<name>` |
| `model.ts#parseFlow`, `types/index.d.ts` | the parsed stage's `title`, `reason`, `next.reason` | changed (4.3): `parseFlow` folds, the parsed `title` and `reason` (and `next.reason`) being `titleText` and `reasonText` when present, else the old fields; `PanelsFlowStage` and `PanelsFlow.next` gain no field |
| `model.test.tsx:112-122` (parseFlow reads version 1) | today's capture: `title: 'Proposal'`, `attempt: 8` and the rest | changed (4.3): on the recaptured pt-BR `FLOW_STDOUT` the title is `Proposta` and the proposal's attempt is whatever the recapture holds, read from the fixture's own JSON (`JSON.parse(FLOW_STDOUT).stages[4].attempt`), not a literal; invariant: parseFlow keeps every field of a version-1 stage; layer `model.ts`; suite `plugin test plugins/panel` |
| `model.test.tsx:128-131` (a not-applicable stage with its reason) | the English reason `the change was already past the proposal when this stage arrived` | changed (4.3): on `FLOW_NOT_APPLICABLE_STDOUT` (pt-BR) the reason is the fixture's own `reasonText` of that stage; one new case on `FLOW_NOT_APPLICABLE_STDOUT_EN` keeps the English sentence; one new case on an answer with `titleText` and `reasonText` removed proves the fallback to `title` and `reason`; same invariant, layer and suite |
| `screens.test.tsx`: the 13 cases whose pt-BR text changes, all on `FLOW_NOT_APPLICABLE_STDOUT` (pt-BR) through `changeView` and `flowWith`, whose default base it is: `:554-564` (Now box, `:560`), `:591-609` (the stage rows, `:593-607`), `:618-628` (`:620`, `:624-627`), `:630-635` (`:633-634`), `:645-648` (`:647`), `:702-714` (`:705-707`, `:711`), `:725-733` pt part (`:728-730`), `:735-743` (`:739-741`), `:745-750` (`:748`), `:799-803` (`:802`), `:876-881` pt part (`:878`), `:970-976` (`:972`), `:978-988` (`:982`, `:984`, `:985-986`) | English stage names, the English not-applicable reason, English agent labels and the English next reason on a pt-BR panel | changed (4.3), each expecting the capture's own pt-BR text: stage titles `Abrir a change`, `Requisitos · grill`, `Mock-up de tela`, `Decisões e ADRs`, `Proposta`, `Specs`, `Design`, `Tarefas`, `Revisão do plano`, `Aprovação do dono`, `Implementação`, `Demonstração`, `Revisão de código`, `Entrega`, `Retro e arquivo` (`lineOf(..., 'Implementação')`, `'Mock-up de tela'`, `'Entrega'`, `'Revisão de código'`); the not-applicable fact and the next reason the capture's `reasonText`; the Now box `Depois: demonstração, revisão de código e entrega.`; agent labels `implementação`, `revisão do plano`, `tarefas`, `decisões e ADRs`, `mock-up de tela`, `requisitos`; `:645-648`'s absence check names `Testes unitários` and `Testes E2E`, so it stays a real check; invariant: the change panel and the stage detail draw the stage names, reasons and agent labels of the panel's language; layer the builders `changeRows`, `stageRows`; suite `plugin test plugins/panel` |
| `screens.test.tsx`: the English renders whose text does not change, moved to `FLOW_NOT_APPLICABLE_STDOUT_EN` for that render (21 cases, plus the English parts of the two mixed cases `:725-733` and `:876-881` counted above): `:505-510`, `:512-527`, `:529-532`, `:548-552`, `:566-575` (`:567-572`), `:577-584`, `:611-616`, `:637-643` (its pt part keeps the pt-BR capture; `Design` and `Specs` read the same in both languages), `:655-662`, `:694-700`, `:716-723`, `:725-733` EN part (`:732`), `:805-811`, `:820-826`, `:832-835`, `:837-843`, `:868-874`, `:876-881` EN part (`:880`), `:901-904`, `:914-917`, `:924-930`, `:944-952`, `:959-964` | an English render over the default (to be pt-BR) capture | changed (4.3) in their data only: each English render takes the `_EN` capture (through `changeView`'s new language argument), expectations unchanged; invariant: the change panel and the stage detail draw the stage names, reasons and agent labels of the panel's language; layer the builders `changeRows`, `stageRows`; suite `plugin test plugins/panel` |
| `screens.test.tsx`: the 34 other cases (13 + 21 + 34 = all 68 that reach a capture or `parseFlow`'s output): `:534-541`, `:543-546`, `:586-589`, `:650-653` (titles by ids, no flow), `:666-672`, `:674-679`, `:681-685` (`unreadView`, no flow), `:687-692`, `:752-754`, `:756-760`, `:762-766`, `:768-773`, `:775-790`, `:792-797`, `:813-818`, `:828-830`, `:845-847`, `:854-857`, `:859-862`, `:883-899`, `:906-912`, `:919-922`, `:932-937`, `:939-942`, `:954-957`, `:966-968`, `:990-993`, `:995-1000` (`Specs` the same in both), `:1002-1007`, `:1009-1015`, `:1017-1019`, `:1021-1024`, `:1026-1032` (its own empty next reason), `:1034-1036` | pt-BR text that holds no stage title, reason or agent label, or none drawn | unchanged |
| `model.test.tsx:134-136`, `:138-140` | `parseFlow` on literal strings | unchanged |
| `panel.test.tsx` | reads no flow fixture and feeds no flow-check answer (`:364`, `:906` only check that it does not run) | unchanged |
| `plugins/openspec/hooks/version-pin.test.mjs:169-172` (`readoutJson`), `:186-199`, `:295-297` (`json.next.stage`, `reasonCode`, `params`), `:375` (the last two top-level keys) | the CLI's JSON | unchanged: no top-level key is added and the fields they read stay |
| `scripts/test-map.json` | `flow-check.mjs`'s `files` and `direct` entries | unchanged: no file moves; `flow-check.test.mjs` is already its direct test |

### D-20 The document screen (tasks 5.1, 5.2)

Coordinator decision, 2026-11-29: the host draws a `file://` Link as plain text on the desktop, so a press
on a document's name (the change panel's Documents, D-8 #14; the stage detail's file, D-9 #14) opens the
second pane `devkit-panel-detail` (`focus`, `closeOnEscape`) on a `document` subject (D-5), the same on the
terminal surface. The file is `<root>/openspec/changes/<id>/<file>` of the change shown, `<root>` from its
state answer (D-4); it is read once, at the press (`$.fs.read`), and nowhere else: no refresh, timer or
render reads it again, and the text is dropped when the pane closes. No `file://` href is drawn anywhere.

| # | Element | Source | pt-BR | en |
|---|---|---|---|---|
| 1 | Back link, hint | `change.id`; press: from the change panel closes the second pane (back to the change panel), from the stage detail shows the stage detail again | `‹ <id>`, `Esc fecha` | `‹ <id>`, `Esc closes` |
| 2 | Title | the document's label (D-8 #14's names, or the stage file's name) | `Requisitos`, `Decisões`, `Proposta`, `Design`, `Tarefas` | `Requirements`, `Decisions`, `Proposal`, `Design`, `Tasks` |
| 3 | Body | the file's first 400 lines and at most its first 90,000 characters, whichever comes first (the host draws 100,000 characters in one drawing in all, so the body leaves room for the title, the footer and the cut line), drawn with the Markdown element; a final newline ends the last line and starts no other, so a file of 400 lines ending in a newline is 400 lines; every control character but tab and newline is dropped (the Markdown element takes only those; a carriage return is one) | the file's words | the file's words |
| 4 | Cut line | when the body was cut, by lines or by characters | `… continua em <path>` | `… continues in <path>` |
| 5 | Unreadable | the read failed (no file, a refusal) | `Não foi possível ler <path>.` | `Could not read <path>.` |
| 6 | Footer | the file's path, as text | `<path>` | `<path>` |

The second pane's title is `<id> · <label>`. A press on a document from the stage detail replaces the
detail (the subject's `from` is `stage`); its back link returns to the stage detail. From the change
panel (`from: 'change'`) the back link closes the pane. Esc closes the pane in both cases.

### D-21 The merge of `e1a8a7b7`: a change another roadmap lists (tasks 5.6, 5.7)

**What the base brought** (`round-29-link-and-criteria-fixes` D-5, `git diff 1ec70d1e e1a8a7b7 --
plugins/openspec/hooks/roadmap-loop.mjs`): with `wheres === 'board'` (only `status` passes it),
`collectRoadmap` reads, for each unfinished change another roadmap lists that is open in this clone, its
action and that roadmap's run file, and returns `heldBy`, `otherActions` and `otherRuns`; the text board
prints such a change in `stateRow`'s block (owner, running or blocked) with the text `status-roadmap-row`
(`{where} · roadmap {name}` / `{where} · do roadmap {name}`), instead of an "outside the roadmap" row. A change
whose action does not read, or is the previous script, stays outside.

**How it joins this change.** `boardPlaces` carries that rule (its loop over the unfinished changes): such a
change gets the block and text above and **no JSON group** on this roadmap's board, since the board of the
roadmap that lists it places it once among its own lines. So the text-to-JSON direction of D-2 does not
hold for those rows: a row in the text's "Under way", "Waiting for you" or "Blocked" block may be in no
group of the same roadmap's JSON. `collectRoadmap` returns both sides' fields (`heldBy`, `otherActions`,
`otherRuns` from the base, `archivedOn` from D-1). The base's reads run only with `wheres === 'board'`;
`status --board` passes `wheres: 'none'` (D-18), so it makes none of them.

**T-22** (in `roadmap-board.test.mjs`, written with the merge, one test per side of the joined rule): (1)
`boardPlaces` files such a change in its state's text block with no group; (2) the text board prints it in
that block naming the roadmap, and `boardPlaces` agrees with it; (3) the pt-BR text reads `do roadmap`; (4)
this roadmap's JSON board holds no such change and its own lines as before (a guard of the branch's side,
passing on it); (5) one whose action does not read stays outside the text board and in no group (a guard of
the base's side, passing on it); (6) through the command, `status` prints the `alpha` change in its
block naming `alpha`, and `status --board` files it only in `alpha`'s groups.

**The `heldBy` loop survives a change it cannot read** (coordinator decision of 2026-11-29, AC-18). The
base's loop catches only `LoopUsageError` from `nextAction`; a change a named roadmap lists that is open in a
worktree whose branch is not its id makes `collectFlow` throw `FlowUsageError` (`no change named <id>,
active or archived`, `flow-check.mjs:307`), and `roadmap-loop.mjs status` exits 3 on this repository today
(`compozy-driver-gaps`, listed by `compozy`, open on `compozy-driver-gaps-mac-proof`). The loop now also
catches `FlowUsageError` (imported from `flow-check.mjs`, as `conduct-check.mjs` imports it), which leaves the
action `null`: the change is then not in `heldBy` and takes the base's existing branch for an action that
does not read, a row of the "Outside the roadmap" block (`Fora do roadmap (o roadmap não toca)` /
`Outside the roadmap (the roadmap does not touch them)`) reading `fora do roadmap: <where>` / `not on the
roadmap: <where>`, `<where>` being `whereOf`'s text in its own worktree (`whereFor` already turns a failure of
it into an empty text), and no JSON group on this board. Only the two usage errors are caught, the ones that
mean "this change cannot be read here"; any other error (a bug, a broken file system) still stops the
command, as everywhere else in the loop. `status --board` does not run the loop (D-18) and is unchanged by
the fix: it exits 0 before and after it. With such a worktree its board of the roadmap that lists the change
shows it under `groups.stuck` with the reason "its folder is on a branch with another name" (the board's
existing rule; on this repository `compozy-driver-gaps` and `helper-conductor`), and every other board is as
without the worktree.

### D-15 Tests

Esc is the host's: the test engine's `$.ui` offers render, scroll, focus, press, input, select and mount,
and no `$.ui.close` that raises a person's close, so `closeOnEscape` is asserted as an option of
`$.ui.open`, and the back links (`‹ <id>` of the stage detail and of the document screen) are tested by
their press: the stage detail's clears the subject and closes the pane; the document screen's closes the
pane when the document came from the change panel and shows the stage detail again when it came from the
stage detail (D-20 #1). The `ui.close` hook, for a close the person
raises, is not simulated.

The document screen's cases (D-20, task 5.1): each of the five documents opens from the change panel with
its text drawn with the Markdown element, and the stage file from the stage detail, replacing it, with
its back link returning to the detail; a file of 400 lines or fewer has no cut line, one of 401 lines is
cut at 400 with `… continua em <path>` / `… continues in <path>`; an unreadable file draws its one line
with the path; no `fs.read` of a document happens without its press, on a refresh or on a timer tick; the
read path is under the shown change's `root` (a pressed change in another worktree too); no tree on the
desktop or the terminal surface holds a `file://` href; the stage detail's specs folder has no press. The `register.tsx` cases that need a change panel drawn (D-6's first panel, the
press on a line, "› Roadmap") are task 5.1's, not 4.1's: phase 4 tests the three screens as builders in
`screens.test.tsx`, the help panel's second pane opened from the roadmap panel, and the band reading
`change` or `own`.

Test first: each phase's test task lands its tests failing on the code as the phase finds it, the red run
saved to `openspec/changes/coordination-panels/proof/red-<phase>.txt` (the `plugin test` output for
`.test.tsx`, `node scripts/test-suite.mjs <file>` for `.test.mjs`). One test per guard, negatives
included. Node tests (new `plugins/openspec/hooks/roadmap-board.test.mjs`, suite `roadmap-board`, layer
the pure `boardPlaces`/`boardJsonOf` and the command `RL.main(['status', '--board', ...])` on
`roundRepo` repositories of `test-fixtures.mjs`, on the fake git of `scripts/git-fake.mjs` by default since the stack
(`fakeGitFile()`) and on real git with `DEVKIT_SUITE_GIT=real`; worlds from `world` and, in `roadmap-loop-fixtures.mjs`, `sessionWorld`):

- T-1 a line under way in `groups.inProgress`, T-2 a held-place and a held-load change in `groups.ready`,
  T-3 a held-after change in `groups.waiting` with its dependency, T-4 a ready line, T-5 a waiting line
  with `waitsFor` and with a `<roadmap>/<id>` token, T-6 a blocked change and an unresolved line in
  `groups.stuck` with their reasons, T-7 archived and archived-unticked lines: their ids in
  `groups.archived`, newest date first, ties reverse file order, and the top-level `archived` their count
  (a number, never a list), the roadmap object's keys exactly `name`, `file`, `archived`, `total`,
  `places`, `rounds`, `groups` and `groups`' keys exactly the five, T-8 ticked,
  previous and off-roadmap changes in no group; T-9 parity on the same world (non-session, session mode
  with the waiting `waits-turn` line, machines listed): every id's text block matches its group as the
  spec says, and `boardOf`'s text equals the text before the refactor (a golden string taken from the
  base); T-10 `places` from a run file and `null` without one (two roadmaps, `default` first); T-11 a
  round heading with no line, from the `rounds` argument (`listRoadmaps`' parsed rounds), listed in file
  order with `total` 0 and `delivered` 0, a duplicate id counted only in its first round, and `label`
  from `roundLabelOf` or the title when it gives `null`; T-12 a remote line's `machine`; T-13 `phases`; T-14
  `invalid` files (printed as their paths, `listRoadmaps`' `{ file, why }` reduced to `file`, sorted; the
  `why` is not printed, since the pane draws only that the file is invalid); T-15 no roadmap file: `roadmaps` empty, exit 0; T-16 `--board --json` exit 3;
  T-17 nothing written (`git status`, run files, worktrees); T-18 `version` 1 (and T-10 to T-14 run
  also on a world shaped as the merged tree: a default roadmap of 74 lines, 69 archived, 4 ticked but not
  archived and 1 unticked, and named roadmaps holding the open lines); T-18b the shared reads of D-18 (the injected `gh`'s
  calls: two roadmaps make the calls one makes, three ask for the archive listing as often as one, both in
  the tree with 1.6b; and `collectRoadmap` with neither `shared` nor `phases` makes the calls and returns the
  facts it did before, the third case, task 1.6d); T-19 `withDates` false
  leaves the facts as before, true adds `archivedOn`; T-20 the fixture contract (D-1): every key path of `fixtures/board.ts` (`version`, `roadmaps[].name`,
  `.file`, `.archived`, `.total`, `.places`, `.rounds[].label`/`.title`/`.delivered`/`.total`,
  `.groups.inProgress[].id`/`.machine`/`.phases`, `.groups.ready[].id`, `.groups.waiting[].id`/`.waitsFor`,
  `.groups.stuck[].id`/`.reason`, `.groups.archived[]`, `invalid[]`) is one `boardJsonOf` prints, and the
  reverse, each with the same JSON type; T-21 the docs
  follow (the config's ADR entry, ADR 0017's `Amended by` line, the guide's `status --board` sentence).
- Panel tests, under `plugin test plugins/panel`: `model.test.tsx` (pure: each parser with version 1, a
  version 2, broken JSON; `whoActs` for each of the five states and a missing entry; `stageCount` and
  `stageMarks` at the first, a middle and the last stage and with no `stages`; `actingCount` with an id
  on two boards; `inProgressSum`, `archivedSum` and `totalSum` each on one board, on the merged tree's
  six boards (the default with nothing in progress: the sums are not `0`) and with an id in two boards'
  in-progress groups (counted once); `archivedCut` at 0, 20 and 21; `readPhases` on the real fixture, a
  file with no `Gate:`, a task before any heading, an empty text, a whitespace-only text, checkbox and
  `## N.` lines inside a fenced block (skipped), a tilde fence, an unclosed fence (the lines after it
  read), a fence closed by a longer run; `readProject` per key present and absent, an empty text, a
  non-YAML text, a quote that never closes, a mapping where a word is expected, a block scalar holding
  `driver: compozy`, a `#` comment after a value; `changeOfBranch` for a change
  folder, `main`, `HEAD`, a branch with no folder, `archive`; `inlineTitle`; the two label tables' keys
  equal and no value empty), `screens.test.tsx` (each screen's rows and text from the fixtures: every
  element of D-7 to D-11 and each conditional branch: a run file or none, an empty and a non-empty Stuck,
  an acting and a non-acting Now box, a line on another machine, a line with no `stages`, the first ready
  line, 20/21 archived, the strip of rounds (task 5.4: on the real board fixture's `default` 4 wagons, `17i`, `25d`,
  `20b`, `28j`, under the title `54 de 58 completas`, no wagon for a complete round, a round with no line
  neither a wagon nor counted in either number, a board whose every round with lines is complete drawing
  `Todas as rodadas completas.` / `Every round complete.` and no wagon, a board with no round and a board
  whose rounds all have no line each drawing neither title nor strip; the existing checks it changes,
  `panel.test.tsx:291` (`COUNT_LINES`, read by the tests at `:614` and `:773`), `:779`, `:853` and
  `screens.test.tsx:118`, `:180-191`, `:193-197` (lines at `b0f7134f`), are named with
  their new values, invariants and layers in task 5.4, the table below gets no row for them since phase 3
  wrote them), the count line's
  `Falta 1.` with one line left and `Faltam <n>.` otherwise, the Now box drawn once above the first board with every board's counts, the
  change panel's "› Roadmap" and the band's roadmap line with the sums on the merged tree's board fixture
  (each sum its own case), a change with no stage list, a not-applicable and a failed stage, the fold of the
  agents at three, a non-implementation current stage, a missing gate, both languages) and
  `panel.test.tsx` (through `register.tsx`: the pane, the band, the command, the tool, the refresh rule,
  the switches, read-only, the processes run and their argv, `/devkit-panel status` with each of
  `roadmap`, `change`, `stage` and `help`, with no word, with an unknown word and with no change read (each
  printing from the last read, running no process and switching nothing), a screen word before any read
  (the not-read line), the bare `status` while the second pane shows the stage detail (the main pane's
  screen); the per-change state reads (one `state --change <id>` process per in-progress id of the board
  fixture, none for a line with a `machine`, each id once when it is on two boards, the shown change read
  once when it is also in progress, never more than 4 processes at once, none before the board lands and
  none when the board read fails, and no argv anywhere that is `state` without `--change`); a board read
  past its time limit and one failed state read: each keeps its last good answer drawn under its error
  line, the other reads' answers stay, an in-progress line whose state was never read keeps its line with
  no dots, no count and no who-acts text, and with no earlier answer only the line is drawn; the acting
  count with a stuck line and with an in-progress line never read, and the Now box's first waiting change
  by D-13's order: a stuck line on `default` before an in-progress one on a named board, an in-progress
  line before a stuck line on the same board, each with its own reason; the session's change with the
  roadmap panel shown: its state and `tasks.md` read on every refresh into `own`, no `flow-check`, no
  `proposal.md`, the band's counts drawn from `own`; a pressed change that differs: its `flow-check`,
  `tasks.md` and `proposal.md` read into `change` while shown, `own` read beside it, and no longer read
  after "› Roadmap"; a failed `own` read: the band's line without the phase and task part; and no step-3
  read for a session on no change's branch with the roadmap panel shown; the shown change's reads in D-4's
  order: its state read first, flow-check and the two file reads only after it lands and in its `root`,
  none when it fails, times out or gives `root: null`, the failed-read line and no stage rows then).

**Tests that pin the rules this change touches, and what happens to each:**

| Test | Pins | Fate |
|---|---|---|
| `plugins/panel/hooks/panel.test.tsx` (101 tests; line numbers at `e8caf4fa`), `AC-1 conducted-change-on-top` (`:517-522`, `:524`, `:567`, `:588`), `AC-7 no-conducted-change` with `AC-6 other-changes-collapsed` (`:540`), `AC-6 other-changes-collapsed` (`:1102`, `:1155`, `:1156`), `AC-17 sections-say-what-they-are` (`:1846`, `:1858`, `:1867`) | the conducted change found from the transcript and the children, the other changes folded under it | retired (task 1.5): no conducted change exists in the new pane; the spec scenario "The panel finds the change of a run" is removed; the new first-panel rule is D-6's, tested in 5.1 |
| same file, `AC-2 phase-progress`, `AC-14 flow-steps-you-are-here` (`:379`, `:438`, `:452`, `:1587`), `AC-7 panel-order` (`:466`), `AC-3 pr-and-checks` (`:499-502`, `:1554`, `:1572`), `AC-4 delivery-items` (`:1509`, `:1537`, `:2080`), `AC-19 now-box` (`:2009`), `AC-20 pending-list` (`:2036`, `:2056`), `AC-21 step-detail` (`:1485`) | the ten steps of `steps.ts`, `deliver-check`'s items, PR and checks, the pending list | retired (task 1.5); the new stage rows, Now box and stage detail are tested in `screens.test.tsx` (tasks 3.1, 4.1) |
| same file, `AC-12 looks-like-app-panel` with `AC-21 step-detail` (`:2093`) | the bar is one row of two Boxes at 24, 38, 80 and 140 columns, no glyph | changed (task 4.1): the same invariant on the stage detail's bar |
| same file, `AC-5 child-sessions-with-icons` (`:618`, `:1029`, `:1030`, `:1052`, `:1053`, `:1070`, `:1071`, `:1073`, `:1158`, `:1194`, `:1207`, `:1217`, `:1238`, `:1260`, `:1272`), `D9` (`:1082`) | `list_sessions` and `open_session_in` | retired (task 1.5); task 5.1 asserts no tool call at all |
| same file, `AC-8 buttons-visibly-fill` (`:1323`, `:1324`, `:1325`, `:1327`, `:1344`, `:1360`, `:1376`, `:1409`), `AC-18 owner-run-actor` (`:1787`, `:2120`, `:2134`) | the owner buttons filling the prompt (`commands.ts`), `owner-run` reading as the owner acting | retired (task 1.5); the spec scenario "The panel's buttons" is removed; task 5.1 asserts no fill and no old button label; who acts comes from the state (`whoActs`, task 2.2) |
| same file, `AC-15 summary-and-documents` (`:1603`, `:1744`, `:1761`, `:2144`) | the summary, the document pane with tabs, sections and chips | retired (task 1.5); kept invariants re-tested in 4.1 and 5.1: the summary from the proposal; a document opens on a press in the second pane, no `file://` Link (D-20) |
| same file, `AC-16 detail-pane` (`:1438`, `:1463`, `:1641`, `:1667`, `:1693`, `:1712`, `:2171`) | the second pane's subjects, copy, scroll, the amber callout | changed (tasks 4.1, 5.1): kept, the second pane opens only on a press with `focus` and `closeOnEscape`, no refresh, tick or render opens it, its close clears the subject; copy, scroll and the callout go |
| same file, `AC-9 band-shows-conducted-change` `:1805` | the band reads the conducted change's glyph, id, step, what is left and who acts, with `Abrir painel`, then `Fechar painel` | changed (tasks 3.1, 5.1): the band's change line is the session branch's change (D-11 #1), and its button only opens (`Abrir painel` after each press, the spec's "The button") |
| same file, `AC-9 band-shows-conducted-change` `:1830` | with no conducted change the band is the count of open changes, then none; English too | changed (task 3.1): the roadmap line with the sums of D-13, and the before-any-read line, in both languages |
| same file, `AC-9 band-shows-conducted-change` `:1881` | the band and the pill in English | changed (task 3.1): the new band line in English |
| same file, `D4` (`:841`, `:963`, `:981`, `:995`), `D4, D6` (`:823`) | the opt-in, a failed worktree list, no checker installed, a checker below 0.10.0 | changed (task 1.5): outside a devkit project and another schema, one line and no process (kept); no scripts folder, one line; the worktree list and the version floor go (the pane lists no worktree; an old devkit-openspec is the board's usage-error line) |
| same file, `D5` (`:649`, `:679`, `:717`, `:743`, `:769`, `:812`, `:856`, `:879`, `:905`, `:933`) | the old refresh: light and full triggers, 60 s tick, session-start read, three runs at once, the pause, the in-flight header, a failed run keeping its last good row | changed (task 1.5): the rule of D-12 (open, Refresh, turn end and 5-minute tick while open, no session-start read, one read at a time); kept, the 15-minute pause after a rate-limit line, `Atualizando…` with the last read drawn, and a failed or timed-out read keeping its last good answer (D-4) |
| same file, `AC-11 read-only-kept` (`:2187`), `AC-12 looks-like-app-panel` (`:1899`, `:1946`, `:1970`, `:1983`) | only two app tools called, nothing submitted; rows within the pane's width, no rule element, spacing dividers | changed (tasks 1.5, 5.1, 3.1): stricter, no tool call at all and no `prompt.*`; the layout invariants re-targeted on the new rows |
| same file, the band passes to the engine outside a devkit project (`:2220`) | the engine's band | kept (task 1.5) |
| same file, the band passes to the engine under a survey and before any refresh (`:2232`) | the engine's band before a read | changed (task 1.5): under a survey it still passes; before any read the band draws the `◐ devkit` line with its button (D-11) |
| same file, `/devkit-panel` toggles and `status` prints with `via` (`:2256`), `status` outside a devkit project (`:2280`), the status tool after a refresh (`:2288`) | the command and the tool | changed (task 5.1): the toggle and the one line kept; `status` and the tool print the last read with no `via` and run nothing |
| `plugins/panel/hooks/report.test.tsx` (69 tests: `AC-1` to `AC-8`, `AC-14`, `AC-15`, `AC-17` to `AC-20`, `D5`, `D7 view-4`, `D9`, `D13`, `2.1`, `uiText` and four unnamed cases, all on pure functions) | pure functions of the old modules | unchanged: it never goes through `register.tsx`, the modules stay on disk, and the moved helpers are re-exported (same functions); it is deleted with them by `coordination-cleanup` |
| `scripts/check.py` `check_panel_parity` | `grammar.ts`'s copies | unchanged and passing: `grammar.ts` is not edited, and `phases.ts` imports its expressions |
| `plugins/openspec/hooks/change-loop-compozy.test.mjs` (`userConfig.language` equality; the `/conduct` scan) | the manifest's `language` option; no line names `/conduct` alone | passing: `userConfig` is not edited; no new file names `/conduct` |
| `deliver-check-archive-summary.test.mjs:954`, `deliver-check-cli.test.mjs:635`, `test-suite.test.mjs:190` and `:863` | fixture paths, the old order phrases, panel files outside the suite | passing: no new `.test.mjs` under `plugins/panel/`, no old-order phrase in a new file |
| `roadmap-loop.test.mjs`, `roadmap-loop-followups.test.mjs` (AC-15 status, `:820`; `:822` stacked), `roadmap-loop-upfront-board.test.mjs`, `roadmap-named.test.mjs`, `stage-models-roadmap.test.mjs`, `project-loop-documents.test.mjs:292-295` (`:295-298` stacked), `project-loop-rounds.test.mjs:115` (`:118` stacked) | the text board's rows and `status --json` | unchanged and passing: D-2 keeps the text byte-identical, T-9 adds the golden check |
| `guard.test.mjs:2276` `multi-roadmaps D-14 config` | the ADRs line **ends** with the multi-roadmaps entry (`\)$`) | changed (task 5.3): its invariant becomes "the ADRs line holds the multi-roadmaps entry", the anchor `\)$` becomes `[;)]`; layer config text; suite guard |
| `change-loop-remote-state.test.mjs:1699` `change-state ADR 0017` | ADR 0017's header lines and its config entry | passing: one `Amended by` line is added; the pinned lines and the unanchored entry stay |
| the `roadmap-loop.mjs` usage text | no test pins it (`git grep` at the base) | the `status` part gains `[--board]` |

**The first panel and the cases written before it** (task 5.1). Task 5.2 makes a session on a change's
branch open on that change's panel (D-6), so the `panel.test.tsx` cases phases 3 and 4 wrote on such a
branch were read again, all 65 `test(` of the file by their branch setup at `b0f7134f`; `screens.test.tsx`
builds rows without `register.tsx` and is not affected. The harness's `process.run` gains a
`flow-check.mjs` answer from `fixtures/flow.ts` (it refuses it today, `:153-170`) and `onFeat` a
`proposal.md`. Layer `register.tsx` through the mod harness; suite `plugin test plugins/panel`.

| Case | Fate under the change panel first |
|---|---|
| `:906` "D-4 step 3 the session's change behind the roadmap panel" | changed: presses "› Roadmap" before its refresh and checks the reads after the press (state and `tasks.md` of `feat`, no `flow-check.mjs`, no `proposal.md`); it is 5.1's "switched to the roadmap panel" case; invariant: behind the roadmap panel the session's change gets its state and `tasks.md` only |
| `:923` "D-4 step 1 the session's change is read with the board…" | changed: its check at `:936` reads `/devkit-panel status roadmap`; invariant: the session's change is read with the board and once when also in progress |
| `:889`, `:898` "D-11 #1 a session on a change's branch…", "…in English" | unchanged: the band reads `change`, the same line |
| `:939` "D-4 the session's change and the board share the cap of 4…" | unchanged: the shown change's flow-check runs after its state, under the same cap |
| `:954` "D-11 #1 a state answer with no root…" | unchanged: no root, no step-3 read on either panel |
| `:964`, `:978` "D-11 #1 a failed state read of the session's change…" | unchanged: the band line is the same with the change panel shown |
| `:987`, `:997`, `:1007` "D-11 #2 …" (no folder, a non-zero exit, a failed read) | unchanged: no change panel |
| the other 54 cases | unchanged: the session is on `main` |

A case the table missed follows one rule: on a change's branch the pane opens on that change's panel; a
case that checks the roadmap panel's lines or reads presses "› Roadmap" first or reads
`/devkit-panel status roadmap`; one that checks only the band, or reads both panels make, stays.

Texts phase 5 changes and what pins them (searched at `b0f7134f`): the command's `argumentHint` and the
tool's description are pinned by no test (`panel.test.tsx:348` checks only the registered names
`/devkit-panel` and `tool:status`); the `/devkit-panel status` text form is pinned by `:1039` and `:1049`,
both on `main` (the roadmap panel), unchanged; `plugins/panel/README.md`, the panel section of
`docs/openspec-flow.md`, the `devkit-panel` row of `README.md` and the `panel` row of `docs/conventions.md`
are pinned by no `*.test.mjs` sentence (`test-suite.test.mjs:863` names the README's path only, for the
selection rule).

**The checks of a `file://` link or a `link` field** (task 5.1), every one found by searching
`screens.test.tsx`, `panel.test.tsx` and `model.test.tsx` for `file://`, `link`, `href` and `Link`, at
`ca5c15cf` and in the working tree (line numbers of the working tree, HEAD's in brackets). Invariant: a
document is opened by a press, never by a link (D-20); layer the builders `change-panel.ts`,
`stage-detail.ts` (in `screens.test.tsx`) or `register.tsx` through the mod harness (in `panel.test.tsx`);
suite `plugin test plugins/panel`.

| Case | Fate |
|---|---|
| `screens.test.tsx:547-549` [`:517`], the helper `docLineOf` | changed: finds a document line by its press (`action.kind === 'document'`), not by a `link` |
| `screens.test.tsx:858` [`:826`] "D-8 #14 the documents whose stage has a result are file:// links…", checks `:862-863` [`:830-831`] | changed, renamed for presses: each document line carries the press `{ kind: 'document', file, from: 'change' }` (`requirements.md`, `tasks.md`, …) and no `link` |
| `screens.test.tsx:1013` [`:981`] "D-9 #14 the implementation stage's file is tasks.md, a file:// link…", check `:1016` [`:984`] | changed, renamed: `Tarefas` carries `{ kind: 'document', file: 'tasks.md', from: 'stage' }` and no `link` |
| `screens.test.tsx:1032` [`:1000`] "D-9 another stage: its place, title, who, the stage results' next reason and its file…", check `:1041` [`:1009`] | changed: `Revisão de código` carries `{ kind: 'document', file: 'review.md', from: 'stage' }` and no `link` |
| `screens.test.tsx:1058` [`:1026`] "D-9 #14 the specs stage's file is the specs folder", check `:1062` [`:1030`] | changed: the line is the folder's path as text (`<root>/openspec/changes/<id>/specs`), with no press and no `link` |
| `panel.test.tsx:1659` (working tree only, a 5.1 case) "D-8 #14 the change panel's documents are file:// Links…" | changed before it is committed: the documents are presses that open the document screen, and no drawn tree holds a Link with a `file://` href |
| `panel.test.tsx:266-272` [`:261`], the helper `leaves` (a Link's label) | unchanged: a generic reader of drawn text; with no Link drawn it reads none |
| the help, back and "› Roadmap" presses (`screens.test.tsx:384`, `:878-879`, `:891`, `:903`, `:922`, `:1084`; `panel.test.tsx:12`, `:1639`) and the help panel's `link do Jira` / `Jira link` texts (`screens.test.tsx:1113-1139`) | unchanged: no document link |
| `model.test.tsx` | none found |

| `screens.test.tsx:1063` "D-9 #14 D-20 the specs stage's file is the specs folder's path as text…", its `between` check `:1066` | changed (task 5.2, as built): the section under `Arquivo desta etapa` is `[<root>/openspec/changes/<id>/specs]`, the folder's path, not `Specs` |

The document screen's own drawing (task 5.1, as built): `panel.test.tsx:1794` "D-20 a document's carriage
returns and other control characters are dropped: the Markdown element takes tab and newline alone"
(invariant: the body holds no control character but tab and newline; layer `document-screen.ts` through
`register.tsx`; suite `plugin test plugins/panel`), and the cut at 90,000 characters (`BODY_CHARS`,
`document-screen.ts:17`; `panel.test.tsx:1778` `BODY_LIMIT`).

A case the list missed: a check of a `file://` address or of a `link` field on a document's line becomes a
check of its `document` press (and of no `link`); the specs folder's line is text with no press.

**The merge of `e1a8a7b7`** (tasks 5.6, 5.7; D-21). T-22's six tests in `roadmap-board.test.mjs` (layer
`boardPlaces`, `boardRows` and `status` / `status --board` through `RL.main`; suite `roadmap-board`), one per
side of the joined rule as D-21 lists them. `guard.test.mjs:2277` "multi-roadmaps D-14 config…": the base's
form pinned the line's end with round-29's entry (`\)$`); merged, it says the line **holds** the
multi-roadmaps entry and then the round-29 entry, which a later entry may follow (`[;)]`); invariant: the
config's ADRs line holds both entries in that order; layer config text; suite guard. `roadmap-board.test.mjs`
T-21 "the config's ADRs line ends with the coordination-panels entry" holds: `openspec/config.yaml`'s `ADRs:`
line ends with ADR 0040's entry and then this change's. Task 5.7's test (D-21, AC-18), in
`roadmap-board.test.mjs` on a `roundRepo` repository (fake git by default, real with `DEVKIT_SUITE_GIT=real`) with a worktree whose branch is not its change's id and
that change listed by a named roadmap: `status` exits 0 with every board and that change's row under
"Outside the roadmap" (it exits 3 with the usage error before the catch), and `status --board` exits 0 and prints
the same boards before and after the fix (a guard of `wheres: 'none'`, passing on both), the listing
roadmap's board showing the change under stuck with "its folder is on a branch with another name" and every
other board, the `version`, `invalid` and the roadmap names as without the worktree; invariant:
the text board survives a change it cannot read; layer `collectRoadmap` through `RL.main`; suite
`roadmap-board`. The guard's other side, an error that is neither usage error still stopping the
command, gets its own case under the one-test-per-guard rule, task 5.7b: an injected `openspec` that throws
a `TypeError` on a repository where the `heldBy` loop is the only caller of `nextAction`, so the case proves
the loop rethrows (a guard of the tree, passing on it). No file is new, so `scripts/test-map.json` does not
change.

**The state entry on the board's rows** (tasks 5.7d, 5.7e; D-22). New in `roadmap-board.test.mjs`
(layer `boardJsonOf` and `status --board` through `RL.main`; suite `roadmap-board`): T-23 each in-progress
row of this clone carries `state`, equal (deep) to the `changes[0]` of `change-loop.mjs state --change <id>`
on the same `roundRepo` repository (fake git by default), run files and `--lang`, in both languages, whichever
roadmap's run file records the change (task 5.9c's cases); T-24 a row whose line has no
readable action carries `state: null`; T-25 a row open on another machine carries `state: null`; T-26
`stateEntries` calls `stateEntryOf`, the state command's output unchanged (its existing tests in
`change-loop-remote-state.test.mjs` and `change-state-stages.test.mjs` pass unchanged). The test worlds'
actions carry `script`, `root`, `branch` and `stages` so the entry's types match the composed fixture's real
one. Changed, each with its invariant (an in-progress row's keys: `id`, `machine`, `phases`, `state`), layer
and suite: T-1 (`:89`; `:98-101` stacked), T-12 pure (`:207-210`; `:218-222` stacked: the local `aaa` row gains
its `agentAct` entry, `state: entryOf(f, 'aaa')`, and `bbb` and `ccc` on another machine `state: null`) and T-12
through the command (`:308`; `:327` stacked, its one row on another machine, `state: null`), the phases case
(`:323`; `:342`) and T-22 (`:573`; `:609`);
T-20's key paths (`:505`; `:535` stacked) gain `.roadmaps[].groups.inProgress[].state` and the entry's keys, and T-20 "every
object of fixtures/board.ts has exactly the keys boardJsonOf prints at its path" (`:520-527`; `:551-558` stacked) holds as it is
because every row carries the same four keys (its invariant: one key set per printed path). Unchanged: T-7's key lists (`:137`; `:149` stacked, the
roadmap object and `groups`), `:377` (`:396` stacked; no in-progress row). Other readers of the rows: `model.ts#parseBoard`
(task 5.7e), `docs/openspec-flow.md:412` and `plugins/panel/README.md:30-36` (the reads, task 5.7e), the
`status --board` sentence of `docs/openspec-flow.md` (pinned at its start only by T-21, `:681`; `:787-788` stacked, unchanged).

**The panel cases the entry changes** (task 5.7e). The pass is mechanical: every one of the 113 `test(` of
`panel.test.tsx`, each assertion that counts or lists process runs (`w.runs`, `nodeRuns`, `boardRuns`,
`stateRuns`, `stateIds`, `flowRuns`, `maxActive`, the shared helper `keptAfter`) or draws a board id's state,
its value computed under D-22: the board alone for board ids, `state --change` only for the session's change
and the change shown. 51 cases count runs: 38 through the named helpers, `:642` through `keptAfter` on its
one line, `:1599` through its own filters of `shown.runs` and `later.runs`, and eleven through other helpers
whose values hold under D-22 (`:445`-`:448` `noStatesWhen`, `stateRuns` empty; `:605` and `:608` `pausedBy`,
`boardRuns`; `:1551` the change-loop runs after a press, through `mark`; `:1582`-`:1585` `unreadShown`,
`flowRuns` empty); 8 more draw a board id's state. `model.test.tsx` and
`screens.test.tsx` were searched for `parseBoard` and `inProgress`. The harness's board answer fills the
`state` of each in-progress row whose `machine` is null from `w.state(id)` at the run (null when that answer
fails or is no version-1 state), and gives a row on another machine `state: null`. Layer `register.tsx`
through the mod harness, or `model.ts`; suite `plugin test plugins/panel`.

| Case | Assertion: old → new |
|---|---|
| `:358` "AC-12 on open the pane reads the branch, then runs the board, then the state of its one in-progress change…" | `:363` runs git, board, `state --change coordination-panels` → git, board; renamed |
| `:370` "AC-12 with the pack's language en every process the pane runs gets --lang en" | `:374` two node runs `[['--lang','en'],['--lang','en']]` → one `[['--lang','en']]` |
| `:387` "D-4 one state read per in-progress id of every board…" | retired (`:397` `['a','b','c']`); T-23 to T-25 pin the rows |
| `:408` "D-4 the state reads start only after the board lands" | retired (`:418` `['coordination-panels']`) |
| `:421` "D-4 never more than 4 processes at once: six in-progress ids…" | retired (`:428`, `:431`, `:432`) |
| `:450` "D-4 no argv on any trigger is state without --change, and none is offline" | `:463` `stateRuns` 8 → moved onto `onFeat`: 4 (`feat` once per trigger); `:464`, `:465` unchanged |
| `:599`, `:602` "AC-13 a rate-limit line in a state read's stdout / error…" | the rate-limit answer moves to the session's change's read (`onFeat`); the pause and its footer unchanged |
| `:614` "D-4 a board read past its time limit keeps the earlier boards and the earlier states…" | `:622` `stateRuns` 1 → 0; `:621` `boardRuns` 2 unchanged; the earlier states are the earlier board's entries |
| `:642` "D-4 a failed state read keeps that change's last good state…" and `:643` "…past its time limit…", through the helper `keptAfter` (`:630`) | the helper is re-targeted to the session's change: `onFeat`, `feat`'s read failing on the turn; `:639` `['a','b','a','b']` → `['feat','feat']`; the drawn line names `feat` and the band keeps its last good stage (D-11 #1). No other caller of `keptAfter` |
| `:645` "D-4 D-13 with no earlier answer a failed state read draws its line above that change's line…" | a board row with `state: null` draws without dots, count or who-acts text, and no error line |
| `:688`, `:696` "D-4 a state answer of version 2 / that names no change…" | moved to the session's change (`onFeat`) |
| `:712` "D-4 in English a failed and a timed-out state read each name their change" | moved to the session's change and a pressed change |
| `:946` "D-4 step 1 the session's change is read with the board…" | `:958` `['feat','a']` → `['feat']`; `:954` unchanged |
| `:962` "D-4 the session's change and the board share the cap of 4…" | `:970`, `:974` `maxActive` 4 → 2 (the board and `feat`); `:973` `['feat','a','b','c','d','e']` → `['feat']` |
| `:1010`, `:1020` "D-11 #2 …no state read for the branch", "…exits non-zero…" | `:1015`, `:1026` `['coordination-panels']` → `[]` |
| `:1516` "D-4 the session's change shown: its state read first…" | `:1523` `['feat','coordination-panels']` → `['feat']`; `:1524`, `:1529` unchanged |
| `:1587` "D-4 flow-check and proposal.md only for the change the change panel shows…" | `:1593` `['feat','a','b']` → `['feat']`; `:1594` unchanged |
| `:1599` "D-4 D-5 a pressed change that differs is read while shown…" | `:1609` `['coordination-panels','feat']` unchanged (the shown and the session's change); `:1621` after "› Roadmap" and Refresh `['coordination-panels','feat']` → `['feat']` |
| `:800`, `:815` "D-13 a stuck line and a line never read…", "…an in-progress line waiting for you comes before a stuck line" | unchanged through the harness's fill (the never-read line is a `state: null` row) |
| the other run-counting cases (`:321`, `:335`, `:348`, `:377`, `:400`, `:468`, `:492`, `:502`, `:529`, `:660`, `:826`, `:921`, `:1047`, `:1062`, `:1072`, `:1098`, `:1161`, `:1259`, `:1290`, `:1304`, `:1368`, `:1377`, `:1540`, `:1626`) | unchanged: their values hold under D-22 |
| the eleven of `:445`-`:448`, `:605`, `:608`, `:1551`, `:1582`-`:1585` | unchanged: their run counts hold under D-22 |
| the remaining 54 cases | unchanged: no run count and no board id's state |
| `model.test.tsx:62` "parseBoard reads version 1…" | the `panels` row includes the fixture's `state` entry |
| `model.test.tsx:69-71` (a row on another machine) | `[{ id: 's', machine: 'avell', phases: null }]` → with `state: null` |
| `model.test.tsx`, cases naming `stateIdsOf` | none: `model.ts#stateIdsOf` (`:141`, one caller `register.tsx:139`) is removed in 5.7e |
| `screens.test.tsx` (views built with `states` given) | unchanged |

Counts: 113 cases; 22 change their assertions or their setup (19 changed, 3 retired), 91 unchanged.

A case the lists missed: a case that counts or stubs `state --change` for a board id reads the row's `state`
from the board instead (through the harness's fill), and one that checks a per-id error line for a board
id checks a row drawn without dots and no error line.

**The stack of `git-seam-tests`** (task 5.9b). The suite's gates run on the fake git by default; this
change's own test files were also run once with `DEVKIT_SUITE_GIT=real` (`roadmap-board.test.mjs` and the
eight other files of its map: 1029 tests, 1029 pass in each mode; after task 5.9c the six files of its
Done command: 779 tests, 779 pass on the fake and with `DEVKIT_SUITE_GIT=real`). The stack is over:
`git-seam-tests` landed on main with train 33 (pull request 207, `1a1994d0`), and the branch merged that main
in `7c42e09b`, a clean merge that brought only release files (`.claude-plugin/marketplace.json`,
`CHANGELOG.md`, the CI pin of `docs/openspec-flow.md`, `openspec/trains/33.md` and two pack manifests'
versions).

**Captured files and the train's citation scan.** The train's join reads every file of the change for
citations of an ADR not yet numbered on main and refuses the head when it finds one: a simulated join
(`release-merge.mjs --merge <head>` in a detached worktree of origin/main, `proof/train-sim.txt`) refused this
change for a placeholder of another change's record inside `plugins/panel/hooks/fixtures/phases.ts`, whose
captured `tasks.md` text held four such placeholders; the implementer reworded them to the record's plain
name. A captured file is now searched for the `ADR [` placeholder form before it is committed (tasks 2.1,
4.3 and 5.7d's captures), and every citation of another change's record in this change's files is the
numbered one (`ADR 0041`, `docs/adr/0041-git-seam-tests.md`). No test of this change was edited by the
stack beyond `roadmap-board.test.mjs`'s `fakeGitFile()` line; the anchors above name both the plan-base and
the stacked lines.

**Producer-side key paths of the flow and state fixtures** (task 7.1, review round 1's test-coverage
finding). `fixtures/board.ts` is pinned to its producer by T-20; `fixtures/flow.ts` and `fixtures/state.ts`
get the same: in `plugins/openspec/hooks/flow-check.test.mjs`, every key path of each `fixtures/flow.ts`
capture (`titleText`, `reasonText`, `next.reasonText` included) is one `flow-check.mjs <id> --json` prints, and
the reverse, each with the same JSON type; in `plugins/openspec/hooks/change-state-stages.test.mjs`, the same
for `fixtures/state.ts` against `change-loop.mjs state --change <id>` (layer the CLIs' JSON; suites
`flow-check`, `change-state-stages`). Map edits: both test files are added to `files["plugins/panel/"]`
(`scripts/test-map.json:1484`), so a fixture edit runs them; `flow-check.test.mjs` is already
`flow-check.mjs`'s test.

**Map edits** (`scripts/test-map.json`, same commit as the test, task 1.2): `roadmap-board.test.mjs`
added to `files["plugins/openspec/hooks/roadmap-loop.mjs"]`, `direct["plugins/openspec/hooks/roadmap-loop.mjs"]`
and `files["plugins/panel/"]` (the fixture contract). No other script or test moves under a suite folder;
the panel's `.test.tsx` files are not in the suite.

### D-16 Documents

`plugins/panel/README.md` (rewritten for the five screens, the reads, the refresh rule, read-only and the
validator's calls line, and `/devkit-panel status [roadmap|change|stage|help]` with each word; the
catalog markers kept), `plugins/panel/types/index.d.ts`, the panel section of
`docs/openspec-flow.md` (`## The panel: devkit-panel`, `:400`) and its roadmap section (`status --board`),
the `devkit-panel` row of `README.md` and of `docs/conventions.md` (`docs/catalog.md` does not change:
it is generated from the pack manifests, skills and agents, none of which this change edits, and `python3 scripts/gen-catalog.py --check`
stays green; the description in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` names
buttons that fill the prompt, false after this change; no manifest is edited here, so the pull request rides
the delivery train, and the description is `coordination-cleanup`'s),
the `ADR 0042` entry at the end of the `ADRs:` line of `openspec/config.yaml`, and `-
Amended by ADR 0042 (0042-coordination-panels.md)` in ADR 0017's header. No version, no
`CHANGELOG.md` line (`release.md`). The record is numbered `0042` by hand, on the coordinator's order of
2026-11-29, an exception to the rule that a change with a release note numbers no ADR (`openspec/config.yaml`,
`CONTRIBUTING.md`). The delivery train's own pull request failed its `devkit-reviews` check when the join numbered a record the change's folder cites (train 32, pull request 206): `66dda83 (chore(train): join a1bb10e and renumber its release above the train) changes openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt: the train's own commits change only release files, the CI pin, the roadmap files and openspec/trains/32.md`. So a join that numbers an ADR rewrites its citations inside the change's folder, and the train's CI refuses that commit. The same exception as ADR 0041's, on main; it ends with the roadmap line `train-ci-citation-allowlist` (`openspec/roadmaps/train.md:13`), which lets the train's CI accept those rewrites. 0041 is `git-seam-tests`'. `deliver-check.mjs#changeAdrs` (`:2340-2346`) drops a path whose file name starts with
`NNNN-`, so the delivery numbers nothing for this change.

### D-17 The real run (AC-17)

A session cannot open its own pane in the desktop app (the pane opens only on a person's `/devkit-panel`
or band press, and the app's window is read-only to a session), so the real run is headless (AC-17 as
changed on 2026-11-29). The binary is the desktop app's bundled one
(`"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")"`),
the pack comes from this worktree with `--plugin-dir <this worktree>/plugins/panel`, and the scripts are
the checkout's own (`locateChecker`, D-4).

- **One live session.** A one-shot `-p` exits before a read ends (`-p "/devkit-panel status"` prints
  `devkit-panel: Nada lido ainda.` today), so each run keeps one session alive:
  `<binary> -p --input-format stream-json --output-format stream-json --verbose --plugin-dir <worktree>/plugins/panel --model haiku`,
  started in the checkout under test, with one user message per line on its standard input. It sends
  `/devkit-panel` (the open, which starts a read), then `/devkit-panel status` until the text's footer
  reads `Atualizado` (each a turn of its own; the refresh time of D-12's bound is taken from the
  timestamps of the stream's events, from the one carrying the `/devkit-panel` message to the first whose
  text says the read landed, never from a count of turns; a turn's end while the read runs joins it, D-12, and whether a headless pane counts as open, so that later turns read again, is recorded as found), then `/devkit-panel status
  roadmap`, `change`, `stage` and `help` (D-12's words), and closes its input. The stream's `result` and
  `assistant` events carry each command's text; they are kept whole in `proof/`.
- **Run A**, in this change's worktree on branch `coordination-panels` (the session's change, D-6): the
  change panel, its stage detail, the help panel and the roadmap panel.
- **Run B**, in a second checkout of this branch's head with no branch (`git worktree add --detach <dir>
  HEAD` under `$TMPDIR`, removed after the run; a detached head is no change, D-6): the roadmap panel
  with its six boards (`default`, `compozy`, `coordinator`, `panels`, `suite`, `train`), the Now box above
  the first counting every board, and `change` printing `Nenhuma change lida.`.
- **Both languages.** Each run is made twice, once with the pack's `language` at its default `pt-BR` and
  once at `en`. The `en` value reaches a `--plugin-dir` pack through `--settings <file>` holding the pack's
  option where the host keeps a plugin's `userConfig` values: task 1.7 finds that key (set `language` once
  with `/config` in an interactive session of the same binary, read which key of the settings file it
  wrote, then restore the file) and proves it headless by the English not-read line. If no settings key
  reaches the option headless, task 1.7 stops and goes back to the coordinator.
- **What is recorded** (`proof/live-run.md`, `proof/live-run-en.md`; task 1.7's skeleton in
  `proof/live-skeleton.md`): per screen, the command sent, the text form printed, the time of the read
  against D-12's bound with its two timestamps, the load average and the core count, and the reads behind
  it: right after the pane's read lands, in the same checkout, the same commands the pane ran
  (`roadmap-loop.mjs status --board`, `change-loop.mjs state --change <id>` for each in-progress id of this
  board and, for run A, `flow-check.mjs coordination-panels --json`), with `--lang` as the run's. The pr-verifier copies them into `evidence.md` before the first review round.
- **Not proven here:** the look on the desktop surface (colours, tints, the band above the prompt box).
  The owner opens the pane once in the desktop app and looks (Workflow follow-up).

## Sources beyond the state and the board

The change panel reads, for the one change shown, its `proposal.md` summary line (AC-5, mockup.md #4) and
its `flow-check`; the pane reads `tasks.md` for the change shown and, on every refresh, the state and
`tasks.md` of the session's own change (for the band), and nothing more of that change while it is not
shown; and it reads the project's `openspec/config.yaml` (the opt-in, the help panel's "This project",
AC-7, and the header's driver and ship mode). ADR 0042 decision 3 names each of these
reads, and AC-12 copies them; the stage attempt comes from `flow-check`'s
`attempt` (which reads the stage header), so the pane parses no stage header itself: the record's
permission to read that header stays wider than this design uses, and no task reads it. The opt-in read
of `openspec/config.yaml` is the one the old pane already made (`project.ts:22-29`).

## Alternatives considered

| Option | Why not |
|---|---|
| Rewrite `pane.tsx` in place | the old builders feed `report.test.tsx`; rewriting them breaks 69 tests of files `coordination-cleanup` deletes anyway |
| Keep the old pane beside the new one | ADR 0010 decision 7 and D-11: the new pane replaces it in this round; two panes would draw two answers |
| A JSON board parsed from `status`'s text | translated and padded text (ADR 0042, alternatives) |
| The `state --offline` listing for every line | 15.8 s and about 150 CPU-seconds at load 9 (every worktree of the clone), more than the bound alone; the panels draw a state only for in-progress lines, the shown change and the session's change |
| Per-change reads with `--offline` | no GitHub calls, but a change whose block only GitHub tells would read as a wait on GitHub and show "Claude acts" (D-4) |
| Session start reads | AC-13 forbids a read while the pane is closed |
| The band reads on its own | the same rule; the band shows the last read |

## Risks / Trade-offs

- [The refactor of `boardRows` changes a word] → T-9's golden text, plus the five board test files unchanged.
- [A read takes about 10 s, longer on a loaded machine] → `Atualizando…` keeps the last read drawn; limits 120 s and 30 s; one read at a time; at most 4 processes at once.
- [`status --board` took 80.82 s in its first form] → D-18's shared reads (6.36 s, 6.6 s at load 9); D-12's pass/fail bound of 15 s, measured in tasks 1.7 and 6.1; a miss is run once more on a calmer machine and a second miss goes to the coordinator with the numbers.
- [The manifest description stays false until `coordination-cleanup`] → the README and the guide say what the pane does; the follow-up is on that roadmap line (Workflow follow-up).
- [The host's mod API differs from the old pane's assumptions] → the live skeleton of task 1.7, before any screen is built.
- [`plugin test` refuses by its rollout switch] → task 1.1 checks `plugin test --help`, and the `-p "ok"` refresh of `CONTRIBUTING.md`.

## Migration Plan

Installing the new devkit-panel replaces the pane; nothing is stored across sessions (the `panels-1`
shape declines an old view). The pane needs a devkit-openspec with `status --board`: with an older one the
roadmap panel says to update it (D-4), the change panel still draws. Rollback: reinstall the previous
devkit-panel; `status --board` is additive and can stay.

## Implementation plan

Order: the JSON board (data) → the reads and the wiring → the model → the screens → the switches and the
documents → the real run.

- **devkit-openspec (backend):** `boardPlaces`, `boardJsonOf`, `statusCmd --board`, `collectRoadmap`'s
  `withDates`, the usage text; `roadmap-board.test.mjs`.
- **devkit-panel (frontend):** D-3's modules; `register.tsx`; three test files; five fixtures.
- **Integrations:** the desktop host (dev-mods, `plugin test`, `plugin validate`).

### File structure

- Create: `plugins/openspec/hooks/roadmap-board.test.mjs`; `plugins/panel/hooks/{reads,model,phases,text,lines,look}.ts`,
  `rows.tsx`, `roadmap-panel.ts`, `change-panel.ts`, `stage-detail.ts`, `help-panel.ts`, `band.tsx`,
  `model.test.tsx`, `screens.test.tsx`, `fixtures/{board,state,flow,phases,config}.ts`;
  `openspec/changes/coordination-panels/proof/`.
- Modify: `plugins/openspec/hooks/roadmap-loop.mjs`; `scripts/test-map.json`;
  `plugins/panel/hooks/{register.tsx,panel.test.tsx,project.ts,detail.ts,report.ts,pane.tsx}`;
  `plugins/panel/{README.md,types/index.d.ts}`;
  `docs/openspec-flow.md`; `README.md`; `docs/conventions.md`; `openspec/config.yaml`;
  `docs/adr/0017-a-change-state-is-derived-in-one-place.md`; `plugins/openspec/hooks/guard.test.mjs`.
- Delete: none.

### Estimate

Optimistic 30 h · likely 42 h · pessimistic 60 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| `boardPlaces`, `boardJsonOf`, `--board` | 4 | Core | MEDIUM |
| `roadmap-board.test.mjs` (T-1 to T-21) | 5 | Testing | MEDIUM |
| Reads, wiring, refresh rule, skeleton | 5 | Integration | HIGH |
| Board shared reads (D-18, done in the tree) | 2 | Core | LOW |
| Per-change state reads (task 1.6c) | 3 | Integration | MEDIUM |
| `panel.test.tsx` rewrite | 4 | Testing | MEDIUM |
| Live skeleton (1.7) | 1 | Integration | HIGH |
| Model, phases, config, fixtures | 4 | Core | LOW |
| `model.test.tsx` | 3 | Testing | LOW |
| Roadmap panel, band, rows | 5 | Core | MEDIUM |
| Change panel, stage detail, help | 5 | Core | MEDIUM |
| `screens.test.tsx` | 4 | Testing | MEDIUM |
| Switches, text form, read-only sweep | 2 | Core | LOW |
| Documents and records | 2 | Documentation | LOW |
| Real run (6.1, 6.2) | 2 | Integration | MEDIUM |

### Risks (probability × impact)

| Risk | P | I | Mitigation |
|---|---|---|---|
| `boardRows` output drifts in the refactor | MEDIUM | HIGH | T-9 golden text; the existing board tests run at every gate |
| A refresh above the 15 s bound on six roadmaps | LOW (6.36 s board plus about 4 s of state reads) | HIGH | D-18 and D-4's per-change reads; measured in 1.7 and 6.1; one rerun on a calmer machine, then the coordinator with the numbers; a timeout in use keeps the last good answer (D-4) |
| Host API differs from the plan (`ui.open` options, a `file://` Link drawn as plain text on the desktop) | MEDIUM (found in phase 5) | HIGH | live skeleton in phase 1; documents open in the second pane (D-20) |
| `plugin test` unavailable (rollout switch) | MEDIUM | MEDIUM | 1.1 checks it; the refresh run of `CONTRIBUTING.md` |
| Manifest description false until `coordination-cleanup` | HIGH | LOW | README and guide are right; follow-up on that roadmap line |
| A sibling merges `roadmap-loop.mjs` | LOW | MEDIUM | `helper-conductor`'s note in the proposal; re-run T-9 on a merged base |

### Assumptions

- The desktop app's bundled binary has `plugin test` and `plugin validate` (`CONTRIBUTING.md`, "Testing a
  mod pack").
- `$.process.run` takes `timeoutMs` and `env`, and `$.ui.open` takes `focus` and `closeOnEscape`
  (`register.tsx:66`, `:488`).
- The state, flow-check and probe JSON keep version 1 (`change-loop.mjs:3499`, `flow-check.mjs`,
  `roadmap-loop.mjs:1652`).
- `origin/main` beyond the plan base changes only roadmap files (`git diff 100d2730 1ec70d1e --stat`).

### Dependencies

`change-state` (the state command and its `stages`, archived), `roadmap-coordinator` (the board),
`multi-roadmaps` (ADR 0039, the named roadmaps), `roadmap-panel-study` (the old-file fates), the approved
mock (`orchestrator-replan`, D-6), ADR 0042.
