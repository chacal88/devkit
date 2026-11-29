<!-- devkit-stage readiness result=failed attempt=9 commit=01a4a07ab745e7464af31c5026a61e835df3c6e8 -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Both blockers of attempt 8 and its Medium item are resolved. D-4's new order makes one older contradiction sharper, and it now changes what gets built. While the roadmap panel is shown and the session is on a change's branch, the plan does not say whether that change's `tasks.md` and flow-check are read. The band's change line needs `tasks.md`. A spec scenario and task 4.1 forbid reading it.

This is the ninth round. The caller suggested no verdict. I judged the whole plan at `01a4a07a` (plan attempt 6). I read `git diff f3db94c5 HEAD -- openspec/changes/coordination-panels`.

Checks run at `01a4a07a`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `python3 scripts/check.py`: `all checks passed`. I ran no suite file.
- `openspec/config.yaml` `rules.readiness` (:62-63): only "written by this agent". Applied.

Attempt 8's items are resolved:
- Blocker A. D-4 now gives the order of one refresh (design.md:221-234). Step 3 says flow-check and the two file reads start only when the shown change's state read lands, with cwd its `root`. A failed read, a timeout or `root: null` starts none of them and draws a failed-read line. That line is in D-8 (design.md:334), in a spec scenario (devkit-panel spec.md:216-218) and in task 4.1 (tasks.md:203-209).
- Blocker B. D-13 (design.md:447-453) defines the count: in-progress ids whose state is `waiting-for-owner` or `blocked`, plus every stuck line, each id once. A line that was never read counts for nobody. It also fixes the order (boards `default` then by name, in-progress lines before stuck ones) and where the reason comes from. Row 7 (design.md:292) matches. The new scenario (spec.md:106-108) agrees with D-13, and task 3.1 (tasks.md:189-192) names it.
- The Medium item. Task 1.6d (tasks.md:126-132) writes T-18b's third case, and D-15/D-18 (design.md:497-498, :527-529) cite it. The Low item on `invalid` is taken (design.md:110-111, T-14).

Claims checked against the code at `01a4a07a`:
- `collectRoadmap` takes `phases = false, shared = null` (`roadmap-loop.mjs:904`). Each read falls back as before (`:918`, `:934`, `:941`, `:949`). `phaseTotals` is guarded by `wheres === 'board' || phases` (`:983`). The guard 1.6d pins exists as described.
- The boards come `default` first, then by name (`roadmap-loop.mjs:1778`). `invalid` is reduced to sorted `file` paths (`:1795`). D-13's board order and T-14 hold.
- `groups.stuck[]` carries `reason` (`roadmap-loop.mjs:690`), which is the source row 7 now names.
- `state --change <id>` exists (`change-loop.mjs:3499-3504`, `STATE_ARGS`).

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
No findings.

## 4. Design review
- Blocker C (section 9): which change's files are read while the roadmap panel is shown.
- Low: design.md:445-446 still says `actingCount` "counts unique ids of every board's `groups.inProgress` and `groups.stuck` whose state is the owner's". The paragraph after it (:447-457) says a stuck line counts whatever its state, and that paragraph governs. Section 10.

## 5. Specs review
- Part of blocker C: the scenario "The roadmap panel alone" (devkit-panel spec.md:224-226) says that when the roadmap panel is shown, no `flow-check.mjs` runs and no `tasks.md` is read. The band requirement and its scenario "The change line" (spec.md:177-185) say that on a change's branch the band shows the phase and the tasks done out of the total. Those come from `readPhases` over `tasks.md` (design.md:401, D-11 row 1). The roadmap panel and the band can be up at the same time.
- The two new scenarios ("A stuck line and a line never read", "The shown change's files wait for its state") are testable, and tasks 3.1 and 4.1 each test them.

## 6. Tasks review
- Task 4.1 (tasks.md:209-210) pins "`tasks.md` and `proposal.md` read for that change only and never on the roadmap panel". Task 3.1 (tasks.md:185) pins "the band's line for a session on a change's branch". These two tests conflict for a session on a change's branch with the roadmap panel shown (blocker C).
- Task 1.6d is executable. It is a guard test that passes on the tree, its done command names one file, and no map edit is needed.
- With `release.md` present, no task bumps a version or numbers an ADR. Every task path is under a real directory.

## 7. Omission detection
No findings beyond section 9.

## 8. Execution risks (top 5 failures)
1. The developer follows the scenario "The roadmap panel alone" and task 4.1. The band then shows a session's change with no phase or task counts as soon as the owner presses "› Roadmap", or right on open for a pressed change. If the developer follows D-4's table row instead, the 4.1 test fails. Prevention: blocker C.
2. A pressed change that differs from the session's change takes the view's single `change` slot (D-5, design.md:264-265). The band then has no `tasks.md` for the session's change. Prevention: blocker C, which must also cover this case.
3. Online `state --change` reads on a 5-minute poll hit the GitHub rate limit. D-4 pauses on `isRateLimited`, and task 1.7 records the calls.
4. D-4's table row "states" (design.md:215) says the read runs "after the board lands" for the shown or session's change too, while step 1 (:223-225) starts it with the board. Task 4.1 pins step 1, so the test catches a wrong build. Section 9 folds this fix into blocker C.
5. The headless pane may not count as open. Task 1.7 records this and stops if so.

## 9. Mandatory fixes before implementation
- [ ] Medium, Mandatory before implementation. Blocker C. The places that conflict:
  - D-4's table row "stage results" (design.md:216): "a change panel is shown, or the session is on a change's branch".
  - D-4 step 3 and the files sentence (design.md:228-234, :243-245): "the shown change" only.
  - D-11 row 1 (design.md:401): the band's change line uses `readPhases` of the session's change.
  - The scenario "The roadmap panel alone" (devkit-panel spec.md:224-226).
  - Task 4.1 (tasks.md:209-210): "never on the roadmap panel".
  - The problem: a session on a change's branch with the roadmap panel shown is a normal state. It happens after "› Roadmap", and after a press on another change. In that state the band needs the session's change's phase and task counts, which come from `tasks.md`. The spec and task 4.1 forbid reading that file, and D-4's table runs flow-check anyway. Two developers will build different reads, and one of the two tests (3.1's band case or 4.1's case) fails for either choice.
  - Smallest correction: say in D-4 which change gets step 3's reads. For example: "the shown change, else the session's change; when a pressed change is shown and the session is on another change's branch, the session's `tasks.md` is also read, for the band only". Then make design.md:216, the scenario at spec.md:224-226 (for example, "with the session on no change's branch") and task 4.1's "never on the roadmap panel" say the same. In the same edit, make D-4's "states" row (design.md:215) match step 1: the session's or the shown change starts with the board, not after it.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation. design.md:445-446: make the old `actingCount` sentence agree with the paragraph after it, or drop it. A stuck line counts whatever its state.
- [ ] Low (carried). The ADR's decision 3 permits a stage-header read that no task does.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes. The 15 s bound is pass/fail.
3. Are error behaviors defined? Yes. That now includes the shown change's failed state read and `root: null`.
4. Are edge cases covered? Mostly. The band on the roadmap panel for a session on a change's branch is not covered (blocker C).
5. Are dependencies clear? Yes. D-4 orders the reads of one refresh.
6. Are contracts defined? Yes for the board JSON, `state --change`, flow-check and the view.
7. Can two developers interpret this differently? Yes, on blocker C.
8. Are any decisions implicit instead of written? One: which change's `tasks.md` the band reads while the roadmap panel is shown.
9. Do the tasks fully deliver the intended outcome? Yes once blocker C is written. As written, tasks 3.1 and 4.1 cannot both pass.
10. What will be discovered too late if implementation starts now? In phase 4, that 4.1's "never on the roadmap panel" breaks phase 3's band line for a session's change.

## 13. Final conclusion
- Can we start? Tasks 1.6c, 1.6d, 1.7 and phase 2 do not depend on blocker C. Phases 3 and 4 do.
- What must be fixed? Blocker C. D-4 must say which change's flow-check and `tasks.md` are read while the roadmap panel is shown, or while another change is pressed. Then design.md:215-216, the scenario at spec.md:224-226 and task 4.1 must say the same.
- Main risk if ignored? A band that loses its phase and task counts whenever the owner leaves the change panel, or a test suite in which two tasks' tests contradict each other.
