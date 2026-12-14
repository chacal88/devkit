<!-- devkit-stage proposal result=passed attempt=2 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Proposal

Change: `no-session-lost-names-roadmap` · Date: 2026-12-13 · Owner: the project owner · PRD / tech
spec: n/a (`requirements.md`; the how is in `tasks.md`, H-1 to H-13; `release.md`). Plan base:
`27e7bb82` on `main` `9e941496`; base merged since: `origin/main` `b3470f61`
(`tick-leftover-code-removal`, merged and not yet archived, and `unsent-order-redo`). Script: `devkit-lite`. Scope widened by the coordinator's message of
2026-12-13, relaying the owner (`requirements.md`, Assumptions): this change also delivers six small
open lines on `plugins/openspec/hooks/roadmap-loop.mjs` and its tests, so it holds ten acceptance
criteria instead of the script's usual one to three.

## Why

The line `roadmap-no-session-lost` tells the owner to type `/devkit roadmap` again, which runs only
the default roadmap (ADR 0039 decision 2: "No name, or `default`, runs the default roadmap"): for an
item of a named roadmap it names a command that starts nothing for that item, and after a round run
neither it nor the board's no-session row names the round, so the command typed again widens the run
to the whole roadmap. Six review nits on the same files (the stopping run's row, an untested recheck,
the wake-up and run-index tests, the session titles, the kept hold time) are small enough to ship in
the same package.

## What Changes

- **The command to type again (AC-1 to AC-4).** `roadmapCommandOf` in `roadmap-loop.mjs` gains the
  round: `/devkit roadmap[ <name>][ round <k>]`. The typed run records the round on each item record of
  its queue (`items[<id>].round`, only on a round run; a typed run without a round removes it; a `stop`
  changes nothing), `readSessions` in `run-file.mjs` keeps a valid `round`, the message key
  `roadmap-no-session-lost` takes `{command}` in both languages, and `lostCmd` and `stateRow` hand it
  the command of the item's roadmap and round. The run file gains no field.
- **The stopping run's row (AC-5).** In `stateRow` a ready item with a live session of a stopping items
  run reads a new key, `running.item-stopping`, instead of `running.item-session`.
- **The train claim's recheck (AC-6).** `releaseTrainClaimOnStop` takes a test seam between its first
  read and its locked update, and a test takes the claim for another session there.
- **Wake-up nits (AC-7).** Two `sessions T-43` tests (a ready-hold key, a record dated in the future)
  and one test of a `conduct` that returns before its wake-ups; the requirement that says which call
  sends a repeat, "A wake-up goes once per state of the item and again after 30 minutes" (split from
  "A message carries only an order or a wake-up" at the archive of `unsent-wake-redo`, which the
  roadmap line still names), names the call that reaches its wake-ups.
- **Run-index nits (AC-8).** `stateFactsOf` in `change-loop.mjs` reads a run file the index lacks as an
  empty run when an index is given; two tests in `roadmap-named-readers.test.mjs`; the header comment
  of `readRoadmap` in `guard.mjs` drops "read for the session report only".
- **Session-title nits (AC-9).** The typed run's pruning loop adds `titles`; the `## Loop` part of
  `plugins/openspec/skills/devkit/SKILL.md` says the title is set before the action is carried out;
  every test that builds an exact title from the real machine name (26 tests in five files, T14 and T33
  among them) builds it through one shared clip, `fitTitle` of a new fixture
  `plugins/openspec/hooks/title-fixtures.mjs`, and a run of them with a 64-character machine name is red
  before and green after; two tests reach the `reply` title fallbacks.
- **Kept-hold-time nits (AC-10).** Tests for this session's own stale claim, a claim given back by
  `helper-release` and a hold recorded with no claim; `docs/openspec-flow.md` and the change-state spec
  say that only a claim's mark keeps a hold's time. Point (3) of the line is settled as documented
  behaviour: a hold recorded with no claim starts a new time (no code change).

Non-goals (`requirements.md`, Out of scope): the other messages that say the bare `/devkit roadmap`
(`roadmap-ended-stopped` among them) and the number of places across a re-typed command. The row of a
stopping run is the only row this change adds: since `tick-leftover-code-removal` no row names a tick,
and a scheduled task an earlier version left beside a run's items no longer changes the row, so such a
run that stops reads the stopping row too (`stateRow` on the merged base). The function `testRunCmd`
and `plugins/openspec/hooks/test-slots.mjs` are not touched; the `tick` verb and its code are gone
since `tick-leftover-code-removal`. No ADR: the item record's keys are the plan's, not a decision's (see
Impact). No test file is added or moved; the new fixture `title-fixtures.mjs` gets its entry in
`scripts/test-map.json` in the same commit.

Inherited, for correction at the plan approval: an open change that is no item of the round run, and
every item of a run file that records no round, read the command without `round` (`requirements.md`,
the recommended reading of a question to the coordinator not yet answered).

## Acceptance criteria

- AC-1 `lost-names-the-roadmap` — when `lost` marks an item of a named roadmap, its line says to type `/devkit roadmap <name>` again, in English and in Brazilian Portuguese; for the default roadmap it says `/devkit roadmap`.
- AC-2 `lost-names-the-round` — when the typed run was a round run, the same line says `/devkit roadmap[ <name>] round <k>`.
- AC-3 `board-names-the-round` — after a round run, the board's row of an item of that run with no session says `/devkit roadmap[ <name>] round <k>`, in both languages.
- AC-4 `no-round-when-not-a-round-run` — after a run typed with no round (also one typed after a round run), with a run file that records no round, and for an open change that is no item of the run, both messages name the command without `round`.
- AC-5 `stopping-run-row` — while a run of item sessions is stopping, the board's row of a ready item with a session does not say it goes on in its own session; it says the run is stopping.
- AC-6 `stop-release-recheck-tested` — a test fails when `releaseTrainClaimOnStop` drops the train claim without rechecking its owner under the run file's lock.
- AC-7 `wake-redo-nits` — `sessions T-43` tests hold a repeat with a ready-hold key and with a record dated in the future, and the requirement "A wake-up goes once per state of the item and again after 30 minutes" says which call sends a repeat without claiming one for a `conduct` that returns before its wake-ups.
- AC-8 `run-index-nits` — a test pins the run-file reads of a call with neither `stages` nor `outside`; a named roadmap's run file that does not exist is not read once per id, with a test; the header comment of `readRoadmap` in `guard.mjs` no longer says it is read for the session report only.
- AC-9 `session-titles-nits` — the typed run drops the `titles` of ids that left the queue; the `/devkit` skill says to set the session title before carrying out the action; the exact-title tests pass on a machine with a long name; both fallbacks of a `reply` title exit 0 with the end line and no title line.
- AC-10 `hold-since-nits` — a test holds that a session's own stale claim taken again by an item turn carries no mark; `docs/openspec-flow.md` and the change-state spec say that only a place, load or dependency hold taken from a claim's mark keeps its time; the third point (a held record written again with no claim moves `since`) is settled in the plan.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: "The row of a ready change says whether a session goes on with it"
  (modified: the stopping run's row, the command of the item's run); added "The command to type again names the item's roadmap
  and round".
- `roadmap-conductor`: "A session that does not take its message is marked lost" (modified: the
  command of the item's run), "A wake-up goes once per state of the item and again after 30 minutes"
  (modified: the call that reaches its wake-ups), "An item's session starts with its waiting title"
  (modified: a run typed again keeps only its queue's titles); added "A call that returns before its
  wake-ups sends none".
- `change-state`: "Each entry carries the time its state began" (modified: the kept time goes only
  through a claim's mark); added "A hold keeps its start time only through its claim's mark".
- `change-coordination`: added "A session sets its title before it carries out the action".

The `roadmap-coordination` and `change-state` deltas start from the texts of
`tick-leftover-code-removal`'s deltas, which is merged and not yet archived: its delta removes "The row
of a ready change says how it goes on" for "The row of a ready change says whether a session goes on
with it", and modifies "Each entry carries the time its state began" too. These deltas assume that
`tick-leftover-code-removal` is archived before this change.

## Impact

- `devkit-openspec` (pack): `roadmap-loop.mjs` (`roadmapCommandOf`, `stateRow`, `runCmd`'s
  `updateRun` callback, `lostCmd`, `releaseTrainClaimOnStop`, `roadmapStopDecision`), `run-file.mjs`
  (`readSessions`, its import line), `change-loop.mjs` (`MESSAGES`, `stateFactsOf`), `guard.mjs` (one
  comment), `skills/devkit/SKILL.md` (one sentence), a new test fixture (`hooks/title-fixtures.mjs`),
  six test files. `scripts/test-map.json` (the fixture's entry). A patch release, through
  `release.md`.
- `docs/openspec-flow.md`: three clauses (the board's rows, the run file's items, the kept hold time).
- Surfaces that print the edited command: the `lost` verb's `lines`, which the run's session says
  (`SKILL.md`, "A typed run" step 5), and the text board of `/devkit status`, its own roadmap's rows and
  the `status-roadmap-row` rows of another roadmap's changes (`boardPlaces`); on each the command typed
  starts a session only for the items of that roadmap and round that have none (ADR 0054 decision 1).
  The JSON board and the panels carry no row text and do not change.
- Decisions cited: ADR 0039 decisions 2 and 3 (the command and the round run), ADR 0013 decision 4 and
  its Notes (the closed list of the run file's fields; `items` is one of them, ADR 0054 decision 9:
  "The run file gains each item's session and its order, ... the plan names the fields"), ADR 0054
  decisions 1 and 4 (typed again, the command starts sessions only for the items with none; every
  message after the order is a wake-up), ADR 0059 decisions 8 and 9 (a session sets its own title; the
  run's renames and the `titles` record), ADR 0034 (the delivery writes the
  version from `release.md`), ADR 0036 and ADR 0037 decision 5 (the gates run the tests the change's own
  files map to). Open decisions inherited: none (the repository keeps no open-decisions log).
- Exit criteria: `openspec validate no-session-lost-names-roadmap --type change --strict`,
  `node scripts/test-suite.mjs --own-files --direct`, `node scripts/test-suite.mjs --own-files` and
  `python3 scripts/check.py` pass.
