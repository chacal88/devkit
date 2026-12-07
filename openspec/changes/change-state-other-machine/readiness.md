<!-- devkit-stage readiness result=failed attempt=1 commit=aaa3f4ff411ba8b322441acec97e5735a7cc5f2a -->
# Readiness review: change-state-other-machine

Reviewed head `aaa3f4ff` (the revision of 2026-12-07, option A). `openspec validate change-state-other-machine
--type change --strict --no-interactive`: valid, with the two known INFO lines (archive refuses the two MODIFIED
blocks of requirements the sibling ADDED until the sibling's archive lands; tasks.md Workflow follow-up names it).
`python3 scripts/check.py`: all checks passed. No test file or suite was run (as asked).

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

One blocker, and it is the owner's to decide, not the planner's: the accepted ADR's consequence contradicts
AC-1 and D-1 on what one unreadable change does (finding F-1). Everything else the review checked holds.

## 2. Scope validation
Classification: correct. The revision narrows the first plan (a state only for the changes the machine claims or
holds) and adds nothing outside the proposal's non-goals. In scope, out of scope and the follow-up of `main`
(the base probe's own 81.8 s) are explicit.

## 3. Proposal review
Problem, goal, capabilities (one ADDED and four MODIFIED requirements in `roadmap-coordination`, five MODIFIED in
`devkit-panel`), impact and non-goals are clear. AC-1 of `proposal.md` line 65 and of `requirements.md` line 21 are
the same text. The proposal's "What Changes" first bullet matches AC-1 and D-1. `release.md` exists and reads
(`devkit-openspec: minor`, `devkit-panel: minor`, a title and a body, no fence left open) and its first bullet states
the revised rule. No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR; `decisions.md`
lists the record unnumbered (`docs/adr/change-state-other-machine.md`).

## 4. Design review
Claims about internals, each re-derived in the code at `aaa3f4ff`:

- `remoteClaims(start, { env, gh })` `change-loop.mjs:2537`, returns `{ readable, origin, claims }`, `claims` a Map of id
  to `{ id, machine, places, placed }` read by `claimOfRef` (`:2526`, `machine` null when the key is absent): holds.
  `statusJson` already calls it once (`roadmap-loop.mjs:2835`, `const claims = remoteClaims(...)`): holds.
- `thisMachine()` `change-loop.mjs:2509` is the hostname up to its first dot: holds. `openChange` writes `machine ??
  thisMachine()` (`:2693`): holds. So a change opened here is claimed by this machine, and a claim read with
  `machine: null` equals no machine name (`null === thisMachine()` is false): holds.
- `occupied` in a run file (`run-file.mjs:135`, `:140`, `run.occupied[id] = { at }`) and `runIndexOf(cwd)` exported at
  `run-file.mjs:94` returning `[{ name, file, run }]` over `runFiles(cwd)` (default first, then the named files): holds.
  The run file's `placed` record (`run-file.mjs:128` area) is the changes opened for another machine, so reading
  `occupied` only is right. `boardRows` reads `occupied` only for a conducted run (`roadmap-loop.mjs:603`
  `takenHere`); D-1 reads it from every run file with no conducted-run test. That is wider than the board's own
  count but it is what the ADR says ("placed on it") and the tests J2 and run (5) pin it; no finding.
- `stateEntries(cwd, { id, ... })` `change-loop.mjs:2324`, exported, takes one `id` (`ids = [id]`), throws
  `LoopUsageError` for an unknown change, and returns the entries built with `stageResults: true`: holds. The
  assumption that an unreadable `.openspec.yaml` throws (so J5 can pass) is stated and has a stop clause.
- The code at HEAD is the first rule, as the plan says: `probeStates(ctx, lang)` at `roadmap-loop.mjs:2822` makes one
  `stateEntries` call for every change and `statusJson` (`:2832`) calls it with no ids. So tasks 1.2, 1.4, 1.5 are
  rightly reopened. `remoteStateOf` (`:505`), `rowStateOf` (`:515`), `boardJsonOf` (`:528`) and `outsideJsonOf`
  (`:572`, `:578`) already stand as the plan says.
- The probe's 15 s limit: `machine-probe.mjs:36`, `STATE_TIMEOUT_MS = 15_000`: holds.
- Line numbers of the old tests (341, 354, 369, 380, 392, 397, 406; `avelAt` at 332; `roadmap-named.test.mjs`
  1316 to 1324 with the five-key list already edited) match the file.

Failed re-derivation: none of the code claims. One document claim fails: see F-1.

How the two sides of the new condition map to the code, as the design says: the board finds a remote row's answer by
`host === claim.machine` (`remoteStateOf`, `entriesOf`), and the probe selects `claims.get(id).machine ===
thisMachine()`. These agree when the `machines` setting names the other machine by its own `thisMachine()` name, which
is the assumption ADR 0020 already makes for the text board. The "placed here" side selects a change whose claim names
another machine; a board finds its answer only when the row's machine is this host, so that side has a reader only
when the claim was read with the host's name (see F-4).

## 5. Specs review
`roadmap-coordination` ADDED requirement "The probe carries the state of the changes its machine holds": SHALL
language, six scenarios, one per side of the rule: claimed by this machine, placed here (claim names another),
no claim and no place, claimed by another machine with no place, unreadable change, and through the probe. Each has
a WHEN and a THEN a test can check. MODIFIED blocks follow the rule of the sibling's text. The outcome rows of D-2
(own row, far row with a machine, far row with no machine, no answer, no state, unlisted) each have a scenario in
the two deltas or a test row (B1 to B9, O1, C1 to C4). Not covered by a scenario or test, see F-3: the claim read with
no machine (not held), and the run index that cannot be read.

## 6. Tasks review
- Order and dependencies are clear: 1.1 done; 1.2 tests, 1.3 red run, 1.4 product edits, 1.5 doc, 1.6 and 1.7 real runs,
  1.9 gate; phase 2 panel. Reopened and revised tasks name what is left and carry a mechanical check (`git diff
  9a588c5c --stat`, `grep -c "^test('change-state-other-machine AC-1"` printing 6: J1 to J6 are the only titles that
  carry `AC-1`, confirmed against the six names in design.md; `grep -c "stateEntryOf("` one call; `grep -n
  "stateEntries("` one call).
- Every AC has a task and a way to be verified before the PR merges (table lines 37 to 42). AC-1 to AC-4: J1 to J6,
  C1 to C4, B1 to B9, O1, E1, the two real runs. AC-5 and AC-6: S1 to S7, P1, P2, M1 and the plugin test. The only
  CI-only item is the archive order, which is already in `## Workflow follow-up`.
- Tests that pin the old rule, found by field name (not only by literal output), searched again here: `waitsForPlace`
  appears only in `roadmap-loop.mjs`, `roadmap-loop-upfront-check.test.mjs`, `roadmap-board.test.mjs` and
  `roadmap-named.test.mjs`, all in the design's table; `roadmap-named.test.mjs:1321` already holds the five-key list
  (E1, done), true under the revision because every change still prints `state`. The old J1 to J3 tests (lines 341,
  354, 369) assert the first rule (`[null, null]` "one unreadable change makes every state null", claims naming
  `avel`) and are the ones the plan edits. C1, C4, J1, J5 and J6 name `avel` as the claim; the table says each becomes
  `thisMachine()`. The panel files have no hit, as the table says.
- Phase gates: `python3 scripts/check.py` and `python3 scripts/gen-catalog.py --check` pass on the base head. The
  suite gates (`--own-files --direct`, `--own-files`, `plugin test`) were not run (instructed); the plan's own record
  does not claim them green. Not run is not a finding.
- The red run (1.3) expects C3 to pass although the first red run recorded it failing; the task requires the message
  to be written in `proof/red-1.txt` and sent to the coordinator before 1.4. That is an open question carried into
  the task rather than a decision hidden in it; see F-5.
- The time check (task 1.6, D-10): it measures the base, the branch and one change's state idle, writes one line
  "branch `real` against base `real` plus `n` times the per-change `real`", and sends the three times, `n` and that
  line to the coordinator, who approves the bound or stops the change before 1.9. No number is fixed in the plan,
  as the caller asked. Per-change cost measured at about 9.8 s under load (`proof/base-probe-timeout.txt`); the limit
  is 15 s; the plan says so in its Risks table (row "`status --json` grows past the probe's 15 s limit", MEDIUM x HIGH).
  See F-2: the plan leaves the bound to the coordinator and says so; it does not say what the coordinator may
  accept, so the gate has a decision owner but no reference value. Accepted as written.

## 7. Omission detection
- Validation, error handling: per-change `try`, `try` around `runIndexOf`, `isObject` guard on the answer (B4): defined.
- Permissions, retries, idempotency: not relevant; the probe reads only and writes nothing; every board read asks again.
- Observability: none added; a machine that does not answer reads as today.
- Rollback: revert the merge; additive keys (design Rollback).
- Compatibility: older probe prints no `state` (C3, B3, run (3)); older board ignores `state`.
- Migration: none.
- Test strategy: invariant, layer and suite named for each row; real runs 1.6 and 1.7, with the failure path (run (4)
  and J5) and the other-machine side (run (5), J4).
- Gap: the guards listed in F-3.

## 8. Execution risks (top 5 failures)
1. Cause: the probe's per-change cost times the number of selected changes passes 15 s on a loaded machine.
   Impact: that machine reads as not answering for the whole board. Prevention: D-10's idle time check and the
   coordinator's bound before 1.9 (already planned); the follow-up of `main` for the base's 81.8 s.
2. Cause: the ADR text says one unreadable change makes every state null (F-1) while J5 and run (4) say the opposite.
   Impact: the adr-reviewer rejects the record at the first review round, or the owner's reading of "Accepted"
   was of the other behaviour. Prevention: the owner's decision (F-1) before the first test is written.
3. Cause: both clones run on one host in the tests, so `thisMachine()` is the claim's machine on both sides. Impact:
   a test passes that a real two-host setting would not (a `machines` host not equal to the other machine's
   `thisMachine()`). Prevention: the design says nothing of the board's remote path compares a row's machine with
   `thisMachine()` and tells the implementer to stop if a test shows otherwise; run (5) uses a different name
   (`avel`) with the placed-here side. Adequate.
4. Cause: a host renamed after an open (claim names the old name). Impact: no state for that change on the next
   reads, only the placed-here side covers it. Prevention: named in Assumptions; accepted.
5. Cause: the C3 red run (F-5) or a test that reads the probe's answer for a change that is not selected. Impact: red
   run misreports. Prevention: the task sends the message to the coordinator before 1.4.

## 9. Mandatory fixes before implementation
- [ ] High (blocker) — `docs/adr/change-state-other-machine.md` lines 72 to 74 (consequence "one change the other
  machine cannot read makes every state of that machine's answer `null` ... the state command fails as a whole"),
  and lines 49 to 50 (decision 1, "When the clone's states cannot be read, every `state` is `null`") against
  `requirements.md` line 21 and `proposal.md` line 65 (AC-1: "a change whose state cannot be read has `state` null
  and leaves every other change's `state` as it is"), `design.md` D-1 lines 121 to 129 (one `stateEntries` call per
  selected change, each in its own `try`), the ADDED requirement's scenario "A change that cannot be read" and tests
  J5 and run (4). With one call per change, the consequence the ADR accepted no longer happens; the design reads the
  ADR sentence as a clone-level failure only ("still read true", D-1 line 124) and says the ADR is not edited. The
  owner's second-amendment word (ADR lines 23 to 25) accepts only "publish a state only for the changes the machine
  claims on `origin` or that are placed on it, every other change printing `state: null`"; the per-change isolation of
  an unreadable change is not in it, and `requirements.md` line 21 added it in the same revision. Two readers of the
  ADR (the adr-reviewer, a later maintainer) get the opposite behaviour from the one the code has. Smallest correction
  (the owner's, not this review's; the ADR is not edited by the reviewer): the owner either accepts the per-change
  behaviour, in which case the record's consequence and decision-1 last sentence are rewritten and the owner's word is
  recorded before the first review round, or asks for the whole-answer behaviour, in which case AC-1, D-1, J5, run (4)
  and the ADDED scenario change. Either way the answer is written before task 1.2 edits J5.

## 10. Optional improvements (within scope)
- [ ] Medium (F-2) — `design.md` D-10 lines 342 to 346, `tasks.md` task 1.6: the coordinator is asked to approve "the
  bound measured here (or stop the change)"; add the reference the coordinator reads it against, for example the
  per-change cost times `n` against the 15 s `STATE_TIMEOUT_MS`, so the approval is a comparison and not a feeling. The
  plan already writes the comparison line; this only names the limit in task 1.6's sentence. Fix during implementation.
- [ ] Medium (F-3) — `design.md` test table (rows J1 to J6): the new condition has the sides claimed-here, placed-here,
  neither, other-machine and unreadable, but two guards of D-1 have no test: a claim read with `machine: null` (branch
  not current, no `gh`) that no run holds must give `state: null` (the risk row 530 says so, no test pins it), and
  `runIndexOf` throwing (D-1 "reads as no place held"). Per the repository's rule of one test per guard, add a case to
  J3 or a J7 for the first; the second can be a pure test of `probeStates` if it is exported, else named as untested in
  the table. Fix during implementation.
- [ ] Low (F-4) — `design.md` D-1: the placed-here side selects a change whose claim names another machine, which a
  board finds only when the row's `machine` equals this host (`remoteStateOf` looks up by `host === claim.machine`);
  say in D-1 who reads that side (the hostname that changed since the open, per the Assumptions) so the extra
  `stateEntries` call per held change is visibly paid for a reader. Nice to have.
- [ ] Low (F-5) — `tasks.md` task 1.3: C3 is "planned to pass" and the first red run recorded it failing. Say what the
  coordinator is to do with the message (stop 1.4 or go on), or move C3 to the expected-red list if the cause is
  known; today 1.4 waits on an answer with no stated options. Fix during implementation.

## 11. Explicitly out of scope
- [ ] The base's own `status --json` time (81.8 s under load) and the probe's `STATE_TIMEOUT_MS`: a follow-up of `main`
  named in tasks.md.
- [ ] The press, an Open link and a change panel for a change of another machine (non-goals).
- [ ] A live look with a real second machine over SSH (dogfood of the next run).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: a remote change reads `open on <machine>` with no state.
2. Is the result measurable? Yes: AC-1 to AC-6 name keys and values; the time bound is measured by task 1.6 and fixed by
   the coordinator, which is a decision step and not an AC.
3. Are error behaviors defined? Mostly: unreadable change, no answer, older probe, failed read each have a scenario and
   a test; the ADR contradicts the first (F-1); two guards are untested (F-3).
4. Are edge cases covered? Mostly: unnamed machine `''`, claim with no machine, unlisted id, state not an object. Gaps
   in F-3.
5. Are dependencies clear? Yes: the sibling's archive lands first, the merged head is quoted, the order of the tasks is
   given.
6. Are contracts defined? Yes: the probe's `state` key, order of keys, `root` null, `stageResults` kept in the probe and
   dropped on the board.
7. Can two developers interpret this differently? On the ADR's consequence, yes (F-1); on the code, no: D-1 gives the
   selection, the call and the `try` in code terms.
8. Are any decisions implicit instead of written? One: whether an unreadable change nulls the whole answer or only
   itself, written in D-1 and AC-1 but not accepted in the ADR (F-1).
9. Do the tasks fully deliver the intended outcome? Yes, the product edits, docs, tests, real runs and gates cover
   AC-1 to AC-6.
10. What will be discovered too late if implementation starts now? That the owner reads the ADR's consequence as the
    behaviour he accepted and sends J5 and run (4) back at the first review round; and the per-change cost on a loaded
    machine (the plan handles the second with the coordinator's step before 1.9).

## 13. Final conclusion
- Can we start? Not yet: one owner decision (F-1) first.
- What must be fixed? F-1: the owner decides which behaviour of an unreadable change the ADR records, and the record
  or AC-1 follows. Findings F-2 to F-5 are fixed during implementation.
- Main risk if ignored? The accepted ADR and the code say opposite things about the same failure, which the ADR review
  bench will reject, after phase 1 has already been built and its real runs saved.
