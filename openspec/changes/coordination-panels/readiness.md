<!-- devkit-stage readiness result=failed attempt=28 commit=57b0104dc7af97b301cb010e2d34dd4b4ef64b10 -->
# Readiness review: coordination-panels

Round 28, on HEAD `57b0104d`. Since round 27 (`56baa027`), two changes landed. Commit `ea10fcc0` numbered the
record by hand as ADR 0042. Commit `57b0104d` is the plan revision, attempt 23. It answers M-1 with a
condition in the roadmap-coordination scenario and a new scenario for the differing case. It also adds tasks
5.9c, 5.9d and 5.9e, a `proof/stack-runs.txt` reference in 5.9b, and two Workflow follow-up lines.

What I read:
- `git diff 56baa027 HEAD -- openspec/changes/coordination-panels docs/adr openspec/config.yaml ':!…/proof'`.
- `plugins/openspec/hooks/change-loop.mjs`: `runFactsOf` `:936-948`, `changeState` `:984-1018`,
  `stateEntryOf` `:2124-2126`, `stateEntries` `:2128-2162`.
- `plugins/openspec/hooks/roadmap-loop.mjs:693-700` (`boardJsonOf`) and `run-file.mjs:46-52` (`runFileOfChange`).
- `plugins/openspec/hooks/deliver-check.mjs`: `holdsCitations` `:30-47`, `changeAdrs` `:2340-2346`,
  `releaseOnlyEdit` `:2442-2468`, and the train-commit check `:3884-3890`.
- At HEAD, with `git show`: `roadmap-board.test.mjs` (`boardRepo`, `writeRunFile` `:279`, T-21 `:777`, `:783`,
  `:787-788`, the T-23 world `:650-654`) and `docs/openspec-flow.md:380`, `:412`.
- `proof/stack-runs.txt`: nine files, 1029 pass in each mode. `approval.md`. `requirements.md:87-105`.
- `openspec/config.yaml`, including `rules.readiness`, which I applied.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- A pure call of `stateEntryOf(action, runFactsOf(run, 'a', { onRoadmap: true }))`. It compares an empty run,
  which is what the board reads for a roadmap with no run file, with runs that record `a`. Results are under
  M-2.
- `python3 scripts/check.py`: exit 0.
- No test, as the caller asked.

The caller gave facts and suggested no verdict. The working tree has no edits under the change folder. I judged
HEAD.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, for one narrow reason.
  - The M-1 fix replaced an unconditional equality with a new generalization: when another roadmap's run file
    records the change, only `reason` may differ. The code keeps that only when the other run gives the change
    the ready reason.
  - Everything else checks out against the code.

## 2. Scope validation
Classification: correct. Tasks 5.9c to 5.9e and the record's number add no product behaviour. 5.9c is a
guard test and 5.9d is a sentence in the guide.

## 3. Proposal review
- The numbering exception (`proposal.md:166-174`) is real, but its stated reason is incomplete. See L-1.
- The conflict with the release-note rule (`openspec/config.yaml:45`, the tasks rule, ADR 0034 decision 3) is
  written down, not silent. The coordinator decided it under the delegation recorded at `requirements.md:89`
  and `:105`. I name it here so that the owner sees it at re-approval. It is not a finding against the plan.

## 4. Design review
- **M-1's condition.** `boardJsonOf` reads the run of the row's own roadmap (`roadmap-loop.mjs:696`).
  `stateEntries` reads `runFileOfChange` (`change-loop.mjs:2134`, `:2158`). That returns the run that records
  the change, else the run of the change's roadmap (`run-file.mjs:47-51`). So "equal when recorded in its own
  roadmap's run file or in none" is true. In both cases the two commands read the same file.
- **"Otherwise only `reason` may differ".** This is false in general. See M-2.
- **D-16 and the numbering.**
  - `changeAdrs` keeps only paths without the `NNNN-` prefix (`deliver-check.mjs:2345`). `decisions.md` names
    `docs/adr/0042-coordination-panels.md`, so the delivery numbers nothing for this change. Confirmed.
  - `origin/main` (`e1a8a7b7`, local ref, not fetched) ends at 0040. `git-seam-tests` is unnumbered in this
    tree, so 0041 being its number is an expectation about a future delivery, not a fact. See L-2.

## 5. Specs review
- M-2.

## 6. Tasks review
- 5.9c is feasible with the existing helpers (`boardRepo` with `named`, `writeRunFile`). But it leaves open
  what the default run records for `a`, and that choice decides whether its asserts hold. See M-2.
- 5.9d: the sentence is on `docs/openspec-flow.md:380`. T-21 (`roadmap-board.test.mjs:787-788`) pins only its
  start. The task is executable.
- 5.9e reruns the evidence gate after the product files change. This is consistent with the one-gate-per-state
  rule.
- The AC table maps AC-4 to 5.9c and 5.9e.
- The Workflow follow-up lines do not use acceptance criteria. Correct.

## 7. Omission detection
No new omission beyond M-2.

## 8. Execution risks (top 5 failures)
1. Cause: the spec says only `reason` differs. Impact: the bench, or the canonical spec after the archive, reads
   a contract that the code breaks for a change the other run queues, declares or has in flight. Prevention: M-2.
2. Cause: 5.9c's world writes a default run that records `a` as declared or in flight. Impact: the test's
   `state` agreement fails, and the implementer then "fixes" the code or the test arbitrarily. Prevention: M-2
   names the record.
3. Cause: another change takes 0042 on main before this branch merges main. Impact: two records with one
   number. Prevention: L-2.
4. Cause: the numbering reason reads as "the check refuses any ADR edit". Impact: the retro's proposal about
   the join starts from a wrong premise. Prevention: L-1.
5. Cause: the 15 s bound misses on the stacked head. Prevention: already in D-12 and 5.9e.

## 9. Mandatory fixes before implementation
- [ ] **M-2**: High, Mandatory before implementation.
  - Where:
    - `specs/roadmap-coordination/spec.md:27` ("otherwise differing only in `reason` (its state, stage,
      stages, phase and who acts agree)") and `:29-31` ("differ in `reason` only").
    - The same claim in `design.md:133-134`, `:618-619`, `:972` (T-23), `proposal.md:34-35`, `release.md:23-24`,
      `requirements.md:104`, `tasks.md:513-514` (5.9c) and `docs/adr/0042-coordination-panels.md:60-62`.
  - The problem: `changeState` derives state, reason, stateIcon and title from the run facts
    (`change-loop.mjs:992-1015`). With the board's empty run as one side, the pure call gives these differences:
    - default run with `changeSessions` and no record of `a`: `reason` only (this repository's
      `coordination-panels` case);
    - `a` queued for a place: `reason`, `stateIcon`, `title`;
    - `a` with a declared blocked end: `state`, `reason`, `stateIcon`, `title`;
    - `a` in flight on a GitHub wait: `state` (`waiting-on-github`), `reason`, `stateIcon`, `title`.

    So `state`, and with it who acts, can differ. The scenario's WHEN ("the default roadmap's run file still
    names `a`") covers all four cases.
  - Why it matters:
    - The delta becomes the canonical spec at the archive, and the bench reads it as a claim about the code.
      This is the same class as M-1.
    - 5.9c asserts `state` agreement on a world the task does not pin.
  - Smallest correction (spec and plan text only):
    - Say which fields come from the action and always agree: `change`, `stages`, `phase`, `script`, `root`,
      `branch`, and `stage` and `stageTitle` when the action names a stage.
    - Say which fields come from the run and may differ: `state`, `reason`, `stateIcon`, `title`.
    - Narrow the new scenario's WHEN to the ready case (the default run names `a` with no place it holds, no
      queue entry, flight or declaration). Then "differ in `reason` only" is true there.
    - Have 5.9c write that record.
    - Carry the same wording into every place listed under Where.
    - This needs the coordinator's or owner's approval as a spec edit, as M-1 did.
  - The other option is the Workflow follow-up's fix now: the board reads `runFileOfChange` per row. That is a
    behaviour change and needs the owner.

## 10. Optional improvements (within scope)
- [ ] **L-1**: Low, Fix during implementation.
  - Where: the numbering reason in `proposal.md:166-174`, `design.md:1062-1068`, `release.md:20`,
    `requirements.md:105` and the `Number:` line of ADR 0042.
  - The problem: these say that the `devkit-reviews` check refuses a train commit "that touches anything but
    release files, the CI pin, roadmap files and `openspec/trains/<n>.md`". The check also accepts every edit
    that `releaseOnlyEdit` masks, ADR numbering included (`deliver-check.mjs:3889`, `:2442-2468`).
  - The real obstacle: test files are outside the citation rewrite scope (`deliver-check.mjs:30-45`), and
    T-21 pins the citation (`roadmap-board.test.mjs:777`, `:783`). So the join's numbering would leave that
    test red, and the train cannot edit a test file.
  - Correction: state that cause.
- [ ] **L-2**: Low, Fix during implementation.
  - Where: the `tasks.md` Workflow follow-up line on the number.
  - The problem: it checks only that no step renumbers the record. It does not say what to do if main already
    holds a 0042 at the expected merge after pull request 204.
  - Correction: add "if 0042 is taken on main, renumber by hand to the next free number in the merge commit,
    with every citation, T-21's patterns included".

## 11. Explicitly out of scope
- [ ] Making the board read the run that records each change. It is a follow-up and needs the owner.
- [ ] Changing the train's join so that it numbers a record whose citation a test pins. This is the retro
  proposal.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? All but one. The differing case is written, but its scope is wider than the code
   keeps (M-2).
5. Are dependencies clear? Yes. 5.9c and 5.9d, then 5.9e when the train frees the lock, then 6.9, the evidence,
   the bench, pull request 204 on main, a merge of main and the pull request.
6. Are contracts defined? Yes, except for the field list in M-2.
7. Can two developers interpret this differently? Yes, on 5.9c's run record (M-2).
8. Are any decisions implicit instead of written? No. The numbering exception is written. Its reason is
   incomplete (L-1).
9. Do the tasks fully deliver the intended outcome? Yes, once M-2 pins 5.9c's world.
10. What will be discovered too late if implementation starts now? That the spec's "only `reason`" is false
    for a change another run queues, declares or has in flight.

## 13. Final conclusion
- Can we start? 5.9d can go ahead. 5.9c should wait for M-2's wording.
- What must be fixed? M-2: list the action fields that agree and the run fields that may differ, narrow the
  new scenario to the ready case, and pin 5.9c's run record.
- Main risk if ignored: the canonical spec promises a field agreement that `changeState` does not keep.
