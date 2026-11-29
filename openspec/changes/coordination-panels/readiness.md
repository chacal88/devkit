<!-- devkit-stage readiness result=failed attempt=8 commit=f3db94c51eeaed4c9752a2cd23b597579dadcecf -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Attempt 7's blocker is resolved, and task 1.6b's claims hold against commit `3c4cad55`, with one test claim missing. But task 1.6c's move from the listing to per-change reads leaves two behaviours undefined. Both need a question answered before task 1.6c and phases 3 and 4 can be built.

This is the eighth round. The caller suggested no verdict. I judged the whole plan at `f3db94c5` (plan attempt 5). I read `git diff bbaadbbd HEAD -- openspec/changes/coordination-panels` and `git show 3c4cad55`.

Checks run at `f3db94c5`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `python3 scripts/check.py`: `all checks passed`. I ran no suite file.
- `openspec/config.yaml` `rules.readiness` (:62-63): only "written by this agent". Applied.

Attempt 7's blocker is resolved:
- D-12 (design.md:413-422) now sets a pass/fail bound: at most 15.0 s, measured from stream timestamps, with the 1-minute load below the core count.
- The bound is part of AC-13 (requirements.md:56) and mapped in the table at tasks.md:37.
- It has a spec requirement and scenario (devkit-panel spec.md:232-236), and its proof file is named (proposal.md:144-149).
- The cut is D-18 / task 1.6b, with its invariant stated.
- The stale figures (design.md:33, :212) are updated.
- Four of the five Low items of attempt 7 are taken (spec.md:194, :287-293, design.md:403-404, tasks.md:213-215, :225-226).

Task 1.6b's claims checked against `3c4cad55`:
- `sharedReads` makes `unfinished`, `archivedDates`, `remoteClaims` and `askMachines` once (`roadmap-loop.mjs:898-906`). True.
- `collectRoadmap` takes the new options `phases = false, shared = null` (`:115` of the hunk). Each read falls back as before: `shared?.list ?? unfinished(...)`; `shared?.dates ?? ...`; `shared?.claims ?? remoteClaims(..., gh: claimsGh ?? gh ...)`; `shared?.asked ?? askMachines(...)`. With neither option, the behaviour is unchanged. True.
- `phaseTotals` is guarded by `wheres === 'board' || phases` (`:983`). `statusBoard` passes `wheres: 'none', phases: true, shared`. True.
- The claims cover the same id set. `sharedReads` takes every roadmap's ids, which equals the old `[...mineIds, ...otherIds]` over `listRoadmaps(start).roadmaps` (`:911`).
- The JSON board prints no where-text. `boardJsonOf` (`:684-691`) copies only `id`, `machine`, `phases`, `waitsFor` and `reason`. True.
- T-18b's two cases exist (`roadmap-board.test.mjs:405`, `:413`). The six test files named in task 1.6b exist.
- One gap. D-15's T-18b entry (design.md:500-502) claims a third case, "`collectRoadmap` with neither `shared` nor `phases` makes the calls it made before". No such test is in the file (section 10).
- I did not re-run the timing. `proof/board-timing.txt:295-299` records 6.36 s, load 2.56.

## 2. Scope validation
Classification: correct. The per-change reads (1.6c) serve the bound in AC-13 and replace a read rather than add one. No findings.

## 3. Proposal review
No findings. proposal.md:29-31 and :127-129 match D-4 and D-18.

## 4. Design review
- Blocker A (section 9): the cwd of flow-check is not defined once it runs beside the state reads.
- Blocker B (section 9): the Now box text for a stuck acting line, which no longer has a state.
- Low: the D-4 paragraph (design.md:229) estimates "about 4 s" for one round of state reads. With four at once at about 150 CPU-seconds' worth of worktree scans gone, that is plausible, but it is unmeasured. Task 1.7 measures it, so this is not a finding.

## 5. Specs review
- Part of blocker B: D-13's new rule (design.md:431-434) says a stuck line counts as the owner's whatever its state, and a never-read in-progress line does not count. No scenario states this. The "Who acts" scenario (devkit-panel spec.md:102-104) covers only states.
- The two new scenarios for 1.6c ("Only the changes in progress are read", "A failed state read", spec.md:405-411 of the diff) are testable, and task 1.6c tests each of them.

## 6. Tasks review
- Task 1.6c is executable apart from blockers A and B.
  - Its done grep works: `'--offline'` is today in `reads.ts:31`, and `panel.test.tsx:296` pins the listing argv. 1.6c says it replaces 1.5's listing cases.
  - `state --change <id>` exists (`change-loop.mjs:3420`, `STATE_ARGS`).
  - The online reasoning is true: `stop-merge-setup` with `facts.offline` reads as GitHub silent (`change-loop.mjs:1482-1483`).
  - The board's `inProgress` carries `machine` (`roadmap-loop.mjs:687`).
- Task 4.1 still says "the shown change's two reads with their argv and cwd" (tasks.md:193-194). The cwd is where blocker A bites.
- With `release.md` present, no task bumps a version or numbers an ADR. Every task path is under a real directory.

## 7. Omission detection
No findings beyond sections 9 and 10.

## 8. Execution risks (top 5 failures)
1. flow-check runs with the session root as cwd for a change pressed in another worktree, so it reads the wrong `openspec/changes/<id>`. It answers "no such change", or it answers the session root's copy. Prevention: blocker A.
2. The Now box's first acting change is a stuck line with no state, so `reason.text` is undefined. The box draws an empty text or throws. Prevention: blocker B.
3. Four online `state --change` reads, each making a few GitHub calls, reach the rate limit more often on a 5-minute poll. D-4 already pauses on `isRateLimited`, and task 1.7 records the calls.
4. A future caller of `collectRoadmap` passes `phases` without `shared`, and no test pins that path. Prevention: the missing third T-18b case (section 10).
5. The headless pane does not count as open. Task 1.7 records it and stops (design.md:608-609).

## 9. Mandatory fixes before implementation
- [ ] Medium, Mandatory before implementation. Blocker A, at design.md:214 and :224-227 (D-4) and tasks.md:193-194 (task 4.1).
  - The problem: the stage-results read runs with cwd "the state's `root` of `<id>`", and `tasks.md`/`proposal.md` are read at `<root of id>` (:229). D-4 now runs flow-check "all at once" with the state reads (:224-226), so the root that the state read gives is not known yet. Under the old plan, the listing ran first and the root came from it.
  - Two developers will pick differently: wait for that id's state read, use the last refresh's `states[id].root`, or use the session root. Pressing a change that is not in progress has no earlier root at all.
  - Smallest correction: state in D-4 where the shown change's root comes from. For example: "flow-check and the file reads of the shown change start when its own state read lands, using its `root`; the cap of 4 still holds; a failed state read skips them and keeps the last change answer." Add one case of it to task 4.1.
- [ ] Medium, Mandatory before implementation. Blocker B, at design.md:280 (roadmap panel row 7), design.md:431-434 (D-13) and devkit-panel spec.md:102-104.
  - The problem: row 7 draws "the first acting change's `reason.text` (state)". After 1.6c, a stuck line gets no state read but counts as acting (D-13). Its only reason is the board's `groups.stuck[].reason` (`roadmap-loop.mjs:690`).
  - "First" across boards, and across in-progress before stuck, is also not ordered. Two developers will draw different text.
  - Smallest correction:
    - In D-13 or row 7, say that a stuck acting line uses the board's `reason`, and give the order (for example, in-progress before stuck, in board then line order).
    - Add a spec scenario under "A line under In progress ... who acts" for the acting count with one stuck line and one never-read in-progress line.
    - Point task 3.1's case list at it.

## 10. Optional improvements (within scope)
- [ ] Medium, Fix during implementation. design.md:500-502 (D-15, T-18b) claims a third case: "`collectRoadmap` with neither `shared` nor `phases` makes the calls it made before". `roadmap-board.test.mjs` has only the two cases at :405 and :413, yet task 1.6b is ticked. Either add the case before the first review round or drop the claim from D-15. Under the one-test-per-guard rule, add it: the `phases` and `shared` options are new guards.
- [ ] Low, Nice to have (carried). design.md:101: `invalid` printed as path strings, while `listRoadmaps` gives `{ file, why }` objects.
- [ ] Low (carried). The ADR's decision 3 permits a stage-header read that no task does.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes. The 15 s bound is now pass/fail, with its load condition and its timestamps.
3. Are error behaviors defined? Yes for each read: a failed or timed-out state read, no board means no state reads, and a rate limit.
4. Are edge cases covered? Mostly. A stuck acting line with no state is not covered (blocker B).
5. Are dependencies clear? No for one: the order between the shown change's state read and its flow-check (blocker A).
6. Are contracts defined? Yes for the board JSON, `state --change` and the view's `states` map.
7. Can two developers interpret this differently? Yes: the flow-check cwd and the Now box text.
8. Are any decisions implicit instead of written? The two above.
9. Do the tasks fully deliver the intended outcome? Yes once the two points are written. The bound has tasks 1.6b, 1.6c, 1.7 and 6.1.
10. What will be discovered too late if implementation starts now? In phase 4, that flow-check has no root to run in. In phase 3, that the Now box has no text for a stuck change.

## 13. Final conclusion
- Can we start? Tasks 1.1 to 1.6b stand. Task 1.6c and phases 3 and 4 wait on two sentences.
- What must be fixed? Blocker A (where the shown change's root comes from, design.md D-4) and blocker B (the Now box text and order for a stuck acting line, design.md row 7 and D-13, plus a spec scenario).
- Main risk if ignored? A change panel that runs flow-check in the wrong checkout, and a Now box with empty text exactly when a change is stuck and waiting for the owner.
