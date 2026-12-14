<!-- devkit-stage tasks result=passed attempt=3 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Tasks

Change: `no-session-lost-names-roadmap` · Script: `devkit-lite` (no `design.md`: the how is below,
H-1 to H-13) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`, the four deltas under `specs/`). Plan base: `27e7bb82` on `main`
`9e941496`; base merged since: `origin/main` `b3470f61` (`tick-leftover-code-removal`, merged and not
yet archived, and `unsent-order-redo`).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `tasks.md`, `release.md`, `specs/roadmap-coordination/spec.md`,
`specs/roadmap-conductor/spec.md`, `specs/change-state/spec.md`, `specs/change-coordination/spec.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/no-session-lost-names-roadmap/`
the only files edited are `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
`plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/guard.mjs` (one comment),
`plugins/openspec/skills/devkit/SKILL.md` (one sentence), `docs/openspec-flow.md` (three paragraphs),
one new test fixture, `plugins/openspec/hooks/title-fixtures.mjs` (H-13), with its entry in
`scripts/test-map.json` in the same commit, and six test files:
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`,
`plugins/openspec/hooks/roadmap-named-readers.test.mjs`,
`plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`,
`plugins/openspec/hooks/change-loop-compozy.test.mjs`,
`plugins/openspec/hooks/change-loop-declared-ends.test.mjs` and
`plugins/openspec/hooks/delivery-train-boarding.test.mjs` (H-11 and H-13 name each edit). The function
`testRunCmd` and `plugins/openspec/hooks/test-slots.mjs` are not touched; the `tick` verb, `tickCmd` and
what only it called are gone since `tick-leftover-code-removal`. No test file is added or moved; the one new file is a fixture. No
version, `CHANGELOG.md` line, CI pin or ADR number is written (ADR 0034: the delivery reads
`release.md`). Every edit below is named by function, message key and test name, never by line.

Test runs: every run (a single file, a red run, a mutation run, a gate) first takes a test slot from the
coordinator and gives it back when it ends; before the run, check that
`/var/tmp/devkit-suite/whole-suite.lock` does not exist and wait (run nothing) while it does. Run test
files only through `node scripts/test-suite.mjs`, never bare `node --test`, as
`env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs ... --concurrency=3`, as a background command of
the tool, never with a shell `&`. No whole-suite run is made by this change. A gate's output saved under
`proof/` keeps the extracted lines only (each `selected` line, each failing test's name, the `suite:`
line and the exit line), never the raw log; `grep -rn "/Users/\|/home/" openspec/changes/no-session-lost-names-roadmap/proof/`
finds nothing before a proof file is committed. A scratch mutation is undone by editing the line back,
never with a git restore.

## How

### Decisions read for this plan

- ADR 0013 decision 4, its scope sentence: the run file is "one file in the repository's git directory,
  outside every working tree, holding these fields and nothing else", with the Notes that add `items`,
  `orders` and `wakes` (ADR 0054 decision 9) and `titles` (ADR 0059 decision 9). ADR 0054 decision 9,
  on ADR 0044 decision 8: "The run file gains each item's session and its order, and no longer records
  a task for a typed run; the plan names the fields." The side this change is on: `round` is a key
  inside an entry of `items`, a field already on the list; the list of the run file's fields does not
  change, so no ADR amends ADR 0013 decision 4. The two tests that pin the field list stay as they are:
  `roadmap-overlaps.test.mjs` (`RUN_FIELDS`, compared with `Object.keys(emptyRun())`) and
  `roadmap-loop-followups.test.mjs` (`UPFRONT`).
- ADR 0039 decision 2: "`/devkit roadmap [<name>] [round <k>] [<n>|stop]`, in that order. No name, or
  `default`, runs the default roadmap." Decision 3: a round run starts only the items of that round. So
  the command typed again for an item of a round run is the one that names its roadmap and its round.
- ADR 0054 decision 1: "Typed again, it starts sessions only for the items that have none (...), never
  a second one for an item with a live session." Decision 4: "Every later message to an item's session
  is a wake-up".
- ADR 0059 decisions 8 and 9: a session sets its own title once per new title; the run's session
  renames idle item sessions from `titles`. Neither says when, within a turn, the title is set, so the
  skill sentence of H-9 needs no ADR.

### H-1 The command (AC-1 to AC-4)

In `plugins/openspec/hooks/roadmap-loop.mjs`, `roadmapCommandOf` (beside `stateRow`, its only caller
today) becomes `(name, round = null)`: `/devkit roadmap`, then ` <name>` when `name` is set and is not
`default`, then ` round <round>` when `round` is a non-empty string. The number of places is never
written (ADR 0039: empty is 1), nor `default`. Its comment names the round.

### H-2 The round on the item record (AC-2, AC-4)

In `runCmd`, inside the `updateRun` callback of a typed run that is not a `stop`, right after the line
that writes a new item record for each `needs.get(id) === 'start'` id: for each id of `queue` whose
`run.items[id]` exists (a new record or a kept one), set `run.items[id].round = round` when `round` (the
`parseRoadmapArgs` result, lowercased) is not null, else `delete run.items[id].round`. A `stop` returns
earlier in the callback and `legacyStop` writes only `stopping`, so neither changes a round. `--fresh`
starts from `emptyRun()` and the rule above writes the round again. An `elsewhere` id has no record
written by this run; if an older record of it is still in `items`, the same rule applies to it.

### H-3 The round read back (AC-2, AC-4)

In `plugins/openspec/hooks/run-file.mjs`, `readSessions` keeps, on a whole item, `round` when
`isRoundLabel(e.round)` holds (imported from `./guard.mjs` beside the other names), as the last key of
the record; any other `round` (a number, an empty string, two words) is dropped and the item kept. Its
header comment names the key. `wholeItem` and `conductedOf` in `guard.mjs` do not read `round`: an item
with a round is whole there as before, so the test that holds `conductedOf` equal to `isConducted` on
the same files is unchanged.

### H-4 The texts (AC-1, AC-2, AC-5)

In `plugins/openspec/hooks/change-loop.mjs`, `MESSAGES`:

| Key | en | pt-BR |
| --- | --- | --- |
| `roadmap-no-session-lost` (edited) | `{id} lost its session: type {command} again to start a new one.` | `{id} perdeu a sessão: digite {command} de novo para abrir uma nova.` |
| `running.item-stopping` (new, after `running.item-session`) | `waits: the run is stopping` | `espera: a rodada está parando` |

With `command` `/devkit roadmap` the lost line renders byte for byte its text at the plan base.

### H-5 The lost line (AC-1, AC-2, AC-4)

In `lostCmd`, after the mark is written, the line is
`render(lang, 'roadmap-no-session-lost', { id, command: roadmapCommandOf(roadmap, <round>) })`, `<round>`
being `readRun(runFilePath(start, roadmap)).items[id]?.round ?? null` read after the update. Its JSON
(`lost`, `lines`) keeps its keys; an id the mark ignores still prints no line.

### H-6 The board's row (AC-3, AC-4, AC-5)

In `stateRow`, in the branch `s.reason?.code === 'ready' && facts.conducted`:
- a scheduled task an earlier version left beside the run's items does not change the row: the
  `running.next-tick` row is gone since `tick-leftover-code-removal`, and the merged `stateRow` joins
  that rule with this one, so a stopping run that also records such a task reads `running.item-stopping`
  like any other stopping run;
- an item with a live session (`sessionOfItem(run, e.id) !== null`) reads `running.item-stopping` when
  `f.run.stopping` is true (the run file this row reads: the board's own run, or the named roadmap's for
  a `status-roadmap-row` row, which `boardPlaces` hands as `run`), else `running.item-session`;
- else `say('running.item-no-session', { command: roadmapCommandOf(f.roadmap, run.items?.[e.id]?.round ?? null) })`:
  a change that is no item of the run has no record, so no round.
The blocks, the state and its reason `ready`, `changeState` and the JSON board do not change.

### H-7 The recheck under the lock (AC-6)

`releaseTrainClaimOnStop(input)` becomes `releaseTrainClaimOnStop(input, { afterClaimRead } = {})`: after
`if (!mine(readRun(file))) return;` and before `updateRun`, it calls `afterClaimRead?.(file)`.
`roadmapStopDecision(input, { ..., afterClaimRead })` passes it in its RS1 branch, the one caller. The
`try`/`catch` stays around both. Nothing else reads the option; the hook (`guard.mjs stop`) passes none.

### H-8 The run index (AC-8)

In `plugins/openspec/hooks/change-loop.mjs`, `stateFactsOf`: with an `index`, a file the index lacks
reads as `emptyRun()` (the index lists the default file always and every named run file that existed
when it was built, so a missing entry is a named roadmap's run file not written yet); with no index the
file is read as before. Its comment says so. In `plugins/openspec/hooks/guard.mjs`, the header comment of
`readRoadmap` drops the clause "read for the session report only"; the rest of the comment stays.

### H-9 The titles (AC-9)

In `runCmd`'s `updateRun` callback, the pruning loop over `['items', 'orders', 'wakes']` becomes
`['items', 'orders', 'wakes', 'titles']`. `OUTLIVES` keeps `titles`. In
`plugins/openspec/skills/devkit/SKILL.md`, `## Loop`, the paragraph that begins "The session's own title
is set only by", after the sentence that ends with the ToolSearch query
`select:mcp__ccd_session_mgmt__set_session_title`, gains: `It is set before the action that carries it
is carried out, so that the session shows the new stage while a long action, such as an `agent`
action's stage agent, runs.` (with `agent` in backticks). The sentence does not name the tool, so the
check of `session-titles T25` that the tool is named nowhere else holds.

### H-10 The document (AC-3, AC-5, AC-10)

In `docs/openspec-flow.md`:
- the paragraph **A session per change.**: the clause "board says of a change of a run of item sessions
  that it goes on in its own session, or that it has none and typing `/devkit roadmap` again, or
  `/devkit roadmap <name>` for a named roadmap, starts one." becomes "board says of a change of a run of
  item sessions that it goes on in its own session (that the run is stopping, while it stops), or that it
  has none and typing `/devkit roadmap` again, or `/devkit roadmap <name>` for a named roadmap, each
  followed by `round <k>` after a round run, starts one; the line said when a session is lost names the
  same command.";
- the paragraph **The run file.**: "the item sessions of an items run (`items`)" becomes "the item
  sessions of an items run (`items`, each with the round of the round run that kept it)", and "(a hold
  records when it was last written, and when it began once it is written again)" becomes "(a hold
  records when it was last written, and when it began once it is written again through its claim's
  mark)";
- the paragraph **A change's state.**: the sentence "A hold for a place, the load or a dependency that
  an item's turn records again, for the same reason and the same dependency and with no work
  handed to the session in between, keeps the time it began; a hold written before it kept that time
  began at its record." becomes "A hold for a place, the load or a dependency keeps the time it began
  only through the mark of the claim taken from it: when an item's turn claims the change from
  that hold and its drive records the same hold again, for the same reason and the same dependency and
  with no work handed to the session in between; a hold recorded with no such claim (none, one the sweep
  or `helper-release` dropped, or the session's own stale claim taken again) starts a new time, and a
  hold written before it kept that time began at its record."
The rest of each paragraph is not rewritten.

AC-10 point (3), settled: a held record written again with no claim moves `since` by design. The kept
time travels only through a claim's mark (`heldMarkOf` at the claim, `keptSinceOf` in `helperEnd`); a
record with no claim has no mark to read, so it starts a new time. This is now documented (H-10, the
change-state delta) and pinned by N23; no code changes.

### H-11 The tests that pin what changes (the search made for this plan)

The search, over every `*.test.mjs`, fixture and test helper of the repository, by key name, by literal
text and by field list:
- `roadmap-no-session-lost`: `roadmap-loop-sessions.test.mjs`, `sessions T-24 lost: marks the session
  lost, keeps the order and the wake, prints the lost line; ...` renders it with `{ id: 'a' }` only, which
  `render` refuses once the key takes `{command}`: edited to `{ id: 'a', command: '/devkit roadmap' }`;
  `sessions T-26 the nine keys: ...` pins its en text in `NEW_KEYS`: edited to the H-4 text.
  `change-loop-next.test.mjs`, `change-loop replies: no internal term in either language` and the
  `setup AC-2 replies: ...` test render every key through `renderings` with `SAMPLE`, which already holds
  `command: '/devkit roadmap alpha'`, and compare the two languages' key sets: unchanged, and they also
  render the new `running.item-stopping`. `roadmap-overlaps.test.mjs` reads key names only (`KEYS`):
  unchanged.
- `running.item-session`, `running.item-no-session` (the key `running.next-tick` is gone since
  `tick-leftover-code-removal`): the `sessions board wording:`
  tests of `roadmap-loop-sessions.test.mjs`, the `conductor AC-7 board:` test of
  `roadmap-loop-conductor.test.mjs` and `roadmap-loop status: nothing written` of
  `roadmap-loop.test.mjs`: none of their runs is stopping or a round run, so their rows stay as they are
  and they are not edited.
- The item record's field list: `sessions T-1 run file: emptyRun holds items, orders and wakes empty;
  readRun keeps an entry only when whole; ...` and `sessions T-3 run: two pending items give two
  start-session actions ...` compare an item by its five keys after a run with no round: unchanged
  (H-2 writes no `round` then). The record literals of `roadmap-loop-conductor.test.mjs` and
  `guard.test.mjs` hold no round: unchanged.
- The run file's field list: `RUN_FIELDS` (`roadmap-overlaps.test.mjs`) and `UPFRONT`
  (`roadmap-loop-followups.test.mjs`): unchanged (no field is added).
- The pruning list: `sessions T-1 OUTLIVES: ...` and `session-titles T15 AC-7 run file: ...` read
  `OUTLIVES`, which is not edited; `sessions T-8 run again after the run's end: ...` holds the dropped
  `items`, `orders` and `wakes` of an id no longer queued: unchanged.
- The skill paragraph: `session-titles T25 AC-6 skill: ...` pins it whole in `TITLE_LOOP`: edited to
  hold the H-9 sentence.
- Exact titles built with the real machine name: every one is listed and edited in H-13 (26 tests in
  five files, found by the search H-13 states).
- `stateFactsOf` and the run-file reads: `roadmap-named-readers.test.mjs`, the `board-run-index-nits`
  and `roadmap-named-nits` tests count reads with run files that exist: unchanged.
- The stop's release: the `stop-with-train-claim` tests of `roadmap-loop-sessions.test.mjs` call
  `roadmapStopDecision` with no `afterClaimRead`: unchanged.
- The edited document, by the paragraphs H-10 edits: `session-titles T26 AC-6 AC-7 AC-8 documents: ...`
  (`roadmap-loop-sessions.test.mjs`) asserts that **A session per change.** holds the five marks and
  that **The run file.** holds `` `titles` ``; `change-state ADR 0017: the documents follow` and
  `unlocated 3: the state paragraph of docs/openspec-flow.md names the unplaced change and the locate
  order` (`change-loop-remote-state-locate.test.mjs`) assert that **A change's state.** follows
  **Waiting on GitHub.**, cites ADR 0017 and holds `wrong-branch`, `chore/archive-<id>` and `the
  checkout it is called from`, and that no `(ready, waits for a place)` is left;
  `followups ADR 0014: the documents follow` (`roadmap-loop-followups.test.mjs`) asserts that a line
  starts with `**A session per change.**`. None of these phrases is in a clause H-10 edits: all
  unchanged.

New tests (no test file is added). In `roadmap-loop-sessions.test.mjs`, each with its invariant, layer
and suite in its comment, named `lost-names AC-<n> ...` (the prefix holds none of the texts the checks
below grep for) except the three wake-up tests, which AC-7 names `sessions T-43`:

| # | Test name | Layer |
| --- | --- | --- |
| N1 | `lost-names AC-1 lost: an item of the named roadmap alpha names /devkit roadmap alpha, in en and pt-BR` | `lostCmd` |
| N2 | `lost-names AC-1 lost: an item of the default roadmap names /devkit roadmap, byte for byte, in en and pt-BR` | `lostCmd` |
| N3 | `lost-names AC-2 lost: an item kept by a round run names its round, on the default and on a named roadmap` | `runCmd`, `lostCmd` |
| N4 | `lost-names AC-2 run: a round run records its round on each item of its queue, started and kept` | `runCmd` |
| N5 | `lost-names AC-2 readRun: an item keeps a round that is a round label and drops any other, the item kept` | `readSessions` |
| N6 | `lost-names AC-3 board: after a round run an item with no session names the command with its round, on the default roadmap's row and on a named roadmap's row` | `stateRow`, `boardPlaces` |
| N7 | `lost-names AC-4 run: a typed run with no round removes the round of each item it keeps, and a stop leaves it` | `runCmd` |
| N8 | `lost-names AC-4 lost and board: a run typed after a round run, a run file with no round and a change that is no item name no round` | `lostCmd`, `stateRow` |
| N9 | `lost-names AC-5 board: a ready item with a live session of a stopping items run reads that the run is stopping, and the other rows keep their words` | `stateRow` |
| N10 | `lost-names AC-5 texts: running.item-stopping renders its text in en and pt-BR, and the two differ` | `MESSAGES` |
| N11 | `lost-names AC-6 stop: a train claim another session takes between the first read and the locked update stays that session's` | `roadmapStopDecision`, `releaseTrainClaimOnStop` |
| N12 | `sessions T-43 wake bound: wakeDue repeats a ready hold's key at 30 minutes old and after, and not under` | `wakeDue` |
| N13 | `sessions T-43 wake bound: wakeDue gives no repeat for the same key recorded in the future, and a new key at once` | `wakeDue` |
| N14 | `sessions T-43 wake bound: conduct of a stopping run sends no repeat, and the next call that reaches its wake-ups sends it` | `conductCmd` |
| N17 | `lost-names AC-9 run: a typed run drops the titles of the ids that left its queue and keeps the others, and a stop drops none` | `runCmd` |
| N18 | `lost-names AC-9 skill: the loop part says to set the session's own title before carrying out the action` | `SKILL.md` |
| N19 | `lost-names AC-9 reply: with no title to tell, no project or a change the loop cannot read, the reply exits 0 with the end line and no title line` | `declaredStep`, `declaredTitle` |
| N20 | `lost-names AC-9 reply: an item whose run file stays locked gets exit 0, the end line and no title line, and the run file as it was` | `declaredTitleLine` |
| N21 | `lost-names AC-10 item-turn: this session's own stale claim taken again carries no mark` | `itemTurnCmd` |
| N22 | `lost-names AC-10 helper-release: a claim given back before the drive records its hold again starts a new time` | `helperReleaseCmd`, `helper-next`, `state` |
| N23 | `lost-names AC-10 helperEnd: a hold recorded again with no claim records no start time, and since is its record time` | `helperEnd`, `changeState` |
| N24 | `lost-names AC-9 fitTitle: the shared clip gives the title sessionTitleOf gives, for this machine's name and a 64-character one` | `title-fixtures.mjs#fitTitle` against `sessionTitleOf` |

In `roadmap-named-readers.test.mjs`:

| # | Test name | Layer |
| --- | --- | --- |
| N15 | `lost-names AC-8 collectRoadmap with neither stages nor outside reads each run file one time fewer than with stages` | `collectRoadmap` |
| N16 | `lost-names AC-8 stateFactsOf with an index reads no named run file the index lacks and gives an empty run's facts` | `stateFactsOf` |

What each asserts (every board test opens its changes with `addOpen` and reads the real `status` command, as the `sessions board wording:` tests do):
- N1: `alpha` lists `a1` in `Round 1: a`; `alpha`'s run file an items run with `a1: ITEM({ session: 'local_a1' })`; `lost --roadmap alpha --change a1` with `--lang en` and with `--lang pt-BR` gives `lines` `[render(lang, 'roadmap-no-session-lost', { id: 'a1', command: '/devkit roadmap alpha' })]`, each a literal text, never built with `render` (at the plan base `render` ignores an extra `command`, so a rendered expectation would pass there and prove nothing): en `a1 lost its session: type /devkit roadmap alpha again to start a new one.`, pt-BR `a1 perdeu a sessão: digite /devkit roadmap alpha de novo para abrir uma nova.`
- N2: the default roadmap's item `a`, the same call with `--roadmap default`: en `a lost its session: type /devkit roadmap again to start a new one.`, pt-BR `a perdeu a sessão: digite /devkit roadmap de novo para abrir uma nova.` (the texts at the plan base).
- N3: a default roadmap of two rounds (`Round 1: a` with `a`, `Round 2: b` with `b`) typed `round 1`, then `started` reports `local_a`, then `lost` of `a` names `/devkit roadmap round 1`; `alpha` of two rounds typed `alpha round 2`, `started`, `lost --roadmap alpha` of its item names `/devkit roadmap alpha round 2`; each in en and pt-BR, each line a literal text (en `a lost its session: type /devkit roadmap round 1 again to start a new one.`, pt-BR `a perdeu a sessão: digite /devkit roadmap round 1 de novo para abrir uma nova.`, and the same two forms for `a2` with `/devkit roadmap alpha round 2`), never built with `render`.
- N4: `round 1` typed: `fileOf(root).items.a.round` is `'1'`; then `started`, then `round 1` typed again with `--live local_a` (the item kept, `needs` `keep`): `items.a.round` still `'1'` and `items.a.session` `local_a`; a label typed `ROUND A` on a roadmap with `Round A: ...` records `'a'`; and a round run whose queue holds `b`, which the run file places on another machine (`placed: { b: { machine: 'other-box', at: ... } }`, so `sessionNeed` gives `elsewhere`) and which has no item record, exits 0 and writes no `items.b`.
- N5: `putRun` with items `a` (`round: '2'`), `b` (`round: 7`), `c` (`round: ''`), `d` (`round: 'x y'`): `fileOf(root).items` holds `a` with `round` `'2'`, and `b`, `c`, `d` whole with no `round` key.
- N6: after `round 1` (no session reported), `status` in en and pt-BR: `a`'s row is `render(lang, 'running.item-no-session', { command: '/devkit roadmap round 1' })`; with `alpha` typed `alpha round 2`, `a1`'s row on the default board is `render(lang, 'status-roadmap-row', { where: render(lang, 'running.item-no-session', { command: '/devkit roadmap alpha round 2' }), name: 'alpha' })`, in en literally `has no session: type /devkit roadmap alpha round 2 again to start one · roadmap alpha`.
- N7: `round 1` typed (items `a` with round `'1'`), then `started`, `conduct` (which orders `a`) and an `item-turn` claim of `a` (a live claim, so the stop does not end the run), then `stop` typed: `items.a.round` still `'1'`; then `''` typed (a run with no round, `--live local_a`): `items.a` has no `round` key.
- N8: three variants, each in en and pt-BR, every lost line a literal text, never built with `render` (en `<id> lost its session: type <command> again to start a new one.`, pt-BR `<id> perdeu a sessão: digite <command> de novo para abrir uma nova.`, with the id and command written out): (a) a run typed after a round run (N7's end state): `lost` of `a` names `/devkit roadmap` and, before the lost mark, a session-less item `b` of that run reads the board row with `/devkit roadmap`; (b) `alpha`'s run file written by `putRun` with `a1: ITEM({ session: null })` and no round: `a1`'s row names `/devkit roadmap alpha`, and with `ITEM()` its `lost` line names `/devkit roadmap alpha`; (c) after `round 1`, `b` open (`addOpen`) and listed in round 2, no item of the run: `b`'s row names `/devkit roadmap` (a `lost` of `b` prints no line, as `sessions T-24 lost: an unknown id, ...` holds).
- N9: an items run with `stopping: true`, no task, `a: ITEM()` (live session), `b: ITEM({ session: null })`, `a` and `b` open, `c` held by a live claim so the run has not ended: in en and pt-BR `a`'s row is `render(lang, 'running.item-stopping')` and holds neither `own session` nor `própria sessão`; `b`'s row is `running.item-no-session` with `/devkit roadmap`; the same run with `stopping: false` gives `a` `running.item-session`; the same stopping run with `task: TASK` (a task an earlier version left, beside the items) gives `a` `running.item-stopping`, the row of the joined rule of H-6 (the test was updated to it at the merge of `b3470f61`); `status --board`'s in-progress row of `a` keeps the state `running` with the reason `ready`. Two more variants read `stopping` from the row's own run file: `alpha` (listing `a1`, open) an items run with `stopping: true`, `a1: ITEM({ session: 'local_a1' })` and a live claim of another item, the default run not stopping: `a1`'s `status-roadmap-row` row on the default board is `render(lang, 'status-roadmap-row', { where: render(lang, 'running.item-stopping'), name: 'alpha' })` and `a`'s row `running.item-session`; and the reverse (the default run stopping, `alpha` not): `a`'s row `running.item-stopping` and `a1`'s `running.item-session` inside `status-roadmap-row`.
- N10: `render('en', 'running.item-stopping')` is `waits: the run is stopping`, `render('pt-BR', ...)` is `espera: a rodada está parando`, and they differ.
- N11: `holdingTrain()` and `stoppingStop`-style call through `stopOf(root, stoppingRun, { extra: quietInput, opts: { afterClaimRead } })`, where `afterClaimRead` writes the default run file with `train.claim` `mineClaim({ session: 'someone-else' })`: the decision is `['allow', 'stopping']` and `fileOf(root).train.claim.session` is `someone-else`, with the hold as it was.
- N12: `ordRun` with a ready github hold (`recheckAt` a minute ago) and `wakes.a` holding its key `local_a|github@<hold.at>`: at 30 and at 90 minutes old `WOKEN` gives `[{ id: 'a', key }]`; at 29 minutes it gives `[]`.
- N13: `wakes.a` with the free key and `at` an hour ahead: `[]`; with key `other` and the same future `at`: woken at once with the free key.
- N14: `itemsRoot(['a', 'b'], ...)` with `a` ordered and claimed 40 minutes ago, `wakes.a` its key recorded 40 minutes ago, `b` holding a live claim, `stopping: true`: `conduct` gives no `wake` action and `wakes.a` as it was; after `patchFile` sets `stopping: false`, `conduct` gives the `wake` of `a` and rewrites `wakes.a.at`.
- N15: `collected(three, {})` and `collected(three, { stages: true })`: the reads of the first are the second's minus one for each file (`[default, alpha]`), and both are written as literals measured at the plan base before H-8 (the call with neither reads the files only as `collectRoadmap` itself does).
- N16: `twoRoadmaps()`-style project with `alpha` listing `a1` to `a3`, the default run file written and `alpha`'s not: with `index = RUN.runIndexOf(root)` (no `alpha` entry), `countReads([alphaFile], ...)` over `CHANGE.stateFactsOf(root, id, { roadmapIds, index })` for the three ids counts 0 reads, and each result equals `CHANGE.runFactsOf(RUN.emptyRun(), id, { onRoadmap: true })`; the same three calls with no index count 3 (one per id, as before).
- N17: a default roadmap of `Round 1: a` and `Round 2: b`, the run file with `titles` for `a` and `b` and items for both; `stop` typed (conducted, nothing pruned): both titles kept; then `round 1` typed: `titles` keys `['a']`, `titles.a` as it was.
- N18: the `## Loop` section of `SKILL.md` (as `session-titles T25` cuts it) holds the H-9 sentence, and the sentence comes after the paragraph's ToolSearch query.
- N19: (a) `declaredStep` (exported by `change-loop.mjs`) called with a cwd that holds no `openspec/` folder (a `tmpFolder` of its own), key `blocked`, params `{ id: 'a', why: 'base-conflict', error: 'x' }`: `code` 0, first line `devkit-end: a blocked`, the reply's text next, no line starting `devkit-title:`; (b) the same reply through `changeLoopModule.main(['reply', 'blocked', ...])` in a project whose change `a` has a folder whose `.openspec.yaml` names a script the project does not have (`schema: nope`), so `nextAction` throws inside `declaredTitle`: the same three assertions.
- N20: `openItem(before)` (an ordered item with a live session), the run file's lock (`runLockPath(runFilePath(root))`) created before `reply blocked`: exit 0, first line `devkit-end: a blocked`, no `devkit-title:` line, the run file byte-equal, and the call ends within 10 seconds (the lock's 3-second wait).
- N21: `hsOrdered({ claims: { aa: { session: 'local_a', at: minutes(-600), heartbeat: minutes(-600), held: { kind: 'load', since: hsAgo(30), after: null } } } })`: `item-turn` claims `aa` and `Object.keys(fileOf(root).claims.aa)` is `['session', 'at', 'heartbeat']`.
- N22: `hsOrdered({ holds: { aa: hsLoad(first) } })`; `item-turn` claims with the mark; `helper-release --change aa`; `item-turn` claims again with no mark; `helper-next` with load 95 ends `{ state: 'running', why: 'load' }`; `hsSinceOfState(root, 'aa')` is not `first` and equals `fileOf(root).holds.aa.at`.
- N24: for `machine` this machine's name and `'m'.repeat(64)`, for the marks `TITLE_MARK.working` and `TITLE_MARK.waiting`, the stage ids `proposal` (title word `plan`) and `retro` and the ids `a` and `proj-482-add-login` with key `PROJ-482`, `fitTitle(<the full title written out>)` equals `sessionTitleOf({ mark, machine, stage, key, id, lang: 'en' })`, and for the 64-character name it holds exactly 59 code points.
- N23: `runWith` with `holds.a` a load hold whose `since` is 30 minutes ago and no claim; `ROADMAP_LOOP.helperEnd(run, 'a', { kind: 'held', held: { why: 'load' } }, { now: minutes(-1), standing: { answers: [], delegations: {} } })`: `run.holds.a` has no `since` key, `run.holds.a.at` is `minutes(-1)`, and `changeState`'s `since` for those facts is `minutes(-1)`.

### H-13 The exact titles on a long machine name (AC-9)

The search: every test block of every `*.test.mjs` and test fixture of the suite's folders that builds a
title holding a mark (`🏃`, `💤`, `🙋`, `🚂`, `🏁`) from the real machine name (`thisMachine()`, or the
local `M` and `thisBox()` bound to it), and every module-level helper that does (none). `session-titles
T2` and `session-titles T8` of `change-loop-remote-state-budget.test.mjs` are left out: they build their
titles through `titleAt` with a machine of their own (`box-a`, `'m'.repeat(50)`), not this machine's. The
26 tests, which H-13's pattern below selects and nothing else:

| File (`plugins/openspec/hooks/`) | Tests |
| --- | --- |
| `change-loop-compozy.test.mjs` | `followups AC-14 next: every action of change-loop next carries the icon of its stage and its session title` |
| `change-loop-declared-ends.test.mjs` | `session-titles T34 AC-2 reply: ...` |
| `change-loop-remote-state-budget.test.mjs` | `change-state AC-7 next: every action carries its state ...` (its title table), `session-titles T10 AC-1 next: ...`, `session-titles T11 AC-1 next: ...`, `session-titles T12 AC-5 next: ...`, `session-titles T14 AC-3 next: ...` |
| `delivery-train-boarding.test.mjs` | `session-titles T13 AC-2 next: ...`, `session-titles T30 AC-2 next: ...` |
| `roadmap-loop-sessions.test.mjs` | `sessions T-3 run: two pending items give two start-session actions ...`, `sessions T-3 run: the name keeps an id of 30 characters to 19, ...`, and `session-titles` T16, T17, T18, T19, T20, T21, T23, T27, T28, T29, T33, T35, T36, T37 and T38 |

H-13's pattern (`--test-name-pattern`):
`^(followups AC-14 next|change-state AC-7 next|sessions T-3 run: (two pending|the name keeps)|session-titles T(10|11|12|13|14|16|17|18|19|20|21|23|27|28|29|30|33|34|35|36|37|38) )`.

The one shared clipping approach: a new fixture, `plugins/openspec/hooks/title-fixtures.mjs`, exports
`fitTitle(text)`: the text itself when it holds at most 59 code points, else its first 59 code points
with the trailing spaces and middle dots dropped (`/[ ·]+$/u`), the cut `sessionTitleOf` makes, written
out with the literal 59 so a change of `TITLE_MAX` fails these tests. It makes no temporary folder and
calls no git. `scripts/test-map.json` gains, in `files` and in the same edit, the key
`plugins/openspec/hooks/title-fixtures.mjs` listing the five test files above (sorted), as the other
fixtures' entries do, inserted between the keys `plugins/openspec/hooks/test-slots.mjs` and
`plugins/openspec/hooks/train-head-scratch-fixtures.mjs` (the keys are sorted), so no line of a
neighbour changes. The rule, for each of the 26 tests: every title it builds from the real machine
name goes through `fitTitle`, whether it is an expected value (`assert.equal`, `renameTo`, a table
cell) or an input the code compares with what it computes (`titleRec`, `openItem`, `liteApprovalItem`,
`upChange` titles); a prefix read with `startsWith` is `fitTitle`'s result too; a line that wraps a title
(`devkit-title: ${title}`) wraps `fitTitle(title)`. Nothing else in the tests changes. N24 holds
`fitTitle` equal to `sessionTitleOf`'s cut.

The long-name proof: the preload `/var/tmp/ns/long-host.mjs`, written by the conducting session outside
the repository, holds four lines: `import os from 'node:os';`,
`import { syncBuiltinESMExports } from 'node:module';`, `os.hostname = () => 'm'.repeat(64);` and
`syncBuiltinESMExports();`. Run through `NODE_OPTIONS=--import=/var/tmp/ns/long-host.mjs`, every test
process (and every process it spawns) gets the 64-character name, the longest `MACHINE_NAME` allows, so
the 26 tests are red before the edits (3.1) and green after (3.4).

### H-12 The test table (each variant of each criterion)

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | a named roadmap, en | N1, which asserts en and pt-BR each; the real run of 4.3, case 2 |
| AC-1 | a named roadmap, pt-BR | N1, the same test |
| AC-1 | the default roadmap, en and pt-BR, byte for byte | N2, which asserts each language; `sessions T-24 lost: marks the session lost, ...` (edited); the real run of 4.3, case 1 |
| AC-2 | a round run of the default roadmap | N3, which asserts both roadmaps in both languages; N4 (the record written on a started and on a kept item); the real run, case 3 |
| AC-2 | a round run of a named roadmap | N3, the same test; the real run, case 4 |
| AC-2 | the round read back (valid kept, invalid dropped) | N5 |
| AC-2 | a queue id held elsewhere, with no item record | N4, the same test, which asserts it |
| AC-3 | a round run, default roadmap's row, en and pt-BR | N6, which asserts both rows in both languages; the real run, case 3 |
| AC-3 | a round run, a named roadmap's row on the default board | N6, the same test; the real run, case 4 |
| AC-4 | a run typed with no round after a round run (record removed; a stop keeps it) | N7 (the record), N8 (a), both messages; the real run, cases 5 and 8 |
| AC-4 | a run file that records no round | N8 (b), both messages |
| AC-4 | an open change that is no item of the run | N8 (c), the board row; the lost line prints nothing for it (`sessions T-24 lost: an unknown id, ...`) |
| AC-5 | a stopping items run, a ready item with a live session, en and pt-BR | N9, which asserts each language; N10 (the texts); the real run, case 6 |
| AC-5 | negatives: not stopping; stopping with no session; stopping with a task; the state's reason | N9, the same test, which asserts each; the real run, cases 6 and 7 |
| AC-5 | `stopping` read from the row's own run file: `alpha` stopping and the default not, and the reverse | N9, the same test, which asserts both |
| AC-6 | the claim taken by another session between read and lock | N11; the mutation of 2.6 (N11 red without the recheck) |
| AC-7 | a repeat with a ready-hold key (at and after 30 minutes; not under) | N12 |
| AC-7 | a record dated in the future (same key; new key) | N13 |
| AC-7 | a call that returns before its wake-ups, then one that reaches them | N14; the real run, case 9; the spec delta `roadmap-conductor` ("A wake-up goes once per state ...", "A call that returns before its wake-ups sends none") |
| AC-8 | a call with neither `stages` nor `outside` | N15 |
| AC-8 | a named run file not written yet, three ids, with and without an index | N16 |
| AC-8 | the `readRoadmap` comment | the grep check of 2.4 |
| AC-9 | the titles of ids that left the queue; a stop prunes nothing | N17 |
| AC-9 | the skill sentence | N18; `session-titles T25 AC-6 skill: ...` (edited) |
| AC-9 | exact titles on a long machine name: the 26 tests of H-13, on this machine's name | the gates of 3.6 and 4.7 (the edited files are own files) |
| AC-9 | the same 26 tests on a 64-character machine name, red before H-13's edits and green after | the long-name runs of 3.1 (red before the edits) and 3.4 (green after them) |
| AC-9 | `fitTitle` follows the code's cut | N24 |
| AC-9 | `declaredTitle` null: no project; a change the loop cannot read | N19, which asserts each; the mutation of 2.7 |
| AC-9 | the empty title around `writeRun` (the lock) | N20; the mutation of 2.7 |
| AC-10 | this session's own stale claim taken again | N21; the mutation of 2.8 |
| AC-10 | a claim `helper-release` gave back | N22 |
| AC-10 | a claim the sweep dropped | `sessions T-23 conduct: ... a stale claim is deleted ...` (the sweep drops it) and `hold-since D-1 item-turn: ...`, variant "no claim and no hold" (the next claim carries no mark), unchanged |
| AC-10 | point (3): a hold recorded with no claim | N23 |
| AC-10 | the wording | the grep checks of 2.9 |

Estimate: optimistic 6 h, likely 9.5 h, pessimistic 14 h.

| Component | Hours | Type | Risk |
| --- | --- | --- | --- |
| H-1 to H-6 and N1 to N10, the edits of T-24 and T-26 | 2.5 | Core | MEDIUM |
| H-7 and N11, its mutation | 0.5 | Testing | LOW |
| N12 to N14 | 0.5 | Testing | LOW |
| H-8 and N15, N16 | 0.5 | Core | LOW |
| H-9, N17 to N20, T25 edit, mutations | 1 | Testing | MEDIUM |
| H-13: `title-fixtures.mjs`, its map entry, the 26 title tests, N24, the long-name runs | 2 | Testing | MEDIUM |
| N21 to N23, mutation | 0.5 | Testing | LOW |
| H-10, the deltas' wording checks | 0.5 | Documentation | LOW |
| Gates, the real run, the evidence gate | 1.5 | Integration | MEDIUM |

Risks:
- The stopping fixture of N9 ends the run (no live claim) and the row leaves the under-way block
  (MEDIUM × LOW). Mitigation: N9 keeps `c`'s live claim; the red run of 1.2 shows N9 failing only on the
  row's words, else the conducting session is told before H-6.
- The long-name preload of 3.1 does not reach the test processes (`NODE_OPTIONS` not passed on by
  `scripts/test-suite.mjs`) (LOW × MEDIUM). Mitigation: 3.1 must be red before the edits of 3.3;
  a run that is green there proves the preload did not reach, and the conducting session reports it
  before any other step.
- With a 64-character name two titles of one test that differ only after the 59th code point become
  one title, so a test whose case needs them to differ (a rename that is due, a title printed again)
  cannot hold that case at that length (MEDIUM × MEDIUM). Mitigation: the run of 3.4 names each such
  test; the implementer edits none of them beyond H-13's rule, and the conducting session brings the
  list to the coordinator before 3.4 is ticked (it is a finding of the clip rule, not of this plan).
- N19 (b)'s `schema: nope` does not make `nextAction` throw (LOW × LOW). Mitigation: the mutation of
  2.7 shows whether the catch is reached; if not, the implementer picks another unreadable change
  (a `.openspec.yaml` that is no YAML mapping) and says so in `evidence.md`.
- A test outside the H-11 search pins the lost line or the board's rows (LOW × LOW). Mitigation: the
  phase gates select every `direct` test of the edited modules; a red test there is reported to the
  conducting session before it is edited.

Assumptions: the coordinator's recommended reading of AC-4's open case (`requirements.md`,
Assumptions) holds; `/var/tmp` is writable for `TMPDIR` and the scratch project; the base gains no edit of
`stateRow`, `lostCmd` or `runCmd`'s callback before the plan approval (else the conducting session
merges the base and the plan is checked again).

## 1. The command to type again and the stopping row (phase 1)

- [x] 1.1 Write N1 to N10 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` and edit `sessions T-24 lost: marks the session lost, ...` (the lost line rendered with `command: '/devkit roadmap'`) and `sessions T-26 the nine keys: ...` (`NEW_KEYS['roadmap-no-session-lost']` the H-4 en text), before H-1 to H-6; check: `grep -c "^test('lost-names AC-[1-5] " plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 10 (the ten new tests, and no other), and `grep -c "roadmap-no-session-lost', { id: 'a', command: '/devkit roadmap' }" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 1 (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.2 Conductor: run `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^(lost-names AC-[1-5] |sessions T-24 lost|sessions T-26 )" --concurrency=3` before H-1 to H-6; check (red, expected to fail): it exits non-zero with N1, N3, N4, N5, N6, N7, N8, N9, N10 and `sessions T-26 the nine keys: ...` failing and N2 and the three `sessions T-24 lost` tests passing (N8 fails on its literal lost lines of variant (b), which still say the bare `/devkit roadmap` at the plan base), extracted lines in `proof/red-phase-1.txt` (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.3 Make H-1, H-2, H-3, H-5 and H-6 in `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/run-file.mjs`; check: `grep -c "const roadmapCommandOf = (name, round = null)" plugins/openspec/hooks/roadmap-loop.mjs` prints 1, `grep -c "roadmapCommandOf(" plugins/openspec/hooks/roadmap-loop.mjs` prints 2 (its two callers, `stateRow` and `lostCmd`; the definition reads `roadmapCommandOf = (`), `grep -c "isRoundLabel(e.round)" plugins/openspec/hooks/run-file.mjs` prints 1, and `git diff origin/main -- plugins/openspec/hooks/guard.mjs` prints nothing yet (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.4 Make H-4 in `plugins/openspec/hooks/change-loop.mjs`; check: `grep -c "{command}" plugins/openspec/hooks/change-loop.mjs` prints 6 (4 at the plan base), `grep -c "'running.item-stopping'" plugins/openspec/hooks/change-loop.mjs` prints 2, and `grep -c "type /devkit roadmap again to start a new one" plugins/openspec/hooks/change-loop.mjs` prints 0 (AC-1, AC-2, AC-5)
- [x] 1.5 Conductor: run the command of 1.2 again; check: it exits 0 with the ten `lost-names AC-[1-5]` tests, the three `sessions T-24 lost` tests and `sessions T-26 the nine keys: ...` passing, extracted lines in `proof/green-phase-1.txt` (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.6 Make the first item of H-10 (the paragraph **A session per change.**) in `docs/openspec-flow.md`; check: `grep -c "that the run is stopping, while it stops" docs/openspec-flow.md` prints 1, `grep -c "followed by \`round <k>\` after a round run" docs/openspec-flow.md` prints 1, and `python3 scripts/check.py` exits 0 (AC-3, AC-5)
- [x] 1.7 Gate: `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, and `python3 scripts/check.py` exits 0 (each its own `pass` row of `evidence.md`); the test run's `selected` lines, `suite:` line and exit line saved in `proof/own-files-direct-1.txt`; covers AC-1, AC-2, AC-3, AC-4, AC-5

## 2. The small lines (phase 2)

- [x] 2.1 Write N11 to N14 and N17 to N23 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` and N15, N16 in `plugins/openspec/hooks/roadmap-named-readers.test.mjs`; edit `session-titles T25 AC-6 skill: ...` (`TITLE_LOOP` with the H-9 sentence); all before H-7 to H-9 (the exact-title tests are phase 3's); check: `grep -c "^test('lost-names AC-" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 18 (N1 to N11 and N17 to N23), `grep -c "^test('sessions T-43" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 13 (10 at the plan base, and N12 to N14), and `grep -c "^test('lost-names AC-8 " plugins/openspec/hooks/roadmap-named-readers.test.mjs` prints 2 (AC-6, AC-7, AC-8, AC-9, AC-10)
- [x] 2.2 Conductor: run `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-named-readers.test.mjs --test-name-pattern="^(lost-names AC-([6-9]|10) |sessions T-43 |session-titles T25 )" --concurrency=3` before H-7 to H-9; check (red, expected to fail): it exits non-zero with N11, N16, N17, N18 and `session-titles T25 AC-6 skill: ...` failing and N12 to N15, N19 to N23, and the ten base `sessions T-43` tests passing, extracted lines in `proof/red-phase-2.txt` (AC-6, AC-7, AC-8, AC-9, AC-10)
- [x] 2.3 Make H-7 in `plugins/openspec/hooks/roadmap-loop.mjs`; check: `grep -c "afterClaimRead?.(file)" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 and `grep -c "releaseTrainClaimOnStop(input, { afterClaimRead })" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 (AC-6)
- [x] 2.4 Make H-8 in `plugins/openspec/hooks/change-loop.mjs` and `plugins/openspec/hooks/guard.mjs`; check: `grep -c "for the session report only" plugins/openspec/hooks/guard.mjs` prints 0 (1 at the plan base), `git diff origin/main -- plugins/openspec/hooks/guard.mjs | grep -c "^[-+][^-+]"` prints 2 (one comment line out, one in), and `git diff origin/main -- plugins/openspec/hooks/guard.mjs | grep "^+" | grep -vc "^+++ \|^+//"` prints 0 (no code line) (AC-8)
- [x] 2.5 Make H-9 in `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/skills/devkit/SKILL.md`; check: `grep -c "\['items', 'orders', 'wakes', 'titles'\]" plugins/openspec/hooks/roadmap-loop.mjs` prints 1, `grep -c "It is set before the action that carries it is carried out" plugins/openspec/skills/devkit/SKILL.md` prints 1, and `grep -c "set_session_title" plugins/openspec/skills/devkit/SKILL.md` prints the same number as at the plan base (`git show origin/main:plugins/openspec/skills/devkit/SKILL.md | grep -c set_session_title`) (AC-9)
- [x] 2.6 Conductor: prove N11 by mutation. With H-7 made, replace `if (mine(run)) run.train = ...` in `releaseTrainClaimOnStop`'s `updateRun` callback by the same assignment with no `if (mine(run))` as a scratch edit, run `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^lost-names AC-6 " --concurrency=3`, then edit the line back; check (red, expected to fail): the run exits non-zero with N11 failing on the claim's session, extracted lines in `proof/mutations.txt`, and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` after the edit back equals the diff before the scratch edit (AC-6)
- [x] 2.7 Conductor: prove N19 and N20 by mutation, one at a time, each edited back by hand: (a) in `declaredTitle` both `return null` (the no-project branch and the `catch`) return `'mutant'`, and the run of `--test-name-pattern="^lost-names AC-9 reply: with no title"` on `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` fails on both of N19's variants; (b) in `declaredTitleLine` the `catch { return ''; }` around `writeRun` returns `titleLine(title)`, and the run of `--test-name-pattern="^lost-names AC-9 reply: an item whose run file stays locked"` fails N20; each run as `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern=... --concurrency=3`; check (red, expected to fail): both runs exit non-zero as said, their lines appended to `proof/mutations.txt`, and `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` after the edits back equals the diff before them (AC-9)
- [x] 2.8 Conductor: prove N21 by mutation: in the `item-turn` claim's `updateRun` callback, `liveClaim(other, at) && other.session === session ? other.held : null` loses its `liveClaim(other, at) &&` as a scratch edit, the run of `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^lost-names AC-10 item-turn" --concurrency=3` follows, then the edit back; check (red, expected to fail): the run exits non-zero with N21 failing on the claim's keys, lines appended to `proof/mutations.txt`, and the diff of `roadmap-loop.mjs` after the edit back equals the diff before it (AC-10)
- [x] 2.9 Make the second and third items of H-10 in `docs/openspec-flow.md`; check: `grep -c "keeps the time it began only through the mark of the claim taken from it" docs/openspec-flow.md` prints 1, `grep -c "written again through its claim's mark" docs/openspec-flow.md` prints 1, `grep -c "each with the round of the round run that kept it" docs/openspec-flow.md` prints 1, `git diff --numstat origin/main -- docs/openspec-flow.md` counts 3 added lines and 3 deleted (the three paragraphs, each one line), and `python3 scripts/check.py` exits 0 (AC-10, AC-2)
- [x] 2.10 Conductor: run the command of 2.2 again; check: it exits 0 with every test it selects passing, extracted lines in `proof/green-phase-2.txt` (AC-6, AC-7, AC-8, AC-9, AC-10)
- [x] 2.11 Gate: `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, and `python3 scripts/check.py` exits 0 (each its own `pass` row of `evidence.md`); the test run's `selected` lines, `suite:` line and exit line saved in `proof/own-files-direct-2.txt`; covers AC-6, AC-7, AC-8, AC-9, AC-10

## 3. The exact titles on a long machine name (phase 3)

- [x] 3.1 Conductor: write the preload of H-13 outside the repository (`/var/tmp/ns/long-host.mjs`) and, before any edit of this phase, run `env TMPDIR=/var/tmp/ns NODE_OPTIONS=--import=/var/tmp/ns/long-host.mjs node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs --test-name-pattern="<H-13's pattern>" --concurrency=3`; check (red, expected to fail): it exits non-zero with tests of H-13's list failing on their titles, the failing names among its extracted lines in `proof/long-name-red.txt`; a run that is green here means the preload did not reach and is reported before 3.2 (AC-9)
- [x] 3.2 Write `plugins/openspec/hooks/title-fixtures.mjs` and its `files` entry in `scripts/test-map.json` in the same edit (H-13), and N24 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: `grep -c "^export function fitTitle" plugins/openspec/hooks/title-fixtures.mjs` prints 1, `grep -c "title-fixtures.mjs" scripts/test-map.json` prints 1, `grep -c "^test('lost-names AC-9 fitTitle" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 1, and `grep -rc "tmpFolder\|spawn\|execGit" plugins/openspec/hooks/title-fixtures.mjs` prints 0 (AC-9)
- [x] 3.3 Edit the 26 tests of H-13 in their five files by H-13's rule; check: `grep -c "from './title-fixtures.mjs'" <file>` prints 1 for each of the five files, `git diff <P2> -- <the five files> | grep "^-" | grep -vc "^---\|[🏃💤🙋🚂🏁]\|^-import"` prints 0, `<P2>` being the commit that closes phase 2 (the conducting session's commit after gate 2.11, which is `HEAD` while phase 3 is uncommitted), so the diff holds this phase's edits only and not phase 1's and 2's (a removed line is a title line or an import line only), and `python3 scripts/check.py` exits 0 (AC-9)
- [x] 3.4 Conductor: run the command of 3.1 again on the edited files; check: it exits 0 with every test it selects passing, extracted lines in `proof/long-name-green.txt`; a test that fails only because two of its titles became one under the cut is listed there by name and brought to the coordinator before this box is ticked (H-13, risks) (AC-9)
- [x] 3.5 Conductor: run `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs --test-name-pattern="<H-13's pattern>|^lost-names AC-9 fitTitle" --concurrency=3` with no preload; check: it exits 0, extracted lines in `proof/long-name-green.txt` under a heading of their own (AC-9)
- [x] 3.6 Gate: `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, and `python3 scripts/check.py` exits 0 (each its own `pass` row of `evidence.md`); the test run's `selected` lines, `suite:` line and exit line saved in `proof/own-files-direct-3.txt`; covers AC-9

## 4. Validation (the evidence gate)

- [x] 4.1 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md`, `plugins/openspec/hooks/title-fixtures.mjs`, `scripts/test-map.json`, the six test files of the header (`roadmap-loop-sessions`, `roadmap-named-readers`, `change-loop-remote-state-budget`, `change-loop-compozy`, `change-loop-declared-ends`, `delivery-train-boarding`, each `.test.mjs` under `plugins/openspec/hooks/`) and files under `openspec/changes/no-session-lost-names-roadmap/`; `git diff origin/main -- scripts/test-map.json | grep -c "^[-+] "` prints 7 (H-13's entry: its key line, its five test lines and its closing line, all added) and `git diff --stat origin/main -- plugins/openspec/hooks/test-slots.mjs` prints nothing; and `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs | grep -c "^@@.*function testRunCmd"` prints 0 (a hunk header names the function that holds it, so no hunk is inside `testRunCmd`)
- [x] 4.2 Check the run file's fields; check: `git diff origin/main -- plugins/openspec/hooks/run-file.mjs | grep -c "^[-+].*export const emptyRun"` prints 0 and `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs | grep -c "^[-+]export const OUTLIVES"` prints 0 (AC-2, AC-9)
- [x] 4.3 Conductor: the real-run proof `proof/real-run.txt`, on a scratch project made with `mktemp -d` under `/var/tmp` (deleted at the end) with a default roadmap `Round 1: a`, `a`, `b` / `Round 2: c` and the named roadmap `alpha` with `Round 1: a1` / `Round 2: a2`, each item a change folder, the real `roadmap-loop.mjs` commands of this worktree (`run` with the words on standard input and `--session`, `started`, `conduct`, `item-turn`, `lost`, `status`), in en and pt-BR: case 1, the default roadmap typed with no round, `lost` of `a` (`/devkit roadmap`); case 2, `alpha` typed with no round, `lost` of `a1` (`/devkit roadmap alpha`); case 3, `round 1` typed, the board row of `a` before `started` and `lost` of `a` after it (`/devkit roadmap round 1`); case 4, `alpha round 2` typed, the default board's row of `a2` and its `lost` (`/devkit roadmap alpha round 2`); case 5, the default typed again with no round, the row and `lost` of `b` (`/devkit roadmap`); case 6, a stopping run (the default roadmap typed with `2` places, `started` for `a` and `b`, `conduct` orders both, `item-turn` claims `a`, `stop` typed): the row of `b`, ordered, unclaimed and with a live session, reads `waits: the run is stopping` and `espera: a rodada está parando`, while the row of `c`, whose start was never reported (no session), reads `has no session: type /devkit roadmap again to start one`; case 7, the run file of case 6 given a `task` record by hand (no typed run writes one) and the real `status` read: `b`'s row still reads `waits: the run is stopping` and `espera: a rodada está parando`, as in case 6 (a task beside the items no longer changes the row, H-6); case 8, a fresh scratch run typed `round 1`, `started` for `a`, `conduct`, `item-turn` claims `a`, `stop` typed: `node -e` prints the run file's `items.a.round`, `1`; case 9, the stopping run of case 6 with `orders.b.claimedAt` set and `wakes.b` holding `b`'s free key recorded 40 minutes ago, both written by hand: `conduct` prints no `wake` action and `wakes.b` is as written; each case's heading names the commit it ran at, its lines are the command's printed lines and its exit line; check: `grep -c "/devkit roadmap alpha round 2" proof/real-run.txt` prints at least 2, `grep -c "the run is stopping" proof/real-run.txt` prints at least 2 (cases 6 and 7), `grep -c "next tick" proof/real-run.txt` prints 0, and the case 9 lines hold no `"kind":"wake"`, and `grep -rn "/Users/\|/home/" proof/real-run.txt` prints nothing (AC-1, AC-2, AC-3, AC-4, AC-5, AC-7)
- [x] 4.4 Conductor: merge the base (`origin/main`, fetched by the conducting session) right before the evidence gate; if the merge brings an edit of a file of 4.1, run the gate commands of 1.7, 2.11 and 3.6 again first; check: `git merge-base --is-ancestor origin/main HEAD` exits 0
- [x] 4.5 Gate: `openspec validate no-session-lost-names-roadmap --type change --strict` exits 0, its own `pass` row of `evidence.md`
- [x] 4.6 Gate: `python3 scripts/check.py` exits 0 after the last merge of the base, its own `pass` row of `evidence.md`
- [ ] 4.7 Gate: `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --concurrency=3` green, run after the last merge of the base (the evidence gate); its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8, AC-9, AC-10

## Workflow follow-up

- At the archive, the change's own line `no-session-lost-names-roadmap` of
  `openspec/roadmaps/coordinator.md` is ticked through the loop (the delivery's `tick-roadmap` step), and
  in the same archive commit each absorbed line is ticked by hand with ` (delivered by
  no-session-lost-names-roadmap)` added at the line's end: `board-stopping-run-row`,
  `stop-release-recheck-untested`, `wake-redo-review-nits`, `board-run-index-review-nits` and
  `session-titles-nits` in `openspec/roadmaps/coordinator.md`, and `hold-since-nits` in
  `openspec/roadmaps/panels.md`. No task of this plan ticks a line.
- A nit found while delivering is fixed inside this package, or noted for the retro; no new roadmap
  line.
- Archive the change after the review bench approves it; the delivery writes the version and the
  changelog entry from `release.md`.
