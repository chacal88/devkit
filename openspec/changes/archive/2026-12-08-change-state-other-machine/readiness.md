<!-- devkit-stage readiness result=failed attempt=3 commit=81a30430f767c145bef537438b14881a72eab2f3 -->
# Readiness review: change-state-other-machine

Round 3 (head `81a30430`), the plan read against the implemented state after AC-7. Round 2 was APPROVED.
No test file or suite was run. `openspec validate change-state-other-machine --type change --strict
--no-interactive`: valid, no INFO line (the sibling's two requirements are in `openspec/specs/devkit-panel/spec.md:512` and
`openspec/specs/roadmap-coordination/spec.md:1119`, so the MODIFIED blocks apply).

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: the code is implemented; three narrow artifact fixes are owed before the evidence and the review round.

## 2. Scope validation
Classification: correct. AC-7 and its ADDED requirement ("The probe's states cost a bounded amount per
change") are in requirements.md, proposal.md (line 79), design.md (D-10), tasks.md (1.6, table row AC-7) and
the spec delta (`specs/roadmap-coordination/spec.md:45-52`), with one scenario. `git diff origin/main --name-only`
outside the change folder lists only files of design.md's file table (the extra `fake-gh-writes-whole`, train and
`config.yaml` paths are `origin/main` ahead of `HEAD`, not this branch's edits; `git diff HEAD...origin/main` outside
`openspec/changes` and `openspec/trains` is `openspec/config.yaml` and `openspec/roadmaps/train.md` only).

## 3. Proposal review
Consistent with the implemented rule. The 15 s limit is context only everywhere it appears (proposal 17-18, design 30-35,
D-10, tasks Workflow follow-up). No stale "state for every change" wording found by grep.

## 4. Design review
Code claims checked: `probeStates(ctx, lang, { start, claims, ids })` (`roadmap-loop.mjs:2825`) reads `ctx.runIndex(start)` once
(line 2828) and calls `stateEntries(..., { ids: selected, ... })` once (2833); `contextOf` takes `runIndex = runIndexOf` (3214);
`rowStateOf(f, p, lang, local = f)` and `remoteStateOf` exist (505, 515); `machine-probe.mjs`, `run-file.mjs` and
`scripts/test-map.json` are not in the diff; `docs/adr` shows only `docs/adr/0056-change-state-other-machine.md`; `docs/openspec-flow.md`
no longer holds "each of its changes' state entry". Design D-10 line 392-396 still instructs an idle three-command run for
`proof/real-run-probe.txt` while saying the idle timing is superseded (see F-2).

## 5. Specs review
Both deltas are well formed; every decision-table outcome of D-1 has a scenario (placed here, claimed here, claimed by another
machine, no machine name, run files unreadable, one unreadable change, through the probe, cost). The cost scenario states the
three figures per `n` and "recorded beside them", testable.

## 6. Tasks review
Ticked tasks 1.1 to 1.7 and 2.1 to 2.4 each carry a Done line; the ones I could re-derive match the code and the proof files
(1.4 greps above; 1.7 `proof/real-run-board.txt` ends `# exit 0`, no home folder or host name in any proof file; 2.2
`proof/red-2.txt` names 7 failures, S5 explained). Unticked (1.9, 2.5, 2.6, 2.9) are gates still to run. Findings F-1 to F-3 below
are the places where a ticked task does not match its own proof.

## 7. Omission detection
None beyond F-1 to F-3. The merge of `origin/main` (`a272fc01`, train 86) is owed before the last verify and review
(`git merge-base --is-ancestor origin/main HEAD` exits 1 now); it brings no file of this change's product edits.

## 8. Execution risks (top 5 failures)
1. The verifier copies the cpu-s figure of `timing-loaded.txt` into an `evidence.md` row and a reviewer recomputes a different
   one (F-1). Prevention: correct the figure first.
2. The verifier cannot read from `proof/real-run-probe.txt` which changes were selected, so the "unselected change has `state null`"
   check of 1.6 has no evidence (F-2).
3. The new `Red at the base` rule (on `origin/main`, `openspec/config.yaml`) reaches the branch on the next merge and `deliver-check`
   counts a red row worded "fail" as an open defect (F-3).
4. The `fail`-worded rows for tests the plan says pass at the base (C3) read as a defect.
5. A later merge that touches `roadmap-loop.mjs` or the panel forces the `plugin test` part of 2.9 again (already in the Workflow follow-up).

## 9. Mandatory fixes before implementation
- **F-1 (Medium, Mandatory before the verifier writes `evidence.md`): the cpu-s deltas do not match the file's own rows.**
  `proof/timing-loaded.txt` lines 5-8: pair 1 is (29.32 + 28.05) - (17.26 + 16.71) = 23.40, written 23.3 (line 10); pair 2 is
  (26.05 + 29.14) - (13.79 + 13.62) = 27.78, written 28.4 (line 11). The per-change figures follow: 5.85 and 6.95, written 5.8 and 7.1
  (`design.md` lines 415-417, `tasks.md` 1.6 Done). The git (1365, 1301), gh (17, 22) and real (38.5, 47.1) deltas are right. AC-7 still
  passes on every figure (6.95 under 8, 341 under 400, 5.5 under 6), so the verdict of AC-7 stands. Smallest correction: write 23.4 and
  27.8 in `timing-loaded.txt`, and 5.9 and 6.9 per change in `design.md` D-10 and `tasks.md` 1.6.
- **F-2 (Medium, Mandatory before evidence): `proof/real-run-probe.txt` does not hold what task 1.6's Check reads, and the task
  contradicts itself.** Task 1.6 still says "Save ... the commands, those lines, the `uptime` lines and the three `real`, `user` and
  `sys` lines" and checks "each unselected change has `state null`" and "the base's run has no `state`", and D-10 (lines 392-406)
  still describes an idle three-command run, while the Revised paragraph says the loaded pairs replace the time check and "no idle run
  is owed". The file has per-change `keys` and `state` only: no claim machine, no held and no selected column (so the one `state=null`
  change, `boarded-pr-body-ac-ids`, cannot be shown to be unselected), no commands, no `n`, no base line, and neither the
  `# <command> at <git rev-parse HEAD>` first line nor the `# exit <code>` last line that tasks.md line 36-38 requires for every saved
  output (`red-1.txt` and `timing-loaded.txt` lack them too). Smallest correction: either add the missing columns and the header
  and footer lines to the file (extracted from a rerun of the scratch script), or edit task 1.6 and D-10 to say which of those lines
  the revised task no longer owes and that the file is a loaded-run record.
- **F-3 (Medium, Mandatory before the next merge of `main` is reviewed): the red run does not meet the `Red at the base` rule
  now on `origin/main`.** The rule: a plan that states a test is red or green at the base has run that test file alone at the base,
  output saved under `proof/`, and its evidence row reads "pass: red on the base as the plan expects" with the measured numbers.
  `proof/red-1.txt` is one run of three files together (`suite: 3 files, 484 tests, 466 pass, 18 fail`), and it records C3 failing
  (line 15), with a trailing note that C3 "run alone on the base code ... passes" but no saved output of that alone run, while
  design.md's table (lines 528-540) states C2 and C3 pass at the base. Smallest correction: after the merge, run each of the three
  node test files alone on the base pack, save each output under `proof/` (C3 included, with its passing result), and have the
  verifier word the red rows as the rule says; or state in task 1.3 that the rule is met by those saved runs.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: task 1.3 still names the scratch worktree at `d140894a`; `proof/red-1.txt` line 1 says
  `origin/main ff506cc3` plus the test files. Say which in task 1.3.
- [ ] Low: `design.md` line 600 (effort table) still reads "1.6 idle, three timed commands".
- [ ] Low: task 2.2's Check lists S5 among the failures; its Done line says S5 is not in `proof/red-2.txt`. Reword the Check.

## 11. Explicitly out of scope
- [ ] Per-change isolation of an unreadable state (candidate follow-up, opened only on a measured reason).
- [ ] The base's `status --json` time past the probe's 15 s limit and the git calls of `change-loop.mjs state` (Workflow follow-up (1) and (2)).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes; AC-7 states three figures per selected change and the real run states pass or fail for each.
3. Are error behaviors defined? Yes (every state null, exit 0, other keys unchanged).
4. Are edge cases covered? Yes (J3, J4, J7, J8, B9).
5. Are dependencies clear? Yes; the sibling is archived on `main` and the MODIFIED blocks validate.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Only what task 1.6 still owes of the idle run (F-2).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes, once F-1 to F-3 are made.
10. What will be discovered too late? The `Red at the base` rule when the next merge of `main` is reviewed (F-3).

## 13. Final conclusion
- Can we start? The implementation stands; fix F-1 to F-3 (artifacts only, no product code) before 1.9, the merge of `main` and the evidence.
- What must be fixed? F-1, F-2, F-3.
- Main risk if ignored? Evidence rows that a reviewer recomputes or that `deliver-check` reads as a defect.
