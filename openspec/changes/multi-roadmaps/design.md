<!-- devkit-stage design result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Design

Change: `multi-roadmaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a. Motivation:
[proposal.md](proposal.md), "Why". Behaviour: the four deltas under [specs/](specs/). Record: `ADR
[multi-roadmaps]` ([docs/adr/multi-roadmaps.md](../../../docs/adr/multi-roadmaps.md)). Plan base: `0a0e1555`
on `origin/main` `6f03a57c`. Every line number below was read at that commit.

## Context

- **One reader, one file.** `readRoadmap(root)` (`plugins/openspec/hooks/guard.mjs:1496`) reads
  `openspec/roadmap.md` through `parseRoadmap(text)` (`guard.mjs:1506`), whose items are
  `{ id, done, after, text, notes }`; an `after:` token that is not `^[A-Za-z0-9][\w.-]*$` is dropped
  (`guard.mjs:1517`), so `alpha/x` is dropped today. Callers: `roadmap-loop.mjs:756` (`collectRoadmap`),
  `:908` (`openOnRoadmap`), `:1100` (`sessionFacts`), `:1435` (`hasRoadmapFile`), `:1603`
  (`compozyLines`); `change-loop.mjs:2098,2117` (`stateEntries`); `guard.mjs:1530` (`roadmapReport`, the
  session-start line). `parseRoadmap` is also read by `conduct-check.mjs:42,749`, `project-loop.mjs:83,336,516`
  and `test-fixtures.mjs:751`.
- **One run file.** `runFilePath(cwd)` (`plugins/openspec/hooks/run-file.mjs:23`) is
  `<git-common-dir>/devkit/roadmap-run.json`; `updateRun` (`roadmap-loop.mjs:684`) locks
  `roadmap-run.lock` beside it (`:687`). Readers of the file: `roadmap-loop.mjs` `collectRoadmap` (`:755`),
  `strictRunFile` (`:859`), `sessionNext` (`:1119`), `changeSessionStopDecision` (`:1143`), `entryDecision`
  (`:1306-1307`), `decide` (`:1390`), `runCmd` (`:1451`), `recordFlags` (`:1482`), `replyCmd` (`:1740`),
  `waitCmd` (`:1752`), `holdCmd` (`:1775`), `sessionWaitCmd` (`:1829`), `checkCmd` (`:1879`);
  `change-loop.mjs` `placeFacts` (`:1700`), `stateEntries` (`:2097`), `placeChange` (`:2575`);
  `status-line.mjs` `coordinates` (`:137-140`).
- **The word.** `parseWord` (`roadmap-loop.mjs:83`) reads `<n>|stop`; `parseRunInput` (`:93`) drops one
  `roadmap` and calls it; `runCmd` (`:1437`) and `compozyStartCmd` (`:1634`) use it. `run` takes the
  owner's words on standard input; `next`, `check`, `hold` take no roadmap.
- **The run line.** `decisionText` (`roadmap-loop.mjs:1369`) prints `devkit-roadmap: <places>|stop`;
  `roadmapRunOf` (`guard.mjs:1302`) reads `^devkit-roadmap: (\d{1,2}|stop)[ \t]*\r?$` after the newest
  typed `/devkit roadmap` and returns `{ command, stopping }`; `lock` (`guard.mjs:1467`) hands it to
  `roadmapStopDecision` (`roadmap-loop.mjs:882`), `roadmapAgentDecision` (`:940`) and
  `roadmapSubagentStopDecision` (`:985`). The stop lock's reason names `roadmap-loop.mjs next --lang ..
  --load-limit ..` (`:901`); the periodic check's prompt is `checkPrompt(lang, limit, machinesText)` (`:311`).
- **Places and load.** The load is the machine's (`readLoad`, `:75`). A listed machine's places are
  counted by `placeChange` (`change-loop.mjs:2564`) from every claim on `origin` (`:2588-2590`), whatever
  run opened the change. The fewest-open-changes choice (`decideRoadmap`, `roadmap-loop.mjs:366-381`)
  counts only this run's lines, and `collectRoadmap` reads claims for this roadmap's ids only (`:778`).
  A change session's place is `placeDecision` over its run's `places` and `occupied` (`:1023`, `:1072`).
- **Status.** `statusCmd` (`roadmap-loop.mjs:1560`) prints `boardOf(facts)` (`:553`) of the default
  roadmap, then spend blocks.
- **Delivery.** `roadmapFacts(root, id)` (`deliver-check.mjs:1756`) scans `openspec/roadmap.md` for the
  line; `tick-roadmap` is answered at `:2634`. `isArchiveRecord` (`:1646`) exempts `openspec/changes/**` and
  `openspec/roadmap.md` from `unnamedFiles` (`:1739`). The train check's `allowed` (`:3648`) admits release
  files, the CI pin, `openspec/roadmap.md` and the record. `conduct-check.mjs` has no `doneIds`: the
  reader the requirements call so is `tickedAt(root, rev)` (`:40-43`), used for `baseTicked` (`:209`) and
  `headTicked` (`:237`); the round mode reads `${ref}:openspec/roadmap.md` (`:748`) and its own `ticked`
  set (`:755`); `dependencyStep` (`:286`) compares `after` ids with those sets.
- **Kept as is.** The slice-diff check (`guard.mjs:387-398`); `release-merge.mjs` `ROADMAP_FILE` (`:116`) and
  `resolveRoadmapTicks` (proposal, Non-goals).
- **Consumer CI** downloads `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs` only
  (`deliver-check.mjs:1649-1651`), so every reader the CI runs finds its roadmap helper in `guard.mjs`.

## Goals / Non-Goals

**Goals:**

- One reader of every roadmap, in `guard.mjs`, that every reader in Context calls; no second copy (D-1).
- A repository with no `openspec/roadmaps/` folder sees no byte of difference in any reply, run line, run
  file, board or JSON field (AC-14). Every new field is added only when it has a value.
- One test per new guard and condition, negatives included (CLAUDE.md, "Plan one test per guard").

**Non-Goals:** the proposal's Non-goals, and: no field of the run file changes (ADR 0021 decision 6 stays);
no message of today's table changes its text; `project-loop.mjs` does not check ids against named roadmaps
(Risks, R-6).

## Decisions

### D-1 One reader of every roadmap, in `guard.mjs`

New exports of `plugins/openspec/hooks/guard.mjs`, beside `readRoadmap`:

| Export | Contract |
|---|---|
| `ROADMAPS_DIR` | `'openspec/roadmaps'` |
| `isRoadmapName(name)` | true for `^[a-z0-9][a-z0-9-]*$` that is not `stop`, `round`, `default` or all digits |
| `roadmapPath(name)` | `'openspec/roadmap.md'` for `default`, else `openspec/roadmaps/<name>.md` (repository-relative) |
| `isRoadmapFile(path)` | true for `openspec/roadmap.md` and for `openspec/roadmaps/<name>.md` with `isRoadmapName(name)` |
| `ROUND_LABEL` | `'[a-z0-9][\\w.-]*'`, the source of the one round-label pattern that `isRoundLabel`, `roundLabelOf`, `parseRoadmapArgs` (D-4) and `roadmapRunOf` (D-5) all build their match from |
| `isRoundLabel(word)` | true when the lower-cased word matches `^${ROUND_LABEL}$` (`2`, `18c`, `2.1-b`); false for `2/3`, `é`, `-a` and the empty word |
| `roundLabelOf(title)` | for a title `Round <text>:` (`/^Round\s+([^:]*?)\s*:/i`), the lower-cased `<text>` when it passes `isRoundLabel`; null otherwise, so `## Round 2/3: x` and `## Round é: x` are rounds with no label: their lines belong to the whole roadmap's run and to no round run, and their text is never printed on a run line |
| `afterIdOf(token)` | the bare id of an `after:` token (`default/x` and `x` both give `x`) |
| `afterRoadmapOf(token)` | the roadmap a qualified token names, or null for a bare token |
| `listRoadmaps(root)` | `{ roadmaps: [{ name, file, rounds }], invalid: [{ file, why }] }` from the working tree: `default` first when `openspec/roadmap.md` exists, then every `openspec/roadmaps/*.md` with a valid name, sorted by code point; a `.md` file with another name is `{ why: 'name' }`, one that cannot be read `{ why: 'unreadable' }`; other files and sub-folders are ignored |
| `listRoadmapsAt(root, rev)` | the same from `git ls-tree --name-only <rev> -- openspec/roadmaps/` and `git show <rev>:<file>`, through `gitRead`; a rev with neither file gives empty lists |
| `readRoadmap(root, name = 'default')` | today's contract for `default` (null when absent); a named roadmap's rounds, null when absent or invalid |
| `crossProblems(roadmaps)` | a `Map` of roadmap name to a `Map` of id to `{ why, params }`: `duplicate` (`params.other`, the first other roadmap listing the id, `default` first), `after-roadmap` (a qualified token whose roadmap is not in `roadmaps`; `params.after` the token), `after-missing` (the roadmap exists and lists no such id) |
| `roadmapOfId(roadmaps, id)` | the name of the first roadmap, in list order, whose lines hold `id`; null when none |

Why here: `deliver-check.mjs` and `conduct-check.mjs` already import `guard.mjs`, and consumer CI downloads
no other module (Context). Alternative rejected: a new `roadmaps.mjs` module; consumer CI would not have it
and `deliver-check.mjs` could not import it there.

### D-2 `after:` tokens, and the parser's edge input

`parseRoadmap` keeps its item shape. Its token filter (`guard.mjs:1517`) also keeps a qualified token,
`^[a-z0-9][a-z0-9-]*\/[A-Za-z0-9][\w.-]*$`, written as is in `after`. Every reader that compares an
`after` entry with a set of ids calls `afterIdOf`: `classifyLines` (`roadmap-loop.mjs:173`), the
`waitsFor` of `collectRoadmap` (`:832`), `sessionFacts` (`:1100-1106`), `stateEntries`
(`change-loop.mjs:2118`), `roadmapReport` (`guard.mjs:1544`) and `conduct-check.mjs` `dependencyStep`
(`:288`, `:295`) and the audit's `baseTicked` (`:242`). `waitsFor` and every `params.after` of a wait
are bare ids, so the comparisons with open ids (`roadmap-loop.mjs:513`) stay right; the event and board
texts name the token as written.

Edge input (config.yaml, "Parsers"): an unclosed `(after: a, b` stays text with no dependency, as today; a
token like `Beta/x` (an invalid roadmap name) is dropped, as today's filter drops it; an empty file or a file
with no `## ` line is a roadmap with no round (`0 of 0 done`, a run that ends done at once, as an empty
default roadmap does today); a file that cannot be read is invalid and never run. Alternative rejected: an
item field `afterRefs`; `guard.test.mjs:327` and `conduct-check.test.mjs:71` pin the item shape by
`deepEqual`.

### D-3 A run file and a lock per roadmap (`run-file.mjs`)

- `runFilePath(cwd, roadmap = 'default')`: `roadmap-run.json` for `default`, `roadmap-run-<name>.json`
  otherwise, in the same folder. `runLockPath(file)`: the file's name with `.json` replaced by `.lock`
  (`roadmap-run.lock`, `roadmap-run-alpha.lock`); `updateRun` (`roadmap-loop.mjs:687`) takes the lock from it.
- `runFiles(cwd)`: `[{ name, file }]` for `default` (always, existing or not) and every existing
  `roadmap-run-<name>.json` with `isRoadmapName(name)`, sorted by name.
- `runFileOfChange(cwd, id)`: the first run file, `default` first, whose record names `id` in `tickets`,
  `startedSessions`, `occupied`, `queued`, `inflight`, `declared`, `starting`, `placed` or `waits`; else the
  run file of `roadmapOfId(listRoadmaps(mainCheckout(root)))`; else the default's. The record comes
  first, so a change session finds the run that minted its ticket even when its checkout's roadmap files
  are older than the main checkout's.
- Callers: `collectRoadmap`, `strictRunFile`, `decide`, `runCmd`, `recordFlags`, `holdCmd` and `checkCmd`
  take the run's roadmap (D-6); `sessionNext`, `changeSessionStopDecision`, `entryDecision`,
  `replyCmd`, `waitCmd`, `sessionWaitCmd`, `placeFacts`, `placeChange` take `runFileOfChange`;
  `stateEntries` reads every run file (`namedByRun` over each, `runFactsOf` with the change's own run, the
  roadmap ids and lines of every roadmap); `listingIds(start, runs)`, which the base's state listing
  (`stateEntries` and the parallel `stateListing`) reads its ids through, takes the record of every run
  file; `status-line.mjs` `coordinates` is true when any of `runFiles`
  records the session.
- Fields: unchanged; `readRun` and `emptyRun` are not touched (ADR 0021 decision 6, `ADR [multi-roadmaps]`
  decision 4). Alternative rejected: one file keyed by roadmap (the record's Alternatives).

### D-4 The command's words

`parseRoadmapArgs(text, { named })` (new, `roadmap-loop.mjs`), `named` the set of valid named roadmaps:

1. Drop one leading `roadmap` (any case) and split the rest on white space.
2. The roadmap: `default` when the first word is `default` (dropped); the first word when it passes
   `isRoadmapName` and `named` is not empty (dropped; `unknown: true` when not in `named`); else `default`.
3. The round: when the next word is `round` (any case), the word after it is the label, lower-cased; a
   missing one, or one that fails `isRoundLabel` (`round 2/3`), makes the whole rest the invalid word
   (`roadmap-invalid`, U1). A label that passes `isRoundLabel` and that no round of the roadmap has is
   `roadmap-round-unknown`; the labels it lists are the `roundLabelOf` results of that roadmap, so a
   round with no label is never listed.
4. The rest goes to `parseWord`, unchanged.

It returns `{ roadmap, round, unknown?, ...parseWord's result }`. `runCmd` answers, in order: the invalid
word (`roadmap-invalid`, U1), the unknown name (`roadmap-unknown`, with `{word}` and `{list}` the names
`default` first), no default file for a default run (`roadmap-none`, U2), the unknown round
(`roadmap-round-unknown` with `{name}`, `{round}`, `{list}`; `roadmap-round-none` when the roadmap has no
label). Each writes nothing and prints no run line. Because a word is read as a name only when a named
roadmap exists, `roadmap many`, `roadmap roadmap`, `2 3` and every other word of
`roadmap-loop.test.mjs:756-763` and `roadmap-loop-followups.test.mjs:379-405` keep today's reply (AC-14).
`parseRunInput` and `compozyStartCmd` are not touched (CompozyOS stays on the default roadmap).
Alternative rejected: `many` always read as a name; it would change the reply of today's U1 for
repositories with one roadmap.

### D-5 The run line names the roadmap and the round

`decisionText` prints `devkit-roadmap: <prefix><places|stop>`, the prefix being `<name> ` for a named roadmap
and `round <k> ` for a round: `devkit-roadmap: alpha round 2 3`, `devkit-roadmap: round 18c 1`,
`devkit-roadmap: alpha stop`; a default whole run prints today's line. `roadmapRunOf` reads
`^devkit-roadmap: (?:([a-z0-9][a-z0-9-]*) )?(?:round (${ROUND_LABEL}) )?(\d{1,2}|stop)[ \t]*\r?$` (the round
group is D-1's `ROUND_LABEL`, so every label a run can be given, being a `roundLabelOf` result, is read
back from the line it prints, and the stop lock of a round run always holds), a
name that fails `isRoadmapName` making the line no run line (`devkit-roadmap: stop 2`,
`devkit-roadmap: default 2`). It returns `{ command, stopping }` and adds `roadmap` and `round` only when
the line names them, so `guard.test.mjs:2013`, `roadmap-loop-followups.test.mjs:2044` and
`roadmap-loop.test.mjs:1168-1199` hold unchanged. The newest line still decides; a newer typed `/devkit
roadmap` decides the session's one run (ADR 0013 decision 3 as `ADR [multi-roadmaps]` decision 6 amends it).

### D-6 The commands that act on the coordinating run

`next`, `check` and `hold` take `--roadmap <name>` (absent: `default`) and `next` and `check` take
`--round <k>`. A roadmap that does not exist, or a label no round has, is a usage error (exit 3). When
`--roadmap` is absent and the session's own record (`roadmapRunOf` over `sessionTranscript(env)`) names a
named roadmap, the call refuses with a usage error naming the missing flag: a forgotten flag never switches
the session's run to the default one (R-3). `checkPrompt(lang, limit, machinesText, { roadmap, round })` and
the stop lock's reason add `--roadmap <name>` and `--round <k>` only when set, so the default prompt and
reason (`roadmap-loop-followups.test.mjs`, `roadmap-loop-upfront.test.mjs`, `roadmap-loop.test.mjs`) are
byte for byte today's. The decision JSON gains no field. The usage errors are scenarios of the
requirement "The loop's commands act on the run they name" (`specs/roadmap-coordination/spec.md`): the
refusal of a call without `--roadmap` in a session recorded on `alpha`, no refusal in a session recorded on
the default run or on none, and an unknown roadmap or label on `next`, `check` and `hold`; each writes no
run file.

### D-7 The round run (`collectRoadmap`)

`collectRoadmap(cwd, { roadmap = 'default', round = null, ... })` reads `listRoadmaps(start)` once, takes the
run's roadmap, and, with a round, keeps only the rounds whose `roundLabelOf` equals it. Lines outside the
round are no lines of the run: never started, counted, resumed or announced, as changes outside the roadmap
(requirement "Changes outside the roadmap are left alone"). A dependency outside the round waits through the
`archived` set, which is the whole default branch's. The end rules of `decideRoadmap` (`:501-516`) run on the
kept lines unchanged, so the round ends done when its lines are archived.

### D-8 Lines blocked by another roadmap

`classifyLines(rounds, { ..., unresolved })` takes `crossProblems(...).get(roadmap)` and adds the class
`unresolved` (with `problem: { why, params }`) after `blocked` and before `ready` and `waiting`; an open,
archived or ticked line keeps its class. An `unresolved` line is never ready, never pending (session mode
opens `ready` and `waiting` lines only, `:359`), so no run starts it. `decideRoadmap` announces it once per
reason (`▸` line, emit key `unresolved:<why>`) and lists it in the `stuck` reply; `boardOf` lists it in the
blocked block. Texts: `line.duplicate`, `line.after-roadmap`, `line.after-missing` (D-11).

### D-9 One shared pool

- Load: unchanged; `readLoad` is the machine's, so every run's hold reads the same number.
- A listed machine's places: unchanged; `placeChange` counts every claim on `origin`. The tests of AC-6 pin
  it with changes of two roadmaps.
- The fewest-open choice: `collectRoadmap` reads the claims of every roadmap's ids (`remoteClaims(..., { ids
  })`, `ids` the union) and passes `otherOpen`, per machine, the claims of changes listed by another
  roadmap, plus, for this machine, this clone's unfinished changes listed by another roadmap. `decideRoadmap`
  adds `otherOpen` to `counts` (`:369-374`). With the setting unset nothing changes.
- The wake of a waiting change (`:470-487`) reads `f.claims`, which now holds every roadmap's claims, so its
  `held` counts every run.
- This machine's own places stay each run's `<n>` over its own `occupied` (`placeDecision`, unchanged):
  "each run's `<n>` caps the open changes of that run only".

### D-10 The locks follow the session's run

`roadmapStopDecision`, `roadmapAgentDecision` and `roadmapSubagentStopDecision` read `run.roadmap ??
'default'` and `run.round ?? null`: `strictRunFile(cwd, roadmap)`, `collectRoadmap(start, { roadmap, round,
... })`, `openOnRoadmap(start, env, gh, { roadmap, round })`. `guard.mjs` `lock` is unchanged: it already
passes the run. `entryDecision` and `changeSessionStopDecision` find the change's run with
`runFileOfChange`. A session that runs the default roadmap never reads `alpha`'s file, so `alpha` never
holds it.

### D-11 Messages

New keys of `MESSAGES` (`change-loop.mjs`, both languages, the table test of `change-loop-next.test.mjs`
rendering each): `roadmap-unknown` (`{word}`, `{list}`), `roadmap-round-unknown` (`{name}`, `{round}`,
`{list}`), `roadmap-round-none` (`{name}`, `{round}`), `status-roadmaps` (header), `status-roadmap`
(`{done}`, `{total}`), `status-roadmap-invalid`, `line.duplicate` (`{id}`, `{name}`), `line.after-roadmap`
(`{id}`, `{after}`), `line.after-missing` (`{id}`, `{after}`). No text names a file, an option or a
backtick. `SAMPLE` (`change-loop-next.test.mjs`, where the base's split moved the table test of
`change-loop.test.mjs`) gains `done: 12` (`total` it already holds) so the table test renders the new
keys; that test's invariant (every key renders whole in both languages) is unchanged.

### D-12 `/devkit status`

`statusCmd` passes `roadmaps`: for each entry of `listRoadmaps`, `{ name, done, total }` from
`classifyLines` over its rounds and the one `archived` set (`done`: classes `archived`,
`archived-unticked`, `ticked`; `total`: its lines), and `{ file, invalid: true }` for each invalid file.
`boardOf` prints, only when a named or invalid file exists, `status-roadmaps` then one row per roadmap
(`default` first, the named by code point, the invalid by file name), padded as the board's rows, then the
board as today. Alternative rejected: a board per roadmap (proposal, Non-goals).

### D-13 The delivery readers

- `roadmapFacts(root, id)` scans `openspec/roadmap.md` then each named file of `listRoadmaps(root)` with its
  regex and returns `{ listed, ticked, line, file }`; `tick-roadmap` becomes
  `step('tick-roadmap', `${file} lists the change unticked`, { line, file })`, the default's reason being
  today's.
- `isArchiveRecord(p)`: `p.startsWith('openspec/changes/') || isRoadmapFile(p)` (the coordinator's ruling:
  the whole file, as ADR 0003 treats `openspec/roadmap.md`).
- The train's `allowed` (`:3648`) uses `isRoadmapFile`; its message says "the roadmap files" where it named
  `openspec/roadmap.md` (no test pins the sentence: `git grep "the CI pin, openspec/roadmap.md and"` finds
  none).
- `conduct-check.mjs` `tickedAt(root, rev)`: the ticked ids of every roadmap of `listRoadmapsAt(root, rev)`,
  null when it has none; the round mode keeps the default roadmap's rounds and takes its `ticked` set from
  `tickedAt(root, ref)`; `dependencyStep` and the audit compare `afterIdOf` ids.
- `ship-change` rows: `tick-roadmap` reads "In `next.file`, change `- [ ] <id>` to `- [x] <id>` on
  `next.line`."; `open-archive-pr` stages "the moved folder (both paths), the roadmap file `tick-roadmap`
  changed (`next.file` of that step, `openspec/roadmap.md` when none) and the applied files".
- The archive guidance line of `openspec/config.yaml:75` and `plugins/openspec/skills/devkit/templates/config.yaml:69`
  reads: "If a roadmap (openspec/roadmap.md or openspec/roadmaps/<name>.md) lists the change, tick its
  line there after archiving". The old-setup fixture (`skills/devkit/scripts/fixtures/old-setup/config.yaml`)
  stays as it is: it is an old setup on purpose.

### D-14 Skill and documents

- `plugins/openspec/skills/devkit/SKILL.md`: the description and `argument-hint` say `roadmap [<name>]
  [round <k>] [<n> | stop]`; the Roadmap section (`:265`) names `openspec/roadmaps/<name>.md`, the order of
  the words, that the calls after `run` carry `--roadmap <name>` (and `--round <k>`) exactly as the owner
  typed them, and the new replies (`roadmap-unknown`, `roadmap-round-unknown`, `roadmap-round-none`: say it
  and end the turn). The sentence "The first line printed is `devkit-roadmap: <n>` (or `stop`); it is the
  record the locks read: never show it" stays word for word (`roadmap-loop-followups.test.mjs:90`); a
  sentence after it says the line names the roadmap and the round of a named or round run. Status (`:334`):
  the roadmaps lines come first when named roadmaps exist.
- `docs/openspec-flow.md`: the roadmap section (`:358-380`) and the tables `P11` (`:589`), `P13` (`:591`), the
  file check (`:612`), the step table (`:661`); `plugins/openspec/README.md` (`:31`). Headings and paragraph
  openings that tests find stay (`roadmap-loop-followups.test.mjs:161-163,947-949`).
- `openspec/config.yaml` `ADRs:` line: `; ADR [multi-roadmaps] several named roadmaps, each run on its own
  bookkeeping file and all runs sharing one pool, amends 0003, 0010 and 0013` before the closing `)`. It holds
  no `;`, so `release-note.test.mjs:895` (`ADRS_LINE_TAIL`, later entries allowed) holds, and every test
  that finds an entry on the line (Test table) still finds it.
- `docs/catalog.md` regenerated by `python3 scripts/gen-catalog.py` (the skill description changed).

### D-15 Tests and the map

New file `plugins/openspec/hooks/roadmap-named.test.mjs` (git fixtures, so in `slow` of `scripts/test-map.json`)
holds every new behaviour test; the text pins of the skill, `config.yaml` and `docs/openspec-flow.md` go to
`guard.test.mjs` (fast), beside its `argument-hint` pin. Fixture helpers it needs (a project with named
roadmaps, two run files) go to `roadmap-loop-fixtures.mjs`. `scripts/test-map.json` gains the new file under
the keys of `plugins/openspec/hooks/guard.mjs`, `run-file.mjs`, `roadmap-loop.mjs`, `change-loop.mjs`,
`deliver-check.mjs`, `conduct-check.mjs`, `status-line.mjs`, `roadmap-loop-fixtures.mjs` and
`plugins/openspec/skills/ship-change/SKILL.md` where those keys exist, in the task that creates the file
(CLAUDE.md, "A change that adds or moves a script or a test").

## Tests that pin the rules this change touches

Searched with `git grep -n -F` over `*.test.mjs` and `*fixtures.mjs` for `roadmap-run.json`,
`roadmap-run.lock`, `parseWord`, `parseRunInput`, `roadmapRunOf`, `devkit-roadmap: `, `readRoadmap`,
`parseRoadmap`, `runFilePath`, `checkPrompt`, `roadmap-invalid`, `roadmap-none`, `tick-roadmap`,
`lists the change unticked`, `roadmap [<n> | stop]`, `ADRs:`, `templates/config.yaml` and
`'openspec/roadmap.md'`.

The file:line references below are those of the base the plan was written on. The base's split of its
slowest files (`fast-suite` D-6) has since moved them: `change-loop.test.mjs` into `change-loop-guard-modes`,
`-next`, `-open`, `-post-merge` and `-release-note`; `project-loop.test.mjs` into `project-loop-documents`,
`-next`, `-rounds` and `-start`; `conduct-check.test.mjs` into `conduct-check-release`, `-rows` and
`-sessions`; `deliver-check.test.mjs` and `deliver-check-archive.test.mjs` into the `deliver-check-*` files;
`delivery-train.test.mjs` into `delivery-train-archives`, `-boarding`, `-depart` and `-next`;
`stage-models.test.mjs` into `stage-models-retry`, `-roadmap`, `-spend` and `-table`;
`roadmap-loop-upfront.test.mjs` into `roadmap-loop-upfront-board` and `-check`; `delivery-models.test.mjs`
into `delivery-models-archive`, `-rows` and `-support` (each name plus `.test.mjs`).

| Test (file:line) | What it pins | This change |
|---|---|---|
| `guard.test.mjs:325-333`, `:1104-1112`; `conduct-check.test.mjs:67-71` | the item shape of `readRoadmap`/`parseRoadmap` | kept (D-2) |
| `guard.test.mjs:1374-1385`; `change-loop-compozy.test.mjs:1146`; `change-loop-remote-state.test.mjs:392` | the live roadmap's rounds read by the parser | kept |
| `guard.test.mjs:2010-2015`; `roadmap-loop-followups.test.mjs:2044`; `roadmap-loop.test.mjs:1165-1199`; `delivery-train-after.test.mjs:142-147`; `project-loop.test.mjs:555-562`; `change-loop.test.mjs:1774` | `roadmapRunOf` and its marker forms | kept (D-5); `devkit-roadmap: many` stays no line |
| `guard.test.mjs:2034` | the skill's `argument-hint` | **changed** by task 7.1: invariant "the hint lists each verb's arguments", layer skill text, suite guard |
| `roadmap-loop.test.mjs:161-167` | `parseWord` | kept (untouched) |
| `roadmap-loop-followups.test.mjs:400-405` | `parseRunInput` | kept (untouched, CompozyOS only) |
| `roadmap-loop.test.mjs:756-772`; `roadmap-loop-followups.test.mjs:176-183,379-398,1040-1050` | U1 and U2 replies, the run line of default runs | kept (D-4, no named roadmap) |
| `roadmap-loop.test.mjs:785,812,858,898,913`; `roadmap-loop-upfront.test.mjs:116` | `devkit-roadmap: <n>` lines | kept |
| `roadmap-loop-followups.test.mjs:90` | the skill's marker sentence | kept word for word (D-14) |
| `roadmap-loop-followups.test.mjs`, `roadmap-loop-upfront.test.mjs` (`checkPrompt`, 3 each) | the default prompt | kept (D-6) |
| `roadmap-loop-upfront.test.mjs:435-561` (`status-count`, `status-count-machines`) | the board's count lines | kept (no roadmaps block without a named file) |
| `change-loop-remote.test.mjs`, `roadmap-loop-followups.test.mjs`, `roadmap-loop.test.mjs` (`roadmap-run.json`); `roadmap-loop-fixtures.mjs`, `roadmap-loop-followups.test.mjs`, `roadmap-loop.test.mjs` (`roadmap-run.lock`) | the default file and lock | kept (D-3) |
| `change-loop-remote-state.test.mjs` (4), `change-state-stages.test.mjs` (2), `stage-models.test.mjs` (2), `test-fixtures.mjs:788` (`runFilePath`) | `runFilePath(cwd)` | kept (default argument) |
| `deliver-check-archive.test.mjs:580-598,880` | `tick-roadmap`'s step and line | kept; the step gains `file` |
| `change-loop.test.mjs:422`; `conduct-check.test.mjs:497`; `change-loop-compozy.test.mjs:1649-1652` | `tick-roadmap` and `open-archive-pr` as steps with a ship-change row | kept (rows stay, text changes) |
| `change-loop-next.test.mjs` (`SAMPLE` and the table test, from `change-loop.test.mjs:74-157`) | the message table invariants | **changed**: `SAMPLE` gains `done` (D-11); invariant unchanged |
| `project-loop.test.mjs:374-378` | the slice-diff check | kept (AC-13); AC-13's own test is in `project-loop-rounds.test.mjs` |
| `release-note.test.mjs:895-943,998`; the `ADRs:` checks at `change-loop-compozy.test.mjs:368,1124`, `change-loop-remote-state.test.mjs:1727`, `deliver-check-archive.test.mjs:1262`, `delivery-models.test.mjs:1922`, `guard.test.mjs:1170`, `release-tags.test.mjs:631`, `roadmap-loop-followups.test.mjs:160,946`, `roadmap-loop-upfront.test.mjs:1526`, `stage-models.test.mjs:1403`, `project-loop.test.mjs:1938` | entries of the `ADRs:` line and its tail | kept (appended entry, D-14) |
| `deliver-check-cli.test.mjs:608`; `guard.test.mjs:1573`; `setup-block.test.mjs:17`; `github-setup.test.mjs:345` | the template `config.yaml` | read by task 6.4 for any assertion on the archive guidance line |

No test asserts the tick of a line of the live `openspec/roadmap.md` (config.yaml, "Live roadmap"); the new
tests use fixtures only.

## Implementation plan

Order: the reader (data) → the run file (state) → the command, run, locks and status (services and CLI) →
the delivery readers → the skill and documents. One surface: the `devkit-openspec` pack, plus repository files.

### File structure

| Action | Path |
|---|---|
| Modify | `plugins/openspec/hooks/guard.mjs` (D-1, D-2, D-5) |
| Modify | `plugins/openspec/hooks/run-file.mjs` (D-3) |
| Modify | `plugins/openspec/hooks/roadmap-loop.mjs` (D-3, D-4, D-6 to D-10, D-12) |
| Modify | `plugins/openspec/hooks/change-loop.mjs` (D-3 readers, D-11 messages) |
| Modify | `plugins/openspec/hooks/status-line.mjs` (D-3) |
| Modify | `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/conduct-check.mjs` (D-13) |
| Create | `plugins/openspec/hooks/roadmap-named.test.mjs` (D-15) |
| Modify | `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`, `guard.test.mjs`, `change-loop-next.test.mjs` (D-11, D-15), `project-loop-rounds.test.mjs` (AC-13) |
| Modify | `plugins/openspec/skills/devkit/SKILL.md`, `plugins/openspec/skills/ship-change/SKILL.md`, `plugins/openspec/skills/devkit/templates/config.yaml` (D-13, D-14) |
| Modify | `openspec/config.yaml`, `docs/openspec-flow.md`, `plugins/openspec/README.md`, `docs/catalog.md`, `scripts/test-map.json` |
| Delete | none |

### Estimate

Optimistic 20 h, likely 30 h, pessimistic 44 h (the pessimistic case: a run-file reader missed in D-3
surfaces late in the real-run proof).

| Component | Hours | Type | Risk |
|---|---|---|---|
| D-1, D-2 reader, parser and `afterIdOf` readers | 4 | Core | LOW |
| D-5 run line and `roadmapRunOf` | 1.5 | Core | LOW |
| D-3 run file, lock and its 17 readers | 5 | Core | MEDIUM |
| D-4, D-6 command words and flags | 3 | Core | MEDIUM |
| D-7, D-8 round run and unresolved lines | 3 | Core | LOW |
| D-9 shared pool | 2 | Integration | MEDIUM |
| D-10 locks | 2 | Core | MEDIUM |
| D-11, D-12 messages and status | 2 | Core | LOW |
| D-13 delivery readers and rows | 2.5 | Core | LOW |
| Tests of phases 2 to 5 (one per guard, negatives) | 6 | Testing | MEDIUM |
| D-14 skill, documents, ADR line, catalog | 2 | Documentation | LOW |
| Real-run proof and gates | 3 | Testing | MEDIUM |

### Risks

| Id | Risk | Probability × impact | Mitigation |
|---|---|---|---|
| R-1 | A reader of the run file left on the default file: a named run's change session reads the wrong bookkeeping | MEDIUM × HIGH | D-3 lists every caller found by `git grep -n "runFilePath("` at the plan base; task 3.1 has one test per caller group; task 3.4 re-runs the grep and fails the phase on a caller the list lacks |
| R-2 | A default-roadmap output drifts (AC-14) | LOW × HIGH | every field and line is added only with a value; the existing roadmap tests run unchanged in every gate; task 4.1 has one byte-for-byte test of a default run's output, line and file |
| R-3 | The session forgets `--roadmap` on `next` | MEDIUM × MEDIUM | D-6: a call without the flag refuses when the session's record names a named run; the stop lock's reason and the cron prompt carry the flags |
| R-4 | Two archives ticking one named roadmap conflict on the train | MEDIUM × LOW | non-goal; the archive leaves the train as any other conflict and rejoins; a follow-up item is proposed in the retro |
| R-5 | The sibling `test-map-hub-links`, already merged on `main` (train 21, in the plan base), edited the keys of `scripts/test-map.json` D-15 names | LOW × LOW | no order is needed; task 1.1 re-reads the keys D-15 names after any later merge of `origin/main` |
| R-6 | A project slice appends an id that a named roadmap already lists | LOW × MEDIUM | D-8 blocks the id on both lines and names the other roadmap, so nothing runs twice; a check in the slice is left to `split-roadmaps` |
| R-7 | Reading every roadmap on each hook call slows the stop lock | LOW × LOW | `listRoadmaps` reads a handful of small files once per call; the real-run proof records the stop lock's time |

### Assumptions

- A-1: `CLAUDE_CODE_SESSION_ID` reaches the Bash calls of the coordinating session, as the hand-off
  retry already relies on (`roadmap-loop.mjs:790-793`, `guard.mjs:1032`); if it does not, D-6's refusal
  cannot fire and the skill's flag is the only guard.
- A-2: `remoteClaims` lists every branch on `origin` when no `ids` are given (`change-loop.mjs:2318-2327`), and
  `placeChange` counts every claim (`:2588-2590`); D-9 rests on both.
- A-3: no test compares the whole key set of a default run's decision JSON beyond today's keys; D-6 adds none.
- A-4: the host keeps printing a tool result's text to the transcript as `roadmapRunOf` reads it today.

### Dependencies

- ADR 0013, ADR 0014, ADR 0020 and ADR 0021, delivered (`docs/adr/`), and the archived `roadmap-coordinator`
  (the item's `after:`).
- `ADR [multi-roadmaps]` ([decisions.md](decisions.md)), approved with the plan.
- The sibling `test-map-hub-links`, merged on `main` in train 21 before the plan base (R-5); no order between
  the two changes is needed.

## Migration Plan

Nothing migrates: a repository adds `openspec/roadmaps/<name>.md` when it wants one. Rollback: revert the
change's merge; the named run files left in `<git-common-dir>/devkit/` are inert (no reader opens them) and may
be deleted by hand; a named roadmap file stays readable Markdown.
