<!-- devkit-stage readiness result=passed attempt=23 commit=45bb87ac849632957f4314f92d326de87f4ca95a -->
# Readiness review: coordination-panels

Round 23, on HEAD `45bb87ac`. This HEAD merges origin/main `e1a8a7b7` (train 31,
`round-29-link-and-criteria-fixes`, ADR 0040) and revises the plan to attempt 18: D-2, the new D-21, D-15,
the roadmap-coordination spec delta, the counts, the new tasks 5.6 to 5.8, and AC-18. What is left: 5.6's
owed runs, 5.7, 5.8 and phase 6.

What I read:
- `git diff 5b37b900 HEAD -- openspec/changes/coordination-panels ':!…/proof'`.
- D-2's table, D-21 (`design.md:630-668`), D-15's merge paragraph (`:866-877`), tasks 5.6 to 6.9
  (`tasks.md:417-466`), the Workflow follow-up, AC-18 in `requirements.md` and `proposal.md`, and
  `release.md`.
- `openspec/config.yaml` at HEAD. The merge changed only its `ADRs:` line, so no new readiness rule applies.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid, no errors.
- `python3 scripts/check.py`: "all checks passed".
- `python3 scripts/gen-catalog.py --check`: exit 0.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang pt-BR`: exit 3, `no change named
  compozy-driver-gaps, active or archived`. This confirms the defect AC-18 fixes.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR`: exit 0. It shows six boards
  with 74 + 1 + 3 + 2 + 6 + 3 = 89 lines and 69 archived, the counts the plan states. It also confirms that
  `status --board` is not hit (D-21's last sentence).

The caller said another change holds the suite lock, so I ran no test of any kind. The caller gave facts
and suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. What remains: 5.6's runs, 5.7, the 5.8 gate, and phase 6, in that order.

## 2. Scope validation
Classification: correct.

The merge's work (5.6) joins the base's rule to `boardPlaces` and adds no behaviour of its own. The one new
behaviour is 5.7, one more caught error class. It is recorded as a coordinator decision under the owner's
delegation (`requirements.md`, AC-18), and the proposal, the spec delta and `release.md` all carry it. No
findings.

## 3. Proposal review
The proposal names the second merge and the new bullet for `status`. AC-18 is copied from
`requirements.md` word for word. No findings.

## 4. Design review
I re-derived each claim of D-2 and D-21 against the code at HEAD:
- **The base's rule in `boardPlaces`.** `roadmap-loop.mjs:676-685` does what D-21 says:
  - It skips lines on this roadmap.
  - A change with no `f.heldBy` entry gets `outside.other`.
  - A held change gets `stateRow` (`:780`) over that roadmap's run, with `status-roadmap-row` and group
    `null`.
- **The texts.** `status-roadmap-row` reads `{where} · roadmap {name}` / `{where} · do roadmap {name}`
  (`change-loop.mjs:393`, `:709`). `outside.other` reads `not on the roadmap: {where}` /
  `fora do roadmap: {where}` (`:392`, `:708`). The heading reads
  `Outside the roadmap (the roadmap does not touch them)` /
  `Fora do roadmap (o roadmap não toca)` (`:367`, `:683`). All match D-21.
- **`collectRoadmap`'s fields.** `heldBy`, `otherActions` and `otherRuns` are built only under
  `wheres === 'board'` (`roadmap-loop.mjs:1002-1015`). They are returned with `archivedOn` (`:1038-1039`).
- **The defect.** `:1011` catches only `LoopUsageError`.
  - `nextAction` calls `collectFlow` unwrapped (`change-loop.mjs:1641`), after `locate` (`:1552`).
  - `locate` falls back to the main root when no worktree's branch equals the id.
  - `collectFlow` then throws `FlowUsageError` (`flow-check.mjs:307`). I reproduced this on the real
    repository (section header above).
- **The fix's import.** `FlowUsageError` is defined at `guard.mjs:451` and re-exported by `flow-check.mjs:15`.
  `conduct-check.mjs:15` imports it from there, as D-21 says. `roadmap-loop.mjs:48` does not import it yet,
  which is right because 5.7 is not done.
- **The empty `<where>` claim.** `whereOf` wraps every failure as `LoopUsageError`
  (`change-loop.mjs:2094-2096`), and `whereFor` turns that into `''` (`roadmap-loop.mjs:931`). Also,
  `whereOf` reads the change from its own `u.root`, so in 5.7's case the where text is real, not empty.
  D-21 is right on both.
- **The D-15 anchors.**
  - `guard.test.mjs:2277` is the joined config test, and its second pattern ends in `[;)]`.
  - T-22's six tests are at `roadmap-board.test.mjs:553-593`, and T-21 is at `:609`.
  - `openspec/config.yaml:37` ends with ADR 0040's entry and then `ADR [coordination-panels]`.

No findings.

## 5. Specs review
Valid under `--strict`.
- The roadmap-coordination requirement now has one exception: a change another roadmap lists is in no
  group of this board's JSON. Two new scenarios match T-22 (4, 6) and 5.7.
- The first scenario keeps the JSON-to-text direction, which still holds, because a held change has no
  group.
- The devkit-panel scenario's 15 more lines and `69 of 89` match the board I ran.

No findings.

## 6. Tasks review
- **5.6** names its files, the invariant of the changed guard test (layer and suite), and a Done-when with
  four suite files. I checked that all four exist and that `test-suite.mjs` takes file arguments
  (`scripts/test-suite.mjs:322-325`). No file is new, so no `test-map.json` edit is needed
  (`roadmap-board.test.mjs` is already mapped at `:1239`, `:1451` and `:1624`).
- **5.7** is executable without a question:
  - Its test uses the existing `roundRepo` (`test-fixtures.mjs`) and a worktree on a branch other than the
    id. `locate` then falls back to the main root, so the red run exits 3 as the task states.
  - The fix is one class in one `catch`, and the task says "nothing else".
  - `status --board` is a guard that passes before and after.
  - Its Done-when includes the real command on this repository, which exits 3 today.
- **5.8** reruns 5.9's command on the merged head, which is the right evidence gate for a new product state.
  The AC table maps AC-18 to 5.7, 5.8 and 6.1.
- **6.1** adds the text board run (exit 0) to the real run, so AC-18 is proven on the real repository.
  6.9 stays a verification-only gate with no second `--own-files` run.
- **The release note** is readable: two packs, `minor`. The new sentence is in `devkit-openspec`. No task
  bumps a version or numbers the record.

No mandatory findings. See section 10 for the order of the next base merge.

## 7. Omission detection
- Error handling: D-21 says which two classes are caught and that any other error still stops the command.
- The Workflow follow-up records the related `status --board` gap.

No findings.

## 8. Execution risks (top 5 failures)
1. **Phase 6 reuses the live runs made before the merge.**
   - Cause: the untracked `proof/live-run-A.txt`, `-B.txt` and their `-en` forms are dated 14:56, and
     HEAD's commit is 15:16.
   - Impact: they show neither the merged board nor the text `status` exiting 0.
   - Prevention: 6.1 and 6.2 run after 5.7 and 5.8, as the task order already says.
2. **The next base merge (`git-seam-tests`) changes the fixtures under T-22 and 5.7's test.**
   - Cause: those tests add real git worktrees through `roundRepo`. A fake git by default can change how
     `git worktree add` and `listWorktrees` behave.
   - Impact: the evidence gate goes red, or passes for the wrong reason, after the evidence is recorded.
   - Prevention: see section 10.
3. **5.7 catches too much.**
   - Cause: the catch is widened to `Error`.
   - Impact: real bugs are hidden as "outside" rows.
   - Prevention: the task and D-21 say exactly two classes.
4. **5.6's owed runs are skipped.**
   - Cause: the scratch-harness run is taken as the suite run.
   - Impact: a joined rule goes unproven in the runner.
   - Prevention: 5.6's Done-when names the suite command, and 5.8 runs `--own-files`.
5. **The 15 s bound is read on a busy machine.**
   - Cause: phase 6 runs while another suite holds the machine.
   - Impact: a false miss.
   - Prevention: 6.1 records the load and allows one re-run.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] **Medium, Fix during implementation.** The order of the next base merge, which this plan does not
  name yet.
  - `git-seam-tests` changes the git the test fixtures use, and T-22 and 5.7's test depend on real
    worktrees.
  - If it lands before the suite lock frees, merging it before 5.8 and phase 6 means the 5.8 evidence gate
    and the live runs of 6.1 and 6.2 run once, on the final product state.
  - If it lands later, the merge commit needs a task like 5.6 in `tasks.md` (CLAUDE.md's merge rules). That
    task reruns 5.8's command and 6.9. It also reruns 6.1 and 6.2 if the merge brings `roadmap-loop.mjs`,
    `change-loop.mjs` or `plugins/panel/` files. If T-22 or 5.7's test needs `DEVKIT_SUITE_GIT=real`, the
    task says so.
- [ ] **Low, Nice to have (carried from round 22).** The phase 5 anchors "at `b0f7134f`" mix two commits.
  The task is done, so nobody is misled.

## 11. Explicitly out of scope
- [ ] A person's Escape, or the close mark, which the test engine cannot raise (D-15).
- [ ] How the panes look on the desktop surface (Workflow follow-up).
- [ ] `status --board` exiting 3 on a roadmap's own unreadable line (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. `status` exits 3 on `compozy-driver-gaps` today (reproduced).
2. Is the result measurable? Yes: 5.7's test (exit 0, the outside row, the `--board` guard) and the real
   command in 5.7 and 6.1.
3. Are error behaviors defined? Yes. Two usage errors are caught, and any other error stops the command
   (D-21).
4. Are edge cases covered? Yes:
   - a held change with an unreadable action, and one that is the previous script (T-22 5);
   - both languages (T-22 3);
   - `status --board` unchanged (T-22 6, 5.7's guard).
5. Are dependencies clear? Yes: 5.6's runs and 5.7, then 5.8, then phase 6. The later base merge is in
   section 10.
6. Are contracts defined? Yes: the `boardPlaces` place for a held change (group `null`), and the AC-18 text
   board.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? No. The coordinator's decision is in `requirements.md`.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Only that the later `git-seam-tests` merge
    may change the fixtures under the evidence gate (section 10).

## 13. Final conclusion
- Can we start? Yes: 5.6's runs, 5.7, 5.8, and phase 6.
- What must be fixed? Nothing is mandatory. Plan the `git-seam-tests` merge before 5.8 if it lands in time,
  or give it its own task that reruns the evidence gate.
- Main risk if ignored? The evidence and live runs are recorded on a product state that a later fixture
  change makes stale.
