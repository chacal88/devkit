<!-- devkit-stage readiness result=passed attempt=3 commit=d0cfa26eb4e63fea9157dde8ebe072e471bd1b54 -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Round 3, checked at `d0cfa26e` (plan files uncommitted; proposal, design, specs and tasks at attempt 3). `openspec validate suite-lock-in-runner --type change --strict`: valid. `python3 scripts/check.py`: all checks passed. `python3 scripts/gen-catalog.py --check`: exit 0. `origin/main` (the local ref, not fetched) holds no commit that `HEAD` lacks. No test and no suite was run (the caller forbade it), so the gate commands of 1.9 and 2.12 were not run on the base, and every red or green expectation of 1.3 and 2.4 is read from the code. That is why confidence is medium.

The two blockers of round 2 are closed. A checkout with no `deliver-check.mjs` takes no slot (D-5, D-6 step 0, a spec requirement, ADR decision 1), so T-25 and `train-failure-record AC-10` stay unedited. R-11 holds an ancestor's suite and an ancestor's gate together and names the winner. The three optional items of round 2 are in the plan.

## 2. Scope validation
Classification: correct. Problem, scope and non-goals are explicit; AC-1 to AC-8 each have a task and a way to be verified.

## 3. Proposal review
No findings.

## 4. Design review
Claims that hold, read in the code:

- The ledger's shape and rules: `test-slots.mjs` `emptyLedger`, `rawLedger`, `liveOnly`, `tryTakeSlot`, `releaseSlots`, `waitForSlot`; its header names `test-run` as the only caller.
- `testRunCmd` (`roadmap-loop.mjs:2870-2911`): two `rootOf(ctx.cwd)` calls (2874, 2875), 40 in the file, SIGINT and SIGTERM only (2894).
- The runner (`scripts/test-suite.mjs:786-800`, `819-920`): `selectOwn` alone loads `deliver-check.mjs`; the handlers follow the selection lines; exit 130 or 143.
- `currentBranch` (`deliver-check.mjs:3830-3833`) and `mainRoot` (`change-loop.mjs:1768-1771`) do not throw outside a git repository, so the `git: false` tree of `test-suite.test.mjs:1861` meets no new failure. `DEFAULT_GATES` is at `run-file.mjs:47`.
- D-5's enumeration: `tree()` of `test-suite.test.mjs` links `deliver-check.mjs` but for `link: false`, used by T-25 alone; `git-fake.test.mjs:1947` links it; `delivery-train-depart-failures.test.mjs:369` copies only the three runner scripts.
- The installed 0.72.3 pack: `tryTakeSlot` is identical to the worktree's, `test-run` has the typed path (`roadmap-loop.mjs:2872`), and `train-loop.mjs:723,765,837` pass a report folder, as in the worktree. R-7 and R-11 can run.
- `test-slots.mjs` has 3 entries in the map's `files`; `test-suite.test.mjs:2559` pins its `direct` entry, which D-10 leaves as it is.
- The existing tests of `test-slots.test.mjs` that hold a slot with `process.pid` take none in the spawned call (T-4) or ask with that same pid (the dead-pid test), so D-4 and D-1 do not change them.
- Test counts 37, 175, 155 at the base give 53, 176, 165 as tasks 1.1 and 2.2 state.
- `git-seam.test.mjs` refuses a spawn whose program is git or no string; `ps` as a literal passes.

No metadata, roadmap or current-state artifact applies. No failed derivation. Three wording defects, none of which changes behaviour, are in section 10.

## 5. Specs review
The deltas keep every scenario of the three modified requirements and add the outcomes of D-1, D-4, D-6 and D-8. No findings.

## 6. Tasks review
Ordered by dependency, each phase ends in a gate, the counted checks match the base. One wording defect in section 10 (the test-run rules against the real runs).

## 7. Omission detection
- Ordering rules and their real runs: the first cause that holds gives the wait line (R-9 a and b); the train before a waiting whole suite (R-8); no file over a wait (R-10); an ancestor's suite over an ancestor's gate (R-11). Each pass condition names the winner.
- D-6 step 7 (a slot that cannot be given back only warns and the run keeps its exit code) is read here as the effect of one error, not as an order between two outcomes; S-11 already holds a passing run and a held lock together on a real runner process. No real run is required.
- Parser rule of `openspec/config.yaml` (`ancestorPids` reads `ps`): empty, unreadable and incomplete input are decided (D-4, L-11).
- Errors, signals, stale entries, older packs, rollback: no findings.

## 8. Execution risks (top 5 failures)
1. Cause: a ledger error before the files leaves `asked` true. Impact: the `finally` tries the release again and prints a second line, where the spec says one. Prevention: section 10, first item.
2. Cause: D-8 is followed as written, `caller:` for `callers:`. Impact: a whole suite inside a gate's `test-run` waits for its own caller. Prevention: P-3 fails on it; section 10.
3. Cause: a test starts a runner with no state folder of its own. Impact: it takes or waits on the user's real ledger. Prevention: D-9 and G-5.
4. Cause: an installed pack older than this change writes the ledger. Impact: a waiting whole suite's entry is erased until the next round rewrites it, and its gate starts beside a whole suite. Accepted in the ADR; stated in `release.md`.
5. Cause: a third selective run on a busy machine. Impact: it waits, a hand-run file included. Accepted in the ADR.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
All can be left to the implementation: the spec and the tests already fix the behaviour. An edit of a plan file makes this review stale.

- [ ] Low, fix during implementation: design.md D-6 steps 5 and 7 (lines 188-204). After a ledger error `asked` is still true, so the `finally` of step 7 runs on the way to exit 1. The spec scenario "A ledger that cannot be used" wants one line: clear `asked` in step 5's path.
- [ ] Low: design.md D-8 (lines 222-223) writes `waitForSlot({ ..., caller: plan.drop })`; the parameter is `callers` (D-3, D-6 step 4, task 1.4).
- [ ] Low: design.md D-4 (lines 133-137) writes `drop: null` for the two `under` outcomes and then says their `drop` is `[]`. Use `[]`.
- [ ] Low: tasks.md, "How every test run is made", says every runner run takes `DEVKIT_STATE_DIR=/var/tmp/sl/state` and starts with no other suite running; 2.10 and design.md "Real-run proof" use `/var/tmp/sl/real-<n>` and start runners beside each other. Read the real runs' own setting as the exception, with the coordinator's grant still asked before 2.10.

## 11. Explicitly out of scope
- [ ] A lock across machines, the hand-kept `whole-suite.lock`, the CompozyOS loops.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, a ledger error before the files and at the release included.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Only on internal wording (section 10), with the same observable behaviour.
8. Are any decisions implicit instead of written? None found. The two points the owner was not asked by themselves are written in the ADR for the plan approval.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; the red and green expectations of 1.3 and 2.4 are first run during implementation, and tasks.md sends a different result back to the planner.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval.
- What must be fixed? Nothing.
- Main risk if ignored? None open; the items of section 10 are wording.
