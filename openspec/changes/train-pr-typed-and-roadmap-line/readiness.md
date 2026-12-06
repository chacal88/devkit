<!-- devkit-stage readiness result=passed attempt=2 commit=ada0164984dcc45b0b378545120a5d4570f01c50 -->
# Readiness review: train-pr-typed-and-roadmap-line

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The one blocker of round 1 is closed. `proposal.md:21-23` promises each test shown red without the guard code. Task 1.1 (`tasks.md:79`) now requires it: the guard rule is set aside in a scratch copy, the six tests run, the output goes to `proof/red.txt`, and the green output goes to `proof/green.txt` after 1.2. `openspec validate train-pr-typed-and-roadmap-line --type change --strict --no-interactive` passes.

## 2. Scope validation
Classification: correct. One guard branch, six tests, one doc clause and a patch release note. The non-goals are explicit.

## 3. Proposal review
Clear problem and five measurable ACs. The impact lists the three edited files. `scripts/test-map.json` needs no edit because no test file is added or moved. The proposal and task 1.1 now agree on the red proof.

## 4. Design review
There is no `design.md`; for `devkit-lite` the how is in tasks.md H-1 to H-5, which suits a change this size. The claims about `guard.mjs`, `isRoadmapFile`, `prHead`, `defaultRef`, the `gh pr create` loop order and `docs/openspec-flow.md` line 370 were re-derived against the code in round 1 and have not changed (HEAD is still `ada01649`).

New check this round, the red procedure of 1.1, run for real. Copying the hooks folder alone to a scratch path fails (`test-fixtures.mjs` imports `../../scripts/git-fake.mjs`, then `plugins/openspec/schemas`). Copying `plugins/openspec` and `scripts` into a scratch root, with `guard.mjs` taken from `HEAD`, works. `node --test --test-name-pattern="^roadmap line pr"` then gives 6 tests, 4 pass and 2 fail. The two failures are the AC-1 rows (tests 1 and 2) and the four negatives pass, exactly as 1.1 states. The procedure is therefore feasible as written.

## 5. Claims verified against live code
Verified in round 1 and unchanged: the loop order (slice, train, `changeAt`), `prHead` forms, `defaultRef` returning null, `gitRead` as the seam, `isRoadmapFile` matching the task wording, the three-dot diff precedent, `prViolation` message for AC-2, and the 5 existing `conductor train pr` tests. The red/green run above confirms the six draft tests behave as the table in H-3 says.

## 6. Spec review
`specs/roadmap-conductor/spec.md` adds one requirement with scenarios, and the validator passes. No decision table exists in the package.

## 7. Task review
Tasks are ordered, checkboxed and have checks. Every path is under a real directory. `release.md` exists and is well formed (`packs:` with `devkit-openspec: patch`). No task bumps a version, edits the CHANGELOG or numbers an ADR. The gate (`test-suite.mjs --own-files` and `check.py`) is the last phase's selective gate. It is not run here, since the caller handles long gates.

Low, Fix during implementation: `tasks.md:79` says "the file restored from `HEAD` into a scratch copy" but does not say that the copy must hold the whole `plugins/openspec` and `scripts` trees for the test file to run. Smallest correction: the implementer copies both into a scratch root, puts the `HEAD` `guard.mjs` there and runs the test file from it. This was proven above and needs no plan edit.

## 8. Omissions and top production risks
1. Cause: a stale local head ref gives a diff that is not what is pushed. Impact: a non-roadmap push gets through the hook. Prevention: none needed, CI `devkit-reviews` remains; it is a known limit.
2. Cause: the default `TMPDIR` makes the socket tests fail. Impact: a false red gate. Prevention: the `env TMPDIR=/var/tmp/devkit-suite` prefix is in the tasks.
3. Cause: a whole-suite lock appears during a run. Impact: a flaky gate. Prevention: the preamble of tasks.md.
4. Cause: the doc clause is not on one line. Impact: broken table rendering. Prevention: the check in 1.3.
5. Cause: `proof/red.txt` is produced from the wrong copy (the draft guard still in place). Impact: red evidence that shows green. Prevention: the check that two tests fail in `red.txt` (1.1 states which two).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] One test, or one sentence in H-2, that a train head with only roadmap files still takes the train rule (AC-5 is otherwise pinned only by the existing tests).
- [ ] Say in H-2 that the local head ref is what is read.
- [ ] Name in 1.1 the scratch root layout (see section 7).

## 11. Explicitly out of scope
- [ ] The typed `/devkit train`, `deliver-check` and the `devkit-reviews` workflow.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, five ACs with a test or a doc check each.
3. Are error behaviors defined? Yes, any error means today's judgement.
4. Are edge cases covered? Yes: look-alike paths, empty diff, missing head, no origin.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No; the red proof is now one procedure.
8. Are any decisions implicit instead of written? Only the Low points above.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing material.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? Red evidence taken from the wrong copy (section 8, item 5).
