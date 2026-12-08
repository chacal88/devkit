<!-- devkit-stage readiness result=passed attempt=1 commit=7f6624dbf46572d5e5b3f3d8198c431aa07c3e09 -->
# Readiness review: train-head-orphan-registration

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Notes on the method: `openspec instructions readiness` does not exist for the `devkit-lite` schema (it lists requirements, proposal, specs, tasks, approval, unit-tests, e2e-tests, evidence, review, retro), so the header and sections follow the `plan-readiness-review` skill template. `openspec validate train-head-orphan-registration --type change --strict --no-interactive` passes (`skip_specs` accepted, zero deltas). No test suite and no `train-head.mjs` file was run, as instructed; the gate commands of tasks 1.9 and 2.9 were therefore not run on the base here (see section 6).

## 2. Scope validation
Classification: correct

One function (`dropHead`) and one private helper in `plugins/openspec/hooks/train-head.mjs`, two stderr lines in its two callers, six new test cases. In and out of scope are explicit (`proposal.md` "Non-goals"; `requirements.md` "Out of scope"). AC-5 and AC-6 are the two conditions the coordinator set; they narrow the cleanup and do not widen it. `skip_specs: true` is right: the canonical requirement "The step leaves no worktree behind" (`openspec/specs/delivery-train/spec.md:656`) already says what this restores.

## 3. Proposal review
- Problem is stated with the exact path that breaks it: `git worktree remove --force` fails, `rmSync` deletes the folder, the registration stays, `sweepHeads` skips it (no `owner.pid`), nothing prunes.
- AC-1 to AC-6 are observable and each has a task (table at `tasks.md` lines 76-82; AC-5 and AC-6 map to 1.1, 1.4 to 1.7).
- Non-goals tight: no repository-wide prune, no "folder is gone" sweep, no JSON field, no message key.
- `release.md` reads: `packs:` with `devkit-openspec: patch`, a `## ` title and a body, no fence left open. No task bumps a version, edits a CHANGELOG line or numbers an ADR.

## 4. Design review
There is no `design.md` (devkit-lite); the how is O-1 to O-3 in `tasks.md` lines 29-62, which is enough for a change of this size. Claims about internals, re-derived against the code:

- `dropHead` at `train-head.mjs:60` runs `git worktree remove --force`, ignores the status, then `rmSync` (lines 60-63): true.
- `sweepHeads` at line 98 calls `dropHead` at line 106 and skips an entry when `ownerOf` is null or the owner is not gone (lines 101-105): true. The `finally` of `runTrainHead` calls `dropHead` at line 239: true (the plan's line numbers are exact).
- `train-loop.mjs:547` is `const removeWorktree = dropHead;`: true. The train runs its own `git worktree prune` at `train-loop.mjs:620, 767, 769`: true. `grep prune plugins/openspec/hooks/train-head.mjs` finds nothing today, so the task 1.7 check ("finds none") is satisfiable.
- `git rev-parse --path-format=absolute --git-common-dir` is the form `train-loop.mjs:468, 473` uses, and the fake git parses `--path-format=` (`scripts/git-fake.mjs:1997`): true.
- The fake git's `worktree remove` refuses a locked worktree and is fatal for an unknown path (`git-fake.mjs:3697-3699`), and it supports `worktree list --porcelain` (line 3655): the claim that fake-git train tests see at most one more `worktree list` call holds. The delivery-train tests that mention `worktree list/remove` read state (`delivery-train-depart*.test.mjs`, `delivery-train-after.test.mjs:680`); none asserts a list of git calls.
- Test helpers the cases use exist in `train-head.test.mjs`: `registered` (line 20), `joinOne` (22), `noted` (167), `headWorktrees` (183), `nothingLeft` (184), `deadRunLeft` (486), `realGit` imported (line 16). H1, H3, H10, H11 (read-only folder, `chmod 500`, line 640), H15 and H17 (line 531) exist as the plan describes. The highest H number used is H19, so H20 to H25 are free.
- `scripts/test-map.json`: `files["plugins/openspec/hooks/train-head.mjs"]` (line 1685) and `direct[...]` (line 2118) both list `train-head.test.mjs` (and `train-head-gate.test.mjs`). No file is added or moved, so no map edit is needed: true.
- ADR 0046 decision 3 quote ("The helper removes what it creates. The worktree and its folder are removed whether the command passes, fails or the run is interrupted.") matches `docs/adr/0046-train-head-gate.md:45-47` word for word. ADR 0041 decision 5 quote matches `docs/adr/0041-git-seam-tests.md:77-79`. Both are on the side of this change; neither is contradicted. No new ADR is needed: the change adds no decision that amends an ADR.
- Git behaviour the cases rely on is the real behaviour: a locked worktree makes `worktree remove --force` fail; a locked worktree whose folder is gone is still listed; git derives a worktree's listed path from its `gitdir` file (so H23 reaches O-2 step (1) and stops, as the plan says); `list` follows a symlinked administrative folder (H24 asserts `registered(p)` names the head before the drop, so a wrong belief fails loudly rather than passing for the wrong reason). These git facts are from my knowledge of git, not run here (hypothesis, guarded by the tests' own pre-assertions).

Metadata, roadmap and current-state files: the project's roadmap line is cited (`openspec/roadmaps/train.md`); nothing else is required.

## 5. Specs review
No spec delta, by `skip_specs: true`. The canonical requirement and its two scenarios ("Pass, fail and conflict", "A killed run's leftover") already cover the behaviour; the tests H20 to H25 add the failing-removal path. No requirement lives only in a support doc.

## 6. Tasks review
- Order: red cases 1.1 to 1.5 (marked "red before 1.7"), guard cases 1.4 and 1.6 (green before and after, with the reason stated), green 1.7, named-file run 1.8, phase gate 1.9, then the evidence phase 2.1 and 2.9. Dependencies are obvious.
- Gates follow `openspec/config.yaml` rules: phase 1 names `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`; the last phase names `--own-files`; each selective part is its own `pass` row with `selected` and `suite:` lines; output saved under `proof/`. The base merge precedes the evidence gate (2.1). Files run through `scripts/test-suite.mjs`, never bare `node --test`.
- Every task path is under a real directory. The gate commands exist on the base; I did not run them (instruction), so "red on the base" is unverified here. Both gates are long runs the conductor takes in a slot.
- Each condition of the joined rule has a test on each side: (a) real folder vs symlink (H20 vs H24), (b) `gitdir` at the head vs elsewhere (H20/H24 vs H23), `rmSync` returned vs threw (H20 vs H25), registered vs never registered (H20's second part).
- The failure path is proved as well as the success path (H24b through the step's `finally`, with its stderr line), which is the CLAUDE.md rule on a plan that reacts to a failure.
- The existing-tests grep is recorded (tasks.md "Existing tests" paragraph) and agrees with my own grep.

## 7. Omission detection
- Validation / error handling: the helper's `try`/`catch` returns the first line of the error and never replaces the step's answer; a non-zero `rev-parse` returns a stated line; missing, unreadable or empty `gitdir` and a missing `worktrees/` folder are named (unterminated input: the content is trimmed, no closing line is needed).
- Permissions: a failed `rmSync` deletes nothing (AC-6, H25).
- Idempotency / concurrency: the cleanup is scoped to the one head folder `dropHead` just removed; another run's registration is untouched (AC-3, H21 and H22).
- Rollback / migration / flags: none needed; the change only widens a cleanup on a path that already failed.
- Observability: one stderr line, no JSON field, no message key.
- Compatibility: `worktree.useRelativePaths` (relative `gitdir`) and a symlinked `tmpdir()` (realpath) are handled in O-1 and O-2.
- Test strategy and evidence expectations: stated per task.

## 8. Execution risks (top 5 failures)
1. Cause: H24 depends on git following a symlinked administrative folder. Impact: on a git version that does not list it, H24's pre-drop assertion fails. Prevention: the assertion is already in the test; it fails loudly, not silently.
2. Cause: realpath versus recorded path (a symlinked `tmpdir()`). Impact: a registered head is not matched and nothing is deleted. Prevention: O-1 computes `real` before the removal and matches either form; the real-git cases exercise it.
3. Cause: `rmSync` of the administrative folder fails. Impact: the entry stays. Prevention: the failure falls into the helper's `try`/`catch` and is reported on stderr; the step's answer is unchanged.
4. Cause: the stderr write in `sweepHeads` has no case of its own (H24b covers the step's `finally` only). Impact: a typo in the sweep's write would pass the suite. Prevention: see section 10.
5. Cause: the base moves before the evidence gate. Impact: a stale `--own-files` row. Prevention: task 2.1 and the standing rule of a new row after a stale merge.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `tasks.md` task 1.3 (H22) could also assert that `sweepHeads` writes the kept line to stderr in a kept case, so the second write in O-3 is covered. Not required: AC-5 asks one test per side of each condition, and the report line is covered through the step.

## 11. Explicitly out of scope
- [ ] A repository-wide `git worktree prune`; sweeping entries by "folder is gone"; the line `train-head-signal-window-and-own-folder-tests`; the train's own prune calls; any JSON field or message key.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: a failed `git worktree remove` followed by a successful `rmSync` leaves a registration for good.
2. Is the result measurable? Yes: `git worktree list --porcelain` names no `devkit-train-head-` worktree (AC-1, AC-2), and the kept-registration cases are asserted.
3. Are error behaviors defined? Yes: the helper's returned lines, the `try`/`catch`, and a thrown `rmSync` unchanged (H11, H25).
4. Are edge cases covered? Yes: symlinked administrative folder, `gitdir` elsewhere, never-registered path, relative `gitdir`, missing files, locked head, another run's live-owner registration.
5. Are dependencies clear? Yes: no new file; the map already selects the tests; the base merge is a task.
6. Are contracts defined? Yes: `dropHead` returns `null` or one line; the stderr format is fixed; no JSON field changes.
7. Can two developers interpret this differently? Only on the helper's name and the wording of lines no test matches; the ones a test reads (`/resolves outside/`, the `train-head: kept the registration of <wt>: ` prefix) are pinned.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes; AC-1 to AC-6 each have a task and a check.
10. What will be discovered too late if implementation starts now? Nothing material; the likeliest surprise is a git-version difference in H24, caught by its own pre-drop assertion.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? The untested stderr write in `sweepHeads` (Low).
