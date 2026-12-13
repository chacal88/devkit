<!-- devkit-stage readiness result=passed attempt=5 commit=64c3477538253e931843a0c7dd377ec3f0946eec -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Round 5, checked at `64c34775`, with phase 1's product code uncommitted in the worktree and "the base" read as the local `origin/main` (`7f88c314`, not fetched, the same ref as round 4). `openspec validate suite-lock-in-runner --type change --strict`: valid. `python3 scripts/check.py`: all checks passed. `python3 scripts/gen-catalog.py --check`: exit 0. No test and no suite was run (the caller forbade it), so no gate was run on the base and the results under `proof/` were not reproduced. That is why confidence is medium.

The blocker of round 4 is closed, and so are its three optional items. `64c34775` changes `design.md` and `tasks.md` only.

## 2. Scope validation
Classification: correct. No scope change since round 4; AC-1 to AC-8 keep their tasks and ways to be verified.

## 3. Proposal review
No findings.

## 4. Design review
- D-6 step 5 now sets `asked` back to false after a ledger error, so step 7 makes no second release and prints no second line. This matches the one line the step names.
- Real-run proof and the state folder: `tasks.md`, "How every test run is made", now names the real runs as the exception (`/var/tmp/sl/real-<n>`, runners beside each other), as task 2.10 does.
- No other finding.

## 5. Specs review
No findings (specs unchanged since round 4).

## 6. Tasks review
No findings. Checked:

- Task 2.8, G-5: the grep's hits in the worktree are each passed or exempt by the task's text. The hit round 4 reported, `plugins/openspec/hooks/guard.test.mjs:3020`, belongs to the test at line 3019, `fixtures-key-floor-nits F-4 ...`, which only reads the text of `scripts/test-suite.mjs` and is now exempt. The other hits set their own state folder (`roadmap-loop-conductor.test.mjs:1716`, `roadmap-loop-sessions.test.mjs:1723`, `test-slots.test.mjs:200-205`) or are already exempt.
- Task 2.8, G-6: 39 and 1 in the worktree's `plugins/openspec/hooks/roadmap-loop.mjs`, as named.
- Task 2.2: "S-1 to S-11" now agrees with its own count of 11 tests. Its two comparisons with `origin/main` hold today: the base changed neither `delivery-train-depart-failures.test.mjs` nor a T-25 line of `test-suite.test.mjs`.
- Task 2.5: `git diff --name-only --merge-base origin/main` leaves out the base's 37 commits `HEAD` lacks and keeps uncommitted edits.
- Test counts: `test-suite.test.mjs` 156 now and on the base (166 after phase 2); `git-fake.test.mjs` 89; `test-slots.test.mjs` 53 and `roadmap-loop-conductor.test.mjs` 177 after phase 1's tests, as task 1.1 names.

## 7. Omission detection
- Ordering rules and their real runs: unchanged (R-8, R-9 a and b, R-10, R-11, each naming the winner). No findings.
- Errors, signals, stale entries, older packs, rollback: no findings.

## 8. Execution risks (top 5 failures)
1. Cause: a test starts a runner with no state folder of its own. Impact: it takes or waits on the user's real ledger. Prevention: D-9 and G-5.
2. Cause: an installed pack older than this change writes the ledger. Impact: a waiting whole suite's entry is erased until the next round rewrites it. Accepted in the ADR; stated in `release.md`.
3. Cause: a third selective run on a busy machine. Impact: it waits. Accepted in the ADR.
4. Cause: a base merge at task 2.11 changes a file task 2.2 compares with `origin/main`, or adds a G-5 hit. Impact: a plan edit and a new approval. Prevention: task 2.11 runs 2.7 and 2.8 again.
5. Cause: a ledger that cannot be used. Impact: the run exits 1 before any test file, with one line on stderr. Intended (ADR decision 4; S-11).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
None.

## 11. Explicitly out of scope
- [ ] A lock across machines, the hand-kept `whole-suite.lock`, the CompozyOS loops.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No difference in observable behaviour found.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found beyond the risks of section 8.

## 13. Final conclusion
- Can we start? Yes; implementation can continue.
- What must be fixed? Nothing in the plan. `approval.md` records the plan at `d0cfa26e`, and plan files changed after it (`ae45d018`, `1df689c1`, `64c34775`), so the owner's plan approval has to be renewed.
- Main risk if ignored? Work continues on a plan the owner has not approved in its current text.
