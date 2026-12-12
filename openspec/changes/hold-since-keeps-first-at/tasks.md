<!-- devkit-stage tasks result=passed attempt=2 commit=76bd165019e3a2a50d9ddab10752793fd818aa2f -->
# Tasks

Change: `hold-since-keeps-first-at` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-6) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`). Plan base: `76bd1650` on `main` `fdc8897b`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/change-state/spec.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/hold-since-keeps-first-at/`
the files edited are `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
`plugins/openspec/hooks/change-loop.mjs`, `docs/openspec-flow.md` and three existing test files
(`plugins/openspec/hooks/change-state-since.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`): sixteen tests added, no existing test
edited. No test file is added or moved, so `scripts/test-map.json` is not edited: its `direct` entries
already select `change-state-since.test.mjs` and `roadmap-loop-sessions.test.mjs` for `roadmap-loop.mjs`
and `change-loop.mjs`, and `roadmap-loop-conductor.test.mjs` and `roadmap-loop-sessions.test.mjs` for
`run-file.mjs`. No message key is added. No version, `CHANGELOG.md` line, catalog line or CI pin is
written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).

Order with tick-skips-unreadable-line. That change (run on another machine) edits `tickCmd` and
`collectRoadmap`, adds `readAction` in `roadmap-loop.mjs` and adds tests to
`roadmap-loop-conductor.test.mjs`, and it lands on `main` first. Every task here up to 1.5 may be done
before it lands. Once it has landed, and before the evidence gate (task 1.6), this branch merges
`origin/main`; if the merge brings tick-skips-unreadable-line's files, tasks 1.3 and 1.5 are checked
again on the merged tree before 1.6 runs. This change's edit of `tickCmd` stays limited to the
claim's lines (H-1): it touches no other line of `tickCmd`, and neither `collectRoadmap` nor
`readAction`. Line numbers in H-1 to H-4 are the plan base's (`76bd1650`); after that merge each place
is found by its function and the text quoted, never by the number. No check below counts the whole
of a test file, the message table or a line number: each counts only what this branch adds against
`origin/main`, so the merge does not change its result.

Test runs. Every task whose check runs a test (1.2, 1.5, 1.6, 1.8) is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/hs`. Every
run is `env TMPDIR=/var/tmp/hs node scripts/test-suite.mjs ... --concurrency=3`, a background command
of the tool, never a shell `&`, never bare `node --test`, and none runs while `whole-suite.lock` is
held or a train's whole suite runs on the machine; the `--own-files` run of task 1.6 runs only under a
suite slot the coordinator grants. The gate rows of `evidence.md` copy the gate command as written in
the task; `env TMPDIR=...` and `--concurrency=3` go in the result column. A run's output saved under
`proof/` keeps the extracted lines only (each `selected` line, each failing test's name, the `suite:`
line and the exit line), never the raw log; `grep -rn "/Users/\|/home/" openspec/changes/hold-since-keeps-first-at/proof/`
finds nothing before the first commit.

No test was run while this plan was written: the red and green at the base below are read from the
code, and task 1.2's run is their proof.

## How

- **H-1 The mark a claim keeps, and the time a record keeps** (`plugins/openspec/hooks/roadmap-loop.mjs`).
  - Line 52 at the plan base (the third line of the `./change-loop.mjs` import, starting `MESSAGES,`)
    gains `sinceOf` at its end. Lines 40, 50 and 51 are not edited (H-6).
  - Two exported pure functions, with one comment each, placed right before the comment block of
    `helperEnd` (line 1961 at the plan base):
    - `heldMarkOf(hold)`: `null` unless `hold` is an object whose kind is one `changeState` reads a
      time from, tested as `Object.hasOwn(HELD_TEXT, \`held-${hold.kind}\`)` (`place`, `load`, `after`:
      the table S13 reads, so the two cannot drift); else `{ kind, since, after }` with
      `since = sinceOf(hold.since) ?? sinceOf(hold.at)` (`null` there gives `null`, no mark) and
      `after = hold.params?.after ?? null` for `after`, `null` for the other two.
    - `keptSinceOf(mark, held, now)`: `held` is a held action's `held` (`{ why, after? }`). The mark's
      `since` when `mark` is an object, `mark.kind === held.why`, `(mark.after ?? null) === (held.after ?? null)`,
      `sinceOf(mark.since)` is not `null` and `Date.parse` of it is earlier than `Date.parse(now)`;
      else `null`.
  - `tickCmd`, the claim write (lines 1743 and 1744 at the plan base): `const held = heldMarkOf(cur.holds[id]);`
    before the claim, and the claim `{ session, at: now, heartbeat: now, ...(held ? { held } : {}) }`;
    `delete cur.holds[id]` stays. `tickCmd` only claims an item with no live claim, so there is no
    earlier mark to keep.
  - `itemTurnCmd`, the claim write (lines 1795 to 1798 at the plan base): the mark is
    `heldMarkOf(cur.holds[id])`, else, when `other` is this session's live claim
    (`liveClaim(other, at) && other.session === session`), `other.held` when it is set; the claim
    carries it as `tickCmd`'s does. Every other line of the function is unchanged.
  - `helperEnd` (lines 1964 to 1995 at the plan base):
    - the `held` branch: `const since = keptSinceOf(run.claims[id]?.held, action.held, now);` read
      before `hold(...)` deletes the claim, and the hold written with `since` (as its last key) only
      when `since` is not `null`; its `at` stays `now`, its `recheckAt` and `params` as today;
    - the path of an action that is neither held nor an end (the last three lines: a stage, a session
      step, a grill, a start, all work handed to the session): `delete run.claims[id].held` when the
      claim exists, before the action is returned. The `end` branch already deletes the claim.
  - `helperNext`, one added line and nothing else: a `start` that `openingOf` gives is work handed to
    the session (requirements.md, question 3), and today it is printed without passing `helperEnd`.
    Inside the `updateRun` callback, right after the line `if (opening) { // the change is not open
    yet: ...` (line 2161 at the plan base) and before the line `printed = !opening.hold ? action : ...`
    (line 2162), insert `if (!opening.hold) helperEnd(run, id, opening.action, { now, standing }); // a start is work handed: it drops the claim's mark`.
    Its result is not used: `printed` is still set by the next line, unchanged, so the printed `start`
    is byte-equal to today's; the only effect is H-1's drop of `run.claims[id].held` on `helperEnd`'s
    path for an action that is neither held nor an end (a `start` writes no hold and keeps the
    claim, as today). Checked against session-titles-show-stage's local branch (`9ff86fd4`): it
    changes lines 2153, 2159, 2163 and 2167 to 2168 of `helperNext` (the `mine` and `settle` lines and
    each `return run;`), and leaves lines 2160 to 2162 as they are; the insertion sits between 2161 and
    2162, with one unchanged line on each side of it (2160 and 2161 above the sibling's 2159, 2162
    below before its 2163), so git merges the two in either order.
  - Not edited: `sessionDecide`, `openingOf`, `conductCmd`, `sweepRun`, `holdReady`, `readyIds`,
    `orderReady`, `wakeDue`, and every other line of `helperNext`.
- **H-2 The run file reads the two keys** (`plugins/openspec/hooks/run-file.mjs`).
  - `claimOf` (lines 163 to 165 at the plan base): the claim it gives carries `held: { kind, since, after }`
    only when `v.held` is an object whose `kind` and `since` are strings and whose `after` is a string
    or `null`; else the claim is the three keys of today. The train's claim goes through the same
    function and never carries a mark.
  - `readConductor`, the holds line (line 230 at the plan base): the hold gains `since` (last key) only
    when `v.since` is a string.
  - The comment above `readConductor` (lines 220 and 221) names the two optional keys.
  - Not edited: `emptyRun`, `readSessions`, `HOLD_KINDS`, `liveClaim`, `wakeDue`, the import lines (H-6).
- **H-3 The state reads the hold's first time** (`plugins/openspec/hooks/change-loop.mjs`).
  - `changeState`, the S13 branch (line 1072 at the plan base): `since = sinceOf(facts.hold.since) ?? sinceOf(facts.hold.at);`.
    A hold with no `since`, or one that does not parse, reads its `at` as today (AC-3).
  - The comment above `changeState` (lines 1042 and 1043) says that a hold's time is the time it began.
  - No other line: `runFactsOf` already hands the hold whole, and the board's `stateRow` reads the same
    function, so the board's `since` follows with no field added.
- **H-4 The documents** (`docs/openspec-flow.md`).
  - Line 245 at the plan base, the paragraph "A change's state": after "(an in-flight entry, an owner
    line, a hold, a declared end, which records the time it was declared)" add the sentence "A hold for
    a place, the load or a dependency that a tick or an item's turn records again, for the same reason
    and the same dependency and with no work handed to the session in between, keeps the time it
    began; a hold written before it kept that time began at its record."
  - Line 323 at the plan base, the paragraph "The run file": "`claims`: the session, its time and its
    heartbeat" becomes "`claims`: the session, its time, its heartbeat and, for a claim taken from a
    hold for a place, the load or a dependency, the time that hold began"; after the hold kinds' list
    add "(a hold records when it was last written, and when it began once it is written again)".
  - `grep -rln "its time and its heartbeat\|what each unclaimed item waits for\|run-file record that decided" plugins scripts`
    finds no test at the plan base, so no test pins the two sentences; the map's entry for
    `docs/openspec-flow.md` selects six other test files at the evidence gate.
  - No other document states what `since` or a claim holds (`grep -rn "since" docs/coordination-design.md docs/compozy-kit.md plugins/openspec/skills/*/SKILL.md`
    finds none about the state's time). CLAUDE.md, `openspec/standing-answers.md` and the accepted
    ADRs are not edited.
- **H-5 The tests.** Every new test's name starts with `hold-since `, so `--test-name-pattern="^hold-since "`
  selects the sixteen of them. Each carries a comment naming its invariant (a `place`, `load` or
  `after` hold recorded again keeps the time it began; anything else starts a new time; the hold's
  `at` and the wake key stay the last record's), its layer and its suite (its file). The new functions
  are reached through a namespace import of `./roadmap-loop.mjs` (`import * as ROADMAP_LOOP`, added to
  each file that lacks one), so each file still loads at the plan base.
  - `plugins/openspec/hooks/change-state-since.test.mjs` (4 tests added):
    - **S-1** `hold-since AC-3 changeState: a place, load or after hold with no since gives since equal to its at`:
      asserts each of the three kinds. Green at the base.
    - **S-2** `hold-since AC-1 changeState: a place, load or after hold whose since is earlier than its at gives since equal to its since`:
      asserts each of the three kinds. Red at the base.
    - **S-3** `hold-since AC-3 changeState: a since that does not parse gives the hold's at, and neither readable gives null`.
      Green at the base.
    - **S-4** `hold-since D-1 heldMarkOf: only a place, load or after hold leaves a mark, the kinds HELD_TEXT names`:
      every kind of `HOLD_KINDS` asserted, and the marked kinds equal to the keys of `HELD_TEXT` without
      `held-`; a hold with a `since` marks its `since`, one without marks its `at`, one with neither
      readable marks nothing. Red at the base (no `heldMarkOf`).
  - `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (9 tests added; tick-skips-unreadable-line
    adds its own tests to this file, so no check counts the whole file):
    - **C-1** `hold-since D-2 readRun keeps a hold's since and a claim's whole held mark, and drops either when it is not whole`:
      a hold without `since` and a claim without `held` read with exactly today's keys. Red at the base.
    - **C-2** `hold-since AC-1 AC-4 helperEnd: the same place, load or dependency hold keeps the claim's since and writes at as now`:
      asserts each of the three kinds, `at === now` for each (AC-4's `at`). Red at the base.
    - **C-3** `hold-since AC-2 helperEnd: a hold of another kind, or an after hold of another dependency, writes no since`:
      asserts both variants. Green at the base.
    - **C-4** `hold-since AC-2 helperEnd: work handed to the session drops the mark, and the next held record writes no since`:
      asserts an agent action and a grill action each, then the held record. Red at the base (the mark is
      not dropped).
    - **C-5** `hold-since D-1 helperEnd: a mark whose since is not earlier than now writes no since`. Green
      at the base.
    - **C-6** `hold-since AC-1 tick: a load hold recorded again across ticks keeps its first time in state --change`:
      `conducted(['[ ] a'])` with a `load` hold of `a` recorded five minutes earlier (the earlier tick's
      record), `tick` under a low load claims `a` and the claim carries the mark, `helper-next` under a
      load of 95 records the hold again; `state --change a` gives the first time, `holds.a.at` is later
      than it (AC-4's `at`); a second `tick` and `helper-next` give the same `since`. Red at the base.
    - **C-7** `hold-since D-1 sweepRun: a stale claim goes with its mark, and the next record writes no since`.
      Green at the base.
    - **C-8** `hold-since AC-2 helper-next: a start printed between two records of the same load hold gives the second record's time`:
      `conducted(['[ ] a'])` with a `load` hold of `a` recorded five minutes earlier; `tick` under a
      low load claims `a` (the claim carries the mark); `helper-next` under the same low load prints
      the `start` of `a` (kind `start`, the same keys as today's start) and the claim is still `a`'s
      with no `held`; `helper-next` under a load of 95 records the `load` hold again; `holds.a` has no
      `since`, and `state --change a` gives `since` equal to `holds.a.at`, later than the first record.
      Green at the base (no mark is ever kept there); task 1.8 proves it red without H-1's `helperNext` line.
    - **C-9** `hold-since AC-1 helper-next: the same pair of load records with no start in between keeps the first record's time`:
      the same fixture and claim as C-8, then `helper-next` under a load of 95 at once; `holds.a.since`
      is the first record's time and `state --change a` gives it. Red at the base.
  - `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (3 tests added):
    - **I-1** `hold-since AC-1 item-turn: a ready load hold's claim carries its time, and the next record keeps it in state --change`:
      `ordered()` with a `load` hold recorded five minutes earlier, `item-turn` under a low load
      claims, `helperNextOf` under a load of 95 records the hold again; `state --change a` gives the
      first time. Red at the base.
    - **I-2** `hold-since D-1 item-turn: this session's own live claim taken again keeps its mark, and a claim with no hold carries none`.
      Red at the base.
    - **I-3** `hold-since AC-4 wakeDue: a hold recorded again gives the key of its last record, the same as a hold with no since`.
      Green at the base.
  - The test table, one row per variant of each criterion:

    | Criterion | Variant | Test |
    | --- | --- | --- |
    | AC-1 | a claim taken by `tick` | C-6 and C-9 (command level), with C-2 for each kind |
    | AC-1 | a claim taken by `item-turn` | I-1 (command level), with I-2 for this session's own claim |
    | AC-2 | another kind | C-3 (asserts it) |
    | AC-2 | another dependency | C-3 (asserts it) |
    | AC-2 | work handed to the session: a stage or a grill | C-4 |
    | AC-2 | work handed to the session: the change's `start` | C-8 (command level; its twin with no `start` is C-9), red without the `helperNext` line by task 1.8 |
    | AC-3 | `place` | S-1 (asserts each kind), S-3 |
    | AC-3 | `load` | S-1 (asserts each kind), S-3 |
    | AC-3 | `after` | S-1 (asserts each kind), S-3 |
    | AC-4 | `at` is the last record's time | C-2 (asserts it for each kind), C-6 |
    | AC-4 | `wakeDue` gives the same key | I-3 |

- **H-6 The existing tests that pin what changes, and the overlap.**
  - Found by `grep -rn "since" --include='*.test.mjs' plugins/openspec/hooks`, by
    `grep -rn "deepEqual(.*holds\.\|deepEqual(.*claims\.\|Object.keys(.*claim" --include='*.test.mjs' plugins/openspec/hooks`,
    and by the names `RUN_FIELDS`, `UPFRONT`, `OUTLIVES`, `wakeDue`, `ORDER(`, `item-turn`, `helperEnd`.
    After H-5, the same greps also find the sixteen `hold-since ` tests; those are the only new hits.
    For the `helperNext` line, every test that drives a `start` through `helper-next` was looked at
    too (`grep -rn "'start'" --include='*.test.mjs' plugins/openspec/hooks` with the `helper-next`
    tests of the conductor suite): the printed `start` and the claim are unchanged, and only a claim
    that carries a mark loses it, which no existing test sets up.
    Every other hit stays green and is not edited:
    - `roadmap-loop-conductor.test.mjs`: `conductor AC-4 run file: emptyRun carries the conductor fields and readRun keeps an entry only when it is whole`
      (its inputs carry neither key, so `claims.a` is still `LIVE` and `holds.a` still the `github`
      hold); the `sweepRun` renewal at line 376 and the delegated hold at line 557 (kinds that leave no
      mark); `conductor AC-4 helperEnd: a held place, load or dependency is the hold of that kind`
      (`run0`'s claim has no mark, so no `since`, and `params` is still `{ after: 'z' }`);
      `conductor AC-6 helperEnd: the grill action carries the standing answers` (it reads
      `claims.a.session`, which stays); `conductor AC-4 helper-next: no free place holds the change`,
      `conductor AC-21 helper-next: ... held load` and the escalation tick at line 1384 (claims written
      by the fixtures, with no mark); `conductor AC-4 tick: two items, one claim` (no hold before the
      claim, so the claim is the three keys).
    - `roadmap-loop-sessions.test.mjs`: `sessions T-1 run file:` and `sessions T-1 OUTLIVES:` (no
      top-level field added); `sessions T-13`, `T-14` and `T-15 item-turn:` (fields read one by one,
      `github` and `delegated` holds leave no mark, and a hold that is not ready writes nothing, so the
      byte-equal checks stay); the `ORDER()` fixtures (no hold of a carried kind); the `sessions T-18 wakeDue:`
      and `sessions T-43 wake bound:` tests (holds with no `since`, keys unchanged); `sessions T-37`
      (`runFactsOf`, `start anyway`).
    - `change-state-since.test.mjs`: the `CASES` rows and their AC-7 twins (their holds carry no
      `since`, so stripping `at` still gives `null`), `runFactsOf hands the in-flight entry, the hold`,
      `a live claim whose record has a time gives since null` (S11 is not edited) and
      `sessionDecide: a held action carries since equal to its facts' now` (`sessionDecide` is not edited).
    - `roadmap-board.test.mjs` `T-27` and the `STATE_PATHS` and `stateEntryOf` key lists, and
      `status-line.test.mjs` line 598: no field added, and the text is the same with any `since`.
    - `roadmap-overlaps.test.mjs` `RUN_FIELDS` (line 267), `roadmap-loop-followups.test.mjs` `UPFRONT`
      (line 412) and `followups AC-3 run file: every field the run file holds is named in ADR 0013 decision 4`
      (line 595): top-level keys only; the two new keys are nested.
  - Overlap with session-titles-show-stage (read from its local branch at `9ff86fd4` and its
    `tasks.md`): it edits `sessionDecide`, `sessionNeed`, `startInputOf`, `startedCmd`, `conductCmd`,
    `helperNext`, `replyCmd`, `ownerWaitCmd`, `requestCmd`, `LOCK`, `updateRun` and lines 40 and 50 of
    `roadmap-loop.mjs`; `emptyRun`, the comment above `readSessions`, `readSessions`, and the new
    `giveTitle`, `renamesDue`, `RUN_LOCK`, `writeRun` and `itemSessionOf` of `run-file.mjs`; and
    `MESSAGES`, `OUTLIVES`, new title helpers after `sessionTitle` and `nextAction` of `change-loop.mjs`.
    Its task 2.5 states that `helperEnd` is not edited. This change edits `heldMarkOf` and `keptSinceOf`
    (new), `tickCmd`, `itemTurnCmd`, `helperEnd`, one inserted line of `helperNext` and line 52 of
    `roadmap-loop.mjs`; `claimOf` and `readConductor` of `run-file.mjs`; `changeState` of
    `change-loop.mjs`. The one shared function is `helperNext`: the inserted line sits between the
    sibling's changed lines 2159 and 2163 with unchanged lines 2160 to 2162 around it (H-1). Every
    edited line is at least one unchanged line away from the sibling's, so the two merge either way; if
    session-titles-show-stage lands first, this branch merges the base before its evidence gate, and
    the inserted line then sits inside the sibling's `opening` block, before `printed = ...; return settle();`.
  - Overlap with tick-skips-unreadable-line (its pushed branch holds only its requirements at the plan
    base): it edits `tickCmd` and `collectRoadmap` and adds `readAction` in `roadmap-loop.mjs`, and adds
    tests to `roadmap-loop-conductor.test.mjs`. It lands first; this branch merges it before task 1.6
    (preamble). The shared function is `tickCmd`, where this change edits only the claim's two lines
    inside the `updateRun` of rule 4; a conflict there is resolved by keeping both sides' lines. The
    two changes' conductor tests have distinct name prefixes, so neither selection takes the other's.

Effort: optimistic 4 h, likely 6 h, pessimistic 9 h.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| H-5 tests S-1 to S-4, C-1 to C-5, C-7, I-2, I-3 | 1.5 | Testing | low |
| H-5 command-level tests C-6, C-8, C-9 and I-1 | 2 | Testing | medium: the fixtures of a tick and an item turn under two loads |
| H-1 to H-3 code | 1 | Core | low |
| H-4 documents | 0.25 | Documentation | low |
| Merge of tick-skips-unreadable-line, re-checks of 1.3 and 1.5 | 0.5 | Integration | low |
| Gates, mutation run and proof | 0.75 | Testing | low |

- Risk: C-6, C-8, C-9 or I-1 cannot make the second record a `load` hold with the existing fixtures
  (probability low, impact medium); mitigation: the conductor's `conducted` and `AC-21` fixtures
  already claim a change that is not open and hold it `load` under a load of 95 (and give its `start`
  under a low load), and the sessions' `ordered()` with `helperNextOf` does the same for an item turn.
- Risk: the merge of tick-skips-unreadable-line conflicts in `tickCmd` (probability medium, impact
  low); mitigation: this change touches only the claim's lines there, and 1.3 and 1.5 are checked
  again on the merged tree before the gate.
- Assumption: the claim is deleted only by `helperEnd`, the stopping path of `helperNext`,
  `helper-release` and `sweepRun`, and each of them takes the mark with it (requirements.md; C-7).

## 1. The hold keeps the time it began (phase 1, the evidence gate's product state)

- [x] 1.1 Write H-5's sixteen tests in the three test files, before H-1 to H-3 are made; check: `grep -c "^test('hold-since " plugins/openspec/hooks/change-state-since.test.mjs` prints 4, the same count prints 9 for `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` and 3 for `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (these counts are the change's own new tests and nothing else), `git diff origin/main -- <file> | grep -c "^+test("` prints the same 4, 9 and 3 for the three files (the tests this branch adds against the base, whatever tests the base gains meanwhile), and `git diff origin/main -- plugins/openspec/hooks/change-state-since.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs | grep -c "^-[^-]"` prints 0 (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 Conductor: run `env TMPDIR=/var/tmp/hs node scripts/test-suite.mjs plugins/openspec/hooks/change-state-since.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^hold-since " --concurrency=3` before H-1 to H-3; check (red, expected to fail): it exits non-zero with exactly S-2, S-4, C-1, C-2, C-4, C-6, C-9, I-1 and I-2 failing and S-1, S-3, C-3, C-5, C-7, C-8 and I-3 passing, extracted lines in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Make H-1, H-2 and H-3; check: `grep -c "^export function heldMarkOf(hold)" plugins/openspec/hooks/roadmap-loop.mjs` and `grep -c "^export function keptSinceOf(mark, held, now)" plugins/openspec/hooks/roadmap-loop.mjs` each print 1, `grep -c "heldMarkOf(cur.holds\[id\])" plugins/openspec/hooks/roadmap-loop.mjs` prints 2, `grep -cF "sinceOf(facts.hold.since) ?? sinceOf(facts.hold.at)" plugins/openspec/hooks/change-loop.mjs` prints 1, `grep -cF "if (!opening.hold) helperEnd(run, id, opening.action, { now, standing });" plugins/openspec/hooks/roadmap-loop.mjs` prints 1, `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/run-file.mjs plugins/openspec/hooks/change-loop.mjs | grep -c "^[-+].*function \(sessionDecide\|helperNext\|openingOf\|conductCmd\|wakeDue\|emptyRun\|readSessions\|collectRoadmap\|readAction\)("` prints 0 (no signature of these is edited; `helperNext`'s body gains only the line above), `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs | grep -c "^[-+].*\(collectRoadmap\|readAction\)"` prints 0, and `git diff -U0 origin/main -- plugins/openspec/hooks/roadmap-loop.mjs | grep -c "^[-+]import "` prints 0 (line 52 is a continuation line of the import, not its first line); every count here reads only this branch's diff or its own new text, so it holds after the merge of tick-skips-unreadable-line (AC-1, AC-2, AC-3, AC-4)
- [x] 1.4 Make H-4 in `docs/openspec-flow.md`; check: `grep -cF "keeps the time it began" docs/openspec-flow.md` prints 1 and `grep -cF "the time that hold began" docs/openspec-flow.md` prints 1 (each 0 at the plan base), and `git diff --stat origin/main -- docs/openspec-flow.md` shows one file changed (AC-1, AC-3)
- [ ] 1.5 Conductor: run `env TMPDIR=/var/tmp/hs node scripts/test-suite.mjs plugins/openspec/hooks/change-state-since.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^hold-since " --concurrency=3`; check: it exits 0 with the sixteen `hold-since ` tests passing, extracted lines in `proof/green.txt`; after the merge of tick-skips-unreadable-line it is run again on the merged tree, its lines in `proof/green-merged.txt` (AC-1, AC-2, AC-3, AC-4)
- [ ] 1.6 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under a suite slot the coordinator grants, after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3, AC-4
- [ ] 1.7 Gate: `python3 scripts/check.py` exits 0, its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3, AC-4
- [ ] 1.8 Conductor: prove C-8 by mutation. With H-1 to H-3 made, remove only the inserted `helperNext` line of H-1 as a scratch edit of the working tree, run `env TMPDIR=/var/tmp/hs node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^hold-since AC-2 helper-next: a start printed between" --concurrency=3`, then put the line back; check (red, expected to fail): the run exits non-zero with C-8 failing on `since` (the first record's time kept), extracted lines in `proof/start-mutation.txt`, its `evidence.md` row "pass: red without the line as the plan expects", and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` after the restore is the same as before the scratch edit (so the gate of 1.6 is not staled) (AC-2)

## 2. Validation

- [ ] 2.1 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/change-loop.mjs`, `docs/openspec-flow.md`, the three test files of H-5 and files under `openspec/changes/hold-since-keeps-first-at/`, and `git diff --stat origin/main -- scripts/test-map.json` prints nothing
- [ ] 2.2 Check that no message key and no state field is added; check: `git diff -U0 origin/main -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/roadmap-loop.mjs | grep -c "^+ *'[a-z][a-z.-]*': '"` prints 0 (no message line is added by this branch, whatever keys the base gains), and `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs | grep -c "^[-+].*return { state, reason, stage"` prints 0
- [ ] 2.3 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/hold-since-keeps-first-at/proof/` prints nothing, and `ls openspec/changes/hold-since-keeps-first-at/proof/` lists `red.txt`, `green.txt`, `green-merged.txt` (once tick-skips-unreadable-line has been merged), `own-files.txt` and `start-mutation.txt`
- [ ] 2.4 Gate: `openspec validate hold-since-keeps-first-at --type change --strict` exits 0, its own `pass` row of `evidence.md` (this section changes no product file, so it has no second `--own-files` gate); covers AC-1, AC-2, AC-3, AC-4

## Workflow follow-up

- Archive the change after the review bench and the merge, then tick `hold-since-keeps-first-at` in
  its roadmap.
