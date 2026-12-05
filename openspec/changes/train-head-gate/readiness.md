<!-- devkit-stage readiness result=passed attempt=4 commit=424607645cb168ec112f4dfabc790aa6c4bea92e -->
# Readiness review: train-head-gate

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

This round reviews the plan as revised after approval, with phase 1 implemented and uncommitted
(tasks 1.1 to 1.4 ticked). The two revised points are task 1.5, with `design.md` D-13 "Existing
lists edited with the map" and task 2.1's list edits, and the narrowed H3. `approval.md` records the
plan hash of the plan before this revision; whether a new approval is needed is the flow's and the
owner's, not part of this verdict.

## 2. Scope validation
Classification: correct. The revision adds one test-data task and narrows one test. It adds no
behaviour, no requirement and no acceptance criterion.

## 3. Proposal review
No blocking finding. One Low item in section 10 (the Impact list).

## 4. Design review
Re-derived against the code at `42460764` and the working tree.

- D-13, task 1.5: `KEPT_HUB_READERS` (`plugins/openspec/hooks/test-suite.test.mjs:1200`) is compared
  exactly for `change-loop.mjs` and `deliver-check.mjs` (`hubLinkProblems`, lines 1234-1262), and
  `DIRECT_ENTRIES` (line 2157) is compared with `map.direct` by `deepEqual`, with a direct entry or a
  `NO_DIRECT` reason asked of every hook script. Correct as written.
- `node scripts/test-suite.mjs --own-files` on the working tree (fake git,
  `TMPDIR=/var/tmp/devkit-suite`): 65 files, 4482 tests, 4479 pass, 3 fail, 363.2s. The three
  failures are `test-map-hub-links AC-3`, `test-map-hub-links AC-4` and `fast-suite AC-8`, all in
  `test-suite.test.mjs`, and each is what task 1.5 edits. No other pin of phase 1 is missing from the
  plan within that selection.
- The list and map edits of 1.5, 2.1, 2.3, 3.2 and 3.3 were applied to a scratch copy (stub
  `train-head.mjs` and `train-head.test.mjs`), and `test-suite.test.mjs` and `git-seam.test.mjs` were
  run there. The one failure was `suite-speed AC-7`, because the copy had no `.git` ("not a git
  repository"); that test is not among the failures of the run in the real worktree. The stubs prove
  the map and list edits, not the future code of phase 2.
- H3: `plugins/openspec/hooks/train-loop.mjs` calls `release-merge.mjs` with `--merge` only inside
  `build`; the call at line 445 passes `--base`, and the `'--merge'` of lines 570-571 belongs to
  `gh pr merge`. `removeWorktree` is the constant at line 237 with the signature `(root, env, path)`
  that D-8's `dropHead(root, env, wt)` keeps. So the narrowed pattern is satisfiable and still fails
  on the join left inline. With the import, the `joinHead(` call in `build` and
  `const removeWorktree = dropHead;`, it keeps AC-2's "one helper".

## 5. Specs review
No findings from the revision. `openspec validate train-head-gate --type change --strict`: valid.

## 6. Tasks review
Task 1.5 names the file, the lists, the stems, the invariant, layer and suite, and a check. Its
commit (the one of 3.1) and task 2.1's own list edit are consistent with each other. Gate 1.6 is
expected red until 1.5 is done. `python3 scripts/check.py` passes on the working tree. AC-1 to AC-7
keep their tasks and ways to be verified.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a map edit in phase 2 or 3 links a test to a pinned key that the plan does not list.
   Impact: a red gate. Prevention: task 2.1 says to add it to the list in the same commit.
2. Cause: the host refuses the worktree or the process-group kill. Impact: the step cannot run for
   real. Prevention: the real-host proofs of task 3.1.
3. Cause: the installed plugins lag and know no `trainHead`. Impact: no AC-7 row. Prevention: the
   worktree's loop and the D-15 addendum (Workflow follow-up).
4. Cause: a sibling change lands on the shared functions first. Impact: merge conflicts, stale
   evidence. Prevention: the landing order and one merge of `main` before final evidence.
5. Cause: `train-ci-citation-allowlist` is not on `main` at delivery. Impact: the train's CI may
   refuse the join's rewrite. Prevention: the coordinator decides before the pull request.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `proposal.md`, "Impact". It names two new test files and
  `scripts/test-map.json`, but not the edits to `test-suite.test.mjs`, which `design.md` "Files" and
  task 1.5 hold. Add it, since the review reads the proposal as claims about the files.
- [ ] Low, fix during implementation: `design.md` T8. Cover an unresolvable `branch` sha and an
  unresolvable `base` sha separately.

## 11. Explicitly out of scope
- [ ] A code review of the uncommitted phase 1 diff: that is the review bench's.
- [ ] The CI check `devkit-reviews` and the train's own runner.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md`, "Why").
2. Is the result measurable? Yes, AC-1 to AC-7.
3. Are error behaviors defined? Yes (D-8, D-9, D-11).
4. Are edge cases covered? Yes (T4 to T15, H1 to H13).
5. Are dependencies clear? Yes: sibling changes, installed plugins, task order.
6. Are contracts defined? Yes: setting, row, JSON and exit codes.
7. Can two developers interpret this differently? Not in a way that changes behaviour or scope.
8. Are any decisions implicit instead of written? None that blocks a task.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Host behaviour of the worktree and
    signals, which task 3.1 probes before the documents.

## 13. Final conclusion
- Can we start? Yes: continue with task 1.5, then gate 1.6.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? The two Low items only weaken the proposal's file list and one test case.
