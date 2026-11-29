<!-- devkit-stage readiness result=failed attempt=25 commit=5d32eceab403ea34372b76c691416cf0b090217b -->
# Readiness review: coordination-panels

Round 25, on HEAD `5d32ecea`. Since round 24 (`86a46021`), commit `ff54f027` did task 5.7b. HEAD revised the
plan to attempt 20 after run B missed AC-13's 15 s bound. The revision adds D-22 (the board's in-progress
rows carry each change's state entry, built by a new `stateEntryOf`), the second step of D-18, and tasks
5.7c, 5.7d and 5.7e. It also updates 5.8, 6.1, the ADR's decisions 1 and 2, the spec deltas,
`requirements.md` and `release.md`.

What I read:
- `git diff 86a46021 HEAD -- openspec/changes/coordination-panels docs/adr ':!…/proof'`.
- `change-loop.mjs:2110-2152` (`stateEntries`), `:936-948` (`runFactsOf`), `:984` (`changeState`), `:1612`
  and `:1700` (`nextAction`'s `stages`), `:2338-2357` (`remoteClaims`).
- `roadmap-loop.mjs` `boardPlaces`, `boardJsonOf`, `stateRow`, `collectRoadmap` and `statusBoard`.
- `roadmap-board.test.mjs` (every `inProgress` assertion, T-18b, T-20 with its helpers).
- All 113 `^test(` cases of `panel.test.tsx` that assert state runs (`stateRuns`, `stateIds`, `nodeRuns`).
- `model.test.tsx:52-80`, `model.ts:141`, `register.tsx:130-150`, `fixtures/board.ts`.
- `docs/openspec-flow.md:412` and `plugins/panel/README.md:30-36`.
- `openspec/config.yaml`: the only readiness rule is the writer rule; I also applied the context rule
  "Existing tests".

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `python3 scripts/check.py`, before finishing.
- No test file: I could settle every claim by reading the code.

The caller gave facts and suggested no verdict.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Two narrow fixes to the test lists of D-15 and task 5.7d/5.7e (section 9). The
  design itself holds against the code.

## 2. Scope validation
Classification: correct. D-22 removes the second derivation the pane ran in series. It does not change what
the state command prints and it adds no read. `requirements.md:103` records the coordinator's decision under
the owner's delegation. No findings.

## 3. Proposal review
The proposal, AC-12 (`proposal.md:75`, `requirements.md:54`) and the delivery's bound sentence agree with D-22
and D-12. No findings.

## 4. Design review
I checked D-22 against the code. It holds:
- **Extraction.** `stateEntries` builds the entry at `change-loop.mjs:2151` as
  `{ change: cid, ...changeState(action, facts, { lang: l }), script, root, branch, stages: action.stages ?? null }`.
  Taking it out as `stateEntryOf(action, facts, { lang })` with `change` from `action.change` keeps the output:
  every action path at `:2139-2145` sets `change` to `cid`.
- **No new read.** The board's open lines get their action at `roadmap-loop.mjs` `collectRoadmap`
  (`unplacedAction(...) ?? nextAction(...)`, into `actions`). `status --board` passes no `after`, no
  `handOffs` (`retry` false) and no `fetchBase`, so the call has the same arguments as `stateEntries`' call at
  `:2142`, except `stages`. `stages: true` only adds `appliedStages(facts, flow)` at `:1700`, from facts it
  already holds.
- **Facts.** `stateRow` already derives `runFactsOf(f, e.id, { onRoadmap: true })`. Every field
  `runFactsOf` reads (`changeSessions`, `startedSessions`, `after`, `inflight`, `declared`, `starting`,
  `announced`, `queued`, `occupied`, `waitsFor`) is in what `collectRoadmap` returns. So `boardJsonOf(f)` can
  build the entry with no read.
- **`stages` option.** The option is threaded only by `statusBoard`, so the text `status` and `run` keep their
  actions as they are.
- **D-18's second step.** `remoteClaims` reads `archivedOnDefault` itself (`change-loop.mjs:2351`) while
  `sharedReads` already reads `archivedDates`, so the repeated read the plan names exists.
- **Docs.** `docs/openspec-flow.md:412` and `plugins/panel/README.md:30-36` are the "What it reads"
  passages that name the per-id reads, as cited.

Two points to settle, neither blocking (section 10):
- **Which run file.** T-23's deep equality relies on the board's facts (the roadmap's own run) matching
  `stateEntries`' `runOfId` (`runFileOfChange`, "the run that records the change, else its roadmap's").
  They differ only when another run file records a line's change.
- **Which entry wins.** D-5 (`design.md:310`) names two sources for `states`, the board row and the id's own
  `state --change`, but not which one wins when the session's change or the shown change is also a board row.
  Today `register.tsx:144-145` lets the own read win.

## 5. Specs review
The new roadmap-coordination scenario "The state entry on an in-progress row" and the devkit-panel scenarios
"The board's rows carry the states" and "A row with no state" each have a WHEN/THEN, and each maps to T-23
to T-25 and to 5.7e. No findings.

## 6. Tasks review
5.7c, 5.7d and 5.7e are ordered (board, entry, pane), each with test-first steps and a done-when. 5.8 covers
them, and the AC table lists 5.7d and 5.7e under AC-12 and AC-13. The test lists that 5.7d and 5.7e defer to
(D-15) are wrong in two places. Section 9 has the details.
- **The panel table.** It is the list each commit must name with its invariant (CLAUDE.md test rule; the
  "Existing tests" rule of `openspec/config.yaml:40`).
  - Five cases fail under D-22 but are marked unchanged or not listed.
  - One case is listed as changed but does not change: `roadmap-board.test.mjs:308` (T-12 by shape) holds
    only a row on another machine, so it gains no `state`.
- **T-20's one-key-set test.** It is not listed, and it conflicts with D-22's "absent on a row open on
  another machine".

The fixture plan is sound. `fixtures/board.ts` has exactly one in-progress row (`coordination-panels` on
`panels`, `:578-583`). Composing a real entry into it, with roots under `/w`, keeps every other value. The
panel harness's fill overwrites that row's `state` from `w.state(id)`, so no panel drawing moves.
`model.test.tsx:62` is the one check that changes. The T-20 type checks (`:512-518`) need the test worlds'
actions (`impl`, `agentAct`) to give the entry the same types as the fixture's real one. Those types include
`script`, `root` and `branch` as strings, `stages` as an array and `reason` as null. 5.7d should say so
(part of fix 2).

## 7. Omission detection
Covered: validation (version 1 kept, null entry), error handling (a failed board read keeps the earlier
board's entries, `:614`), idempotency (read-only), compatibility (`version` stays 1 before first release,
D-22), test strategy and evidence (T-23 to T-26, runs A and B again). Missing: the two test-list entries of
section 9.

## 8. Execution risks (top 5 failures)
1. Cause: the five panel cases of fix 1 are edited without being named. Impact: the commit breaks the
   CLAUDE.md test rule, and a review round rejects it. Prevention: fix 1.
2. Cause: T-20's single-key-set assertion (`roadmap-board.test.mjs:520-527`) fails once local rows carry
   `state` and remote rows do not. Impact: 5.7d's done-when cannot pass without an unplanned test edit, or
   the implementer adds `state` to remote rows against D-22. Prevention: fix 2.
3. Cause: the harness fill puts `state` on rows with a `machine`. Impact: tests draw dots for a remote line
   the contract says has none. Prevention: fill only rows whose `machine` is null (section 10).
4. Cause: own read and board row disagree for the session's change. Impact: the band and the roadmap line
   draw different stages. Prevention: name the winner in D-5 (section 10).
5. Cause: run B's bound misses again. Impact: the work stops at the coordinator. Prevention: already in the
   plan (D-12, 6.1, 6.2). The board alone measured 9.9 to 10.5 s.

## 9. Mandatory fixes before implementation
- [ ] High — `design.md:959-992` (D-15 "The panel cases the entry changes") and `tasks.md:473` (5.7e) — the
  table marks as unchanged, or leaves out, five cases that fail under D-22. An implementer either edits
  tests the plan says stay, or stops to ask. Smallest correction: add these five rows, each with its new
  assertion.
  - `panel.test.tsx:370` "AC-12 with the pack's language en…": `:374` expects two node runs; only the board
    runs. Changed: one `['--lang', 'en']`.
  - `:450` "D-4 no argv on any trigger is state without --change…": `:463` expects `stateRuns` of length 8
    (two board ids over four triggers); it becomes 0. Changed, or moved onto `onFeat`.
  - `:614` "D-4 a board read past its time limit…": `:622` expects one state run; it becomes 0. Changed.
  - `:642` "D-4 a failed state read keeps that change's last good state…": it shares `keptAfter` with
    `:643`. `:639` expects `stateIds` `['a', 'b', 'a', 'b']`, and the drawing keeps `b`'s old state under an
    error line. It is not in the table. Changed or retired, as `:643` is.
  - `:1599` "D-4 D-5 a pressed change that differs…": `:1621` expects `['coordination-panels', 'feat']`
    after `› Roadmap` and Refresh; it becomes `['feat']`. Changed.

  Also correct the row "the other 37 of the 54" to the new count.
- [ ] High — `design.md:953-954` (D-15, T-20) and `tasks.md:459` (5.7d) — the test "T-20 every object of
  fixtures/board.ts has exactly the keys boardJsonOf prints at its path" (`roadmap-board.test.mjs:520-527`)
  asserts `expected.size === 1` for every path. `printedBoard()` (`:490-494`) includes `machinesWorld`,
  whose `bbb` and `ccc` are remote in-progress rows (`:207-208`). Under D-22 `.roadmaps[].groups.inProgress[]`
  then prints two key sets, `id,machine,phases,state` and `id,machine,phases`, so the test fails. It is not
  in the plan's list of changed tests. Smallest correction: list this case as changed, with its invariant
  restated (one key set per row kind: this clone, another machine). Also state that the test worlds' actions
  carry `script`, `root`, `branch` and `stages`, so the entry's types match the composed fixture's. Drop
  `:308` from the "changed" list: it holds only a remote row.

## 10. Optional improvements (within scope)
- [ ] `design.md:310` (D-5): say which entry `states` keeps for an id that is both a board row and the
  session's or the shown change. Today's code lets the own read win (`register.tsx:144-145`).
- [ ] `tasks.md:473` (5.7e) and `design.md:962`: the harness fills `state` only on rows whose `machine` is
  null, as the contract says (D-22).
- [ ] `design.md:592-604` (D-22): note that T-23's equality assumes the run file that records the change is
  its roadmap's, which is where `stateEntries`' `runFileOfChange` and the board's facts can differ.
- [ ] `tasks.md:473` (5.7e): name `model.ts#stateIdsOf` (`:141`; its one caller is `register.tsx:139`) as
  removed or kept, since no board id is read any more.

## 11. Explicitly out of scope
- [ ] A full recapture of `fixtures/board.ts` (5.7d gives the reason).
- [ ] Any change to what `change-loop.mjs state` prints.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. Run B took 18.1 s and 17.2 s, and the cause is two derivations
   in series (D-12).
2. Is the result measurable? Yes. 15 s for runs A and B, by the stream's timestamps (D-12, 6.1, 6.2).
3. Are error behaviors defined? Yes. A null entry draws as never read with no error line, and a failed board
   keeps the earlier entries.
4. Are edge cases covered? Yes, apart from which entry wins for an id with two sources (section 10).
5. Are dependencies clear? Yes. 5.7c, then 5.7d, then 5.7e, then 5.8, then phase 6.
6. Are contracts defined? Yes. The row's keys, `state` null or absent, and `version` 1.
7. Can two developers interpret this differently? On the test lists, yes: section 9.
8. Are any decisions implicit instead of written? The precedence of D-5, and the harness fill on remote rows.
9. Do the tasks fully deliver the intended outcome? Yes, once the test lists are complete.
10. What will be discovered too late if implementation starts now? T-20's key-set failure and the five
    unlisted panel cases, at 5.7d's and 5.7e's first run.

## 13. Final conclusion
- Can we start? Not yet.
- What must be fixed? The two test-list corrections of section 9, in `design.md` D-15 and tasks 5.7d and
  5.7e.
- Main risk if ignored: tests are changed without being named, or D-22's absent `state` on remote rows is
  dropped to make T-20 pass.
