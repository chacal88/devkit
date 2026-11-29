<!-- devkit-stage readiness result=passed attempt=24 commit=86a460212f2d709848774153527d6c0fd3f16ec8 -->
# Readiness review: coordination-panels

Round 24, on HEAD `86a46021`. Since round 23 (`45bb87ac`), commit `77404d24` did tasks 5.6 and 5.7, and
HEAD revised the plan to attempt 19. The revision rewords AC-18's `status --board` clause to what the test
shows, in `requirements.md`, the proposal, task 5.7, D-21, D-15 and the roadmap-coordination scenario. It
also adds task 5.7b, a test of the catch's other side. What is left: 5.7b, the 5.8 gate, phase 6, and one
more merge of the base.

What I read:
- `git diff 45bb87ac HEAD -- openspec/changes/coordination-panels ':!…/proof'`.
- The fix and its two tests in `77404d24`.
- Tasks 5.6 to 6.9 and the Workflow follow-up (`tasks.md:417-506`).
- `openspec/config.yaml`: no readiness rule was added since round 23.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang pt-BR`: exit 0. It exited 3 in round 23.
- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en`: exit 0. `groups.stuck` holds
  `compozy-driver-gaps` (board `compozy`) and `helper-conductor` (board `coordinator`), each with the reason
  "its folder is on a branch with another name". This is what D-21's new sentence states.
- `python3 scripts/check.py`, before finishing.

An implementer is editing `roadmap-board.test.mjs`, so I ran no test file and no suite. The caller gave
facts and suggested no verdict.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. What remains: 5.7b, then 5.8, then phase 6. The later base merge gets its own
  task when it happens (section 10).

## 2. Scope validation
Classification: correct. The revision changes no behaviour. It rewords AC-18's JSON clause to what the code
does with and without the fix, and it adds one guard test. No findings.

## 3. Proposal review
AC-18 in `proposal.md:82` matches `requirements.md:61` word for word. No findings.

## 4. Design review
I re-derived the claims against the code at HEAD:
- **The fix.** `roadmap-loop.mjs:1011` catches `LoopUsageError` and `FlowUsageError` and rethrows anything
  else. The import is at `:48`. This matches D-21 and task 5.7 ("nothing else").
- **The board's existing rule.** `blocked-why.wrong-branch` is "its folder is on a branch with another name"
  (`change-loop.mjs:421`). It comes from `end: { state: 'blocked', why: 'wrong-branch' }` (`:2080`). It is
  what the JSON board shows under stuck, before and after the fix. I confirmed this on the real repository.
- **`status --board` is unchanged by the fix.** `statusBoard` calls `collectRoadmap` with `wheres: 'none'`
  (`roadmap-loop.mjs:1822-1825`), so the `heldBy` loop (`:1004`, `wheres === 'board'`) never runs there.
- **5.7b's path.**
  - Text `status` collects only the default roadmap, with `wheres: 'board'` (`:1841`).
  - With no open line on the default roadmap, the first loop (`:968-984`) calls no `nextAction`.
  - `whereFor` (`:928-932`) calls `whereOf`. `whereOf` wraps any failure of `collectFlow` as
    `LoopUsageError` (`change-loop.mjs:2094-2096`), and `whereFor` turns that into `''`. So an injected
    `openspec` that throws a `TypeError` does not stop the run there.
  - `nextAction` calls `collectFlow` unwrapped (`change-loop.mjs:1641`). `openspecJson` calls the runner
    with no catch (`flow-check.mjs:66`). The `TypeError` therefore reaches the `heldBy` catch, which
    rethrows it.
  - The test tells the two catches apart. After `collectRoadmap`, `statusCmd` calls `spendBlock` and
    `roadmapRows` (`roadmap-loop.mjs:1799-1809`), and neither calls `openspec`. A catch widened to every
    error would exit 0, and the guard would then fail.
- **Injection.** The fixture `cmd` passes extra options through to `main` (`test-fixtures.mjs:885`), and
  `contextOf` keeps `openspec` (`roadmap-loop.mjs:2200`).

One finding (section 10, Low).

## 5. Specs review
Valid under `--strict`. The roadmap-coordination scenario (`specs/roadmap-coordination/spec.md:61-63`) now
says what the second 5.7 test asserts: `alpha` shows the change under stuck with that reason, and every
other board is as without the worktree. No findings.

## 6. Tasks review
- **5.6 and 5.7** are ticked. Their code and tests are in `77404d24`, and the two tests match the reworded
  task.
- **5.7b** names its file, its fixture shape, the injected failure, and why the `heldBy` loop is the only
  caller of `nextAction`. Each of these claims holds (section 4). No file is new, so `test-map.json` is not
  edited. Its Done-when runs one file. The AC table maps AC-18 to 5.7b.
- **5.8** reruns 5.9's command on the final product state. 6.1 runs the text board (exit 0). 6.9 has no
  second `--own-files` run.
- **The release note** is unchanged since round 23. No task sets a version or numbers a record.

No mandatory findings.

## 7. Omission detection
Error handling: both sides of the catch now have a test (5.7 and 5.7b), as the one-test-per-guard rule asks.
No findings.

## 8. Execution risks (top 5 failures)
1. **5.7b asserts a throw from `RL.main`.**
   - Cause: the task says the `TypeError` "reaches the caller".
   - Impact: `main` catches every error in `failure` (`roadmap-loop.mjs:2221-2222`, `:2193-2197`), so an
     `assert.throws` fails.
   - Prevention: section 10.
2. **The later base merge stales the evidence.**
   - Cause: the merge lands after 5.8 or phase 6.
   - Impact: the evidence gate and the live runs describe a product state that no longer exists.
   - Prevention: section 10.
3. **Phase 6 reuses the live runs made before the fix.**
   - Cause: the untracked `proof/live-run-*.txt` files predate `77404d24`.
   - Impact: the runs do not show the text `status` exiting 0.
   - Prevention: 6.1 and 6.2 run after 5.8, as the task order says.
4. **5.7b's fixture has an open default line.**
   - Cause: the implementer reuses `unreadableRepo`, which opens `d1` on the default roadmap.
   - Impact: the first loop throws the `TypeError` before the `heldBy` loop, so the test passes for the
     wrong reason.
   - Prevention: the task requires "no open line" on the default roadmap. Do not reuse that fixture as is.
5. **The 15 s bound is read on a busy machine.**
   - Cause: phase 6 runs while another suite is running.
   - Impact: a false miss.
   - Prevention: 6.1 records the load and allows one re-run.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] **Low, Fix during implementation.** `tasks.md` 5.7b says "the `TypeError` reaches the caller". But
  `RL.main` turns every error into exit 3, with the message in the JSON `error` field
  (`roadmap-loop.mjs:2193-2197`). So the case asserts `code === 3` and an `error` that holds the
  `TypeError`'s message, not a throw. The task's "does not answer exit 0" already holds. Smallest
  correction: replace "reaches the caller" with "reaches `main`, which answers exit 3 with its message".
- [ ] **Low, Nice to have.** 5.8 (`tasks.md:451-452`) names "5.6, 5.7" and not 5.7b. 5.7b changes only a
  test, and 5.8 follows it, so nobody is misled.
- [ ] **Medium, Fix during implementation (carried from round 23).** The next base merge has no task yet.
  When it lands, the merge commit adds a task like 5.6 (CLAUDE.md's merge rules). That task reruns 5.8's
  command and 6.9. It also reruns 6.1 and 6.2 if the merge brings `roadmap-loop.mjs`, `change-loop.mjs` or
  `plugins/panel/` files. The best order is to merge it before 5.8 if it lands in time.

## 11. Explicitly out of scope
- [ ] `status --board` exiting 3 on a roadmap's own unreadable line (Workflow follow-up).
- [ ] How the panes look on the desktop surface (Workflow follow-up).
- [ ] A person's Escape, or the close mark (D-15).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes. Text `status` exited 3 on the base, and it exits 0 now.
2. Is the result measurable? Yes: the two 5.7 tests, the 5.7b guard, and the real command in 6.1.
3. Are error behaviors defined? Yes. Two usage errors are caught, and any other error stops the command.
   5.7b tests the second half.
4. Are edge cases covered? Yes: both languages, the JSON board with and without the worktree, and an
   unexpected error.
5. Are dependencies clear? Yes: 5.7b, then 5.8, then phase 6. The base merge is in section 10.
6. Are contracts defined? Yes. Each board's JSON with that worktree is stated in AC-18 and the scenario.
7. Can two developers interpret this differently? Only in how 5.7b asserts the failure (section 10). Both
   readings fail on a widened catch.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? A base merge that lands after the
    evidence gate (section 10).

## 13. Final conclusion
- Can we start? Yes, with 5.7b.
- What must be fixed? Nothing is mandatory. 5.7b asserts exit 3, not a throw. The next base merge gets its
  own task.
- Main risk if ignored? The evidence is recorded before the last base merge, and the gate must then run
  again.
