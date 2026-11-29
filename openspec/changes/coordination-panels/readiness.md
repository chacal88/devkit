<!-- devkit-stage readiness result=passed attempt=32 commit=25e582678d1a3c4007b673e8ae74d93d5dbdee19 -->
# Readiness review: coordination-panels

Round 32, on HEAD `25e58267`. My last review was round 31 on `47ab01b7`. The plan edits since `191d33ac` are plan
revision 26 (`git diff 191d33ac HEAD -- openspec/changes/coordination-panels docs/adr ':!openspec/changes/coordination-panels/proof'`).
They add the as-built notes of 5.9c (`tasks.md:518-545`, `design.md:615-626`) and tick 5.9c and 5.9d. They record the end of
the stack (`proposal.md:8-13`, `tasks.md:6-11`, `tasks.md:500-502`, `design.md:14-17`, `design.md:1062-1069`). They add the
rule for captured files (`design.md:1071-1078`) and task 6.3 (`tasks.md:576-583`, ticked), and they word the
Workflow follow-up's pull request line as met (`tasks.md:596-598`). The docs/adr part of that diff is the base's
own numbering of ADR 0041. It is not this change's.

What I read:
- The diff above and `tasks.md:495-600`.
- `plugins/openspec/hooks/roadmap-loop.mjs:689-705` (`boardJsonOf`) and `:990-1000`, `:1055` (`collectRoadmap`'s `stateFacts`).
- `plugins/openspec/hooks/change-loop.mjs:2120-2166` (`stateEntryOf`, `stateFactsOf`, `stateEntries`).
- `plugins/openspec/hooks/run-file.mjs:90-101` (the ticket form check).
- `plugins/openspec/hooks/roadmap-board.test.mjs:95-96` (`withStateFacts`, `jsonOf`).
- `docs/openspec-flow.md:380` and `plugins/openspec/hooks/deliver-check.mjs:2482` (the citation scan's pattern).
- `proof/train-sim.txt`.
- `openspec/config.yaml`, including `rules.readiness`, which I applied (this file is written by this agent only).

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `git ls-tree origin/main docs/adr/`: the base's last record is `0041-git-seam-tests.md`, and `0042` is free on `1a1994d0`.
- A search for the bracket placeholder form in the change folder and in `plugins/panel/hooks/fixtures`. The only hit
  is the bare fragment in `design.md:1077`. It names no slug, so the scan's pattern (`deliver-check.mjs:2482`,
  which needs a known slug inside the brackets) does not match it.
- `python3 scripts/check.py`: exit 0.
- No test, as the caller asked: the evidence gate is running.

The caller gave facts and suggested no verdict. The working tree has no edits under the plan files. The only
untracked files are `proof/gate-6.txt` and `proof/gate-evidence.txt`. I judged HEAD.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. What remains (5.9e, the evidence gate that is running now, then 6.9, `evidence.md`, the
  bench and the pull request) can each be done as written.
- What checks out:
  - The as-built notes of 5.9c match the code. `boardJsonOf` builds `state` only when the row is on this clone, has
    an action and has `f.stateFacts[id]`. Otherwise it is `null`, with no fallback (`roadmap-loop.mjs:696`).
    `collectRoadmap` calls `stateFactsOf` once per id that has an action (`:999`) and returns `stateFacts` only
    with `stages` (`:1055`). `withStateFacts` is the pure cases' one helper (`roadmap-board.test.mjs:95-96`). It
    uses `runFactsOf(f, id, { onRoadmap: true })`, which is the last call `stateFactsOf` makes
    (`change-loop.mjs:2136`) for a change its own roadmap's run records.
  - Case (1)'s ticket needs 16 hex digits because `readRun` drops any other ticket (`run-file.mjs:98`, `TICKET_FORM`).
  - The new null rule is in the spec. The scenario "A row with no state" (`specs/devkit-panel/spec.md:274`) names
    the no-facts case.
  - The guide sentence of 5.9d (`docs/openspec-flow.md:380`) names `state`, the run file that records the change
    and the two null cases. The no-facts case cannot happen through `status --board`, because `collectRoadmap`
    fills a facts entry for every action, so the guide does not need it.
  - The stack is over. `origin/main` is `1a1994d0`, `0041` is the base's and `0042` is free, which matches
    `tasks.md:6`.
  - 6.3's proof shows `resolved: true`, only release files changed on the joined tree, and this change's tests
    and `plugin test plugins/panel` passing on it.

## 2. Scope validation
Classification: correct. Revision 26 records as-built facts and one verification task (6.3). It adds no behaviour.

## 3. Proposal review
No findings.

## 4. Design review
No findings. The section on captured files (`design.md:1071-1078`) states a rule (search a captured file for the
placeholder form before committing it). The tasks it names (2.1, 4.3, 5.7d) are ticked, so the rule applies only if
one of those captures is taken again. That condition is clear enough to act on.

## 5. Specs review
No findings.

## 6. Tasks review
- Low, Fix during implementation (before the review bench). Task 6.3 is ticked, but `tasks.md:581-583` still says
  that `proof/train-sim.txt` "still quotes the refusal in the placeholder form" and "must be reworded in words before
  the run is taken again". At HEAD neither is true. The proof holds no placeholder, and the run was taken again at
  19:38 on `fa87f09f` and resolved. The project's rule says a sentence about the repository is true at the commit
  that ships it (`openspec/config.yaml`, rules.requirements), and the bench reads tasks.md as claims. Smallest
  correction: change the last sentence of 6.3 to the past tense (the first run, at 19:35, was refused for the
  placeholder in `fixtures/phases.ts`; that file and the proof were reworded; the run was taken again at 19:38 and
  resolved).

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a later merge of main before the bench. Impact: the evidence and the reviews go stale, and the train
   join needs to be simulated again. Prevention: the delivery rules and 6.3's command, which can be run again.
2. Cause: another change takes `0042` on main before this one lands. Prevention: the first Workflow follow-up line
   covers it.
3. Cause: the six-board read under load during the evidence gate. Impact: AC-13's bound looks slower than it is.
   Prevention: 9.2 to 9.9 s measured (`proof/board-timing.txt`), within 15 s. 5.9e re-measures it.
4. Cause: a capture taken again (2.1, 4.3, 5.7d) brings back a bracket placeholder. Impact: the train refuses the
   head. Prevention: the rule in `design.md:1077` and the simulation in 6.3.
5. Cause: none further grounded in this package.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- The 6.3 wording fix in section 6.

## 11. Explicitly out of scope
- [ ] Changing the train's join so that its citation rewrite reaches test files. This is the retro proposal in
  the Workflow follow-up.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes. A row with no action, no facts, or open on another machine has `state: null`.
4. Are edge cases covered? Yes. The four kinds of record, the guards, and the train's citation scan.
5. Are dependencies clear? Yes. The stack is over. 5.9e, then 6.9, the evidence, the bench and the pull request.
6. Are contracts defined? Yes. `stateFactsOf` and `boardJsonOf` match the design.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? At most, a merge of main after the evidence.
    The delivery rules already handle that.

## 13. Final conclusion
- Can we start? Yes. The evidence gate (5.9e), then 6.9.
- What must be fixed? Nothing before implementation. Reword the stale last sentence of 6.3 before the review bench.
- Main risk if ignored: a reviewer reads the stale sentence of 6.3 as an open condition on a ticked task.
