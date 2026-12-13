<!-- devkit-stage readiness result=passed attempt=7 commit=65f0a0c9f1f7b953021f67420562be87f332904e -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Round 7, checked at `65f0a0c9`, with phase 1's product code uncommitted in the worktree and "the base" read as the local `origin/main` (`7f88c314`, not fetched, the same ref as rounds 4 to 6). `openspec validate suite-lock-in-runner --type change --strict`: valid. `python3 scripts/check.py`: all checks passed. `python3 scripts/gen-catalog.py --check`: exit 0. No test file was run (the caller forbade it), so no gate was run on the base and the results under `proof/` were not reproduced. That is why confidence is medium.

Since round 6 (`2e331a7e`), one commit, `65f0a0c9`, changes one bullet of `proposal.md` (`git diff --stat 2e331a7e HEAD`: that file only). The bullet was the only finding of round 6.

## 2. Scope validation
Classification: correct. The edit adds no behaviour; AC-1 to AC-8 keep their tasks and ways to be verified.

## 3. Proposal review
No findings. The `test-suite` entry now says six added requirements, and `specs/test-suite/spec.md` adds six. The two newly named match their requirements: "a checkout without the ledger module takes none" (spec lines 17-23) and "a whole run under its callers' gates takes the whole-suite slot" (spec lines 91-93).

## 4. Design review
No findings. `design.md` is unchanged since round 6. Claims about the base checked again on `origin/main`:

- `plugins/openspec/hooks/test-slots.mjs`: `SLOTS_LOCK.waitMs` 5 s (line 15), `SLOT_STEP_MS` 15 s (16), `tryTakeSlot` (88), `releaseSlots` (120), `waitForSlot` (134); no `suiteWaiting`, `callerPlan` or `ancestorPids`.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `testRunCmd` (2881) handles SIGINT and SIGTERM only (2910).
- `scripts/test-suite.mjs`: `selectOwn` loads `deliver-check.mjs` and `guard.mjs` (787-789), no SIGHUP, exit 130 or 143 (916), no use of `test-slots`.
- `plugins/openspec/hooks/train-loop.mjs#runSuite` (89) and its three calls (723, 765, 837).
- `run-file.mjs`: `DEFAULT_GATES` 2 (52), `trainAtWorkOf` (369); `deliver-check.mjs`: `TRAIN_BRANCH` (1445), `currentBranch` (3831).
- The `CONTRIBUTING.md` sentence the proposal removes is at line 66.

## 5. Specs review
No findings. The delta is unchanged since round 6.

## 6. Tasks review
No findings. `tasks.md` is unchanged since round 6.

- For the conductor, not a plan defect: the red run of gate 1.9 (`specs-strict.test.mjs`, 1817 tests, 1 fail) is now `proof/gate-1-red.txt`, and `proof/gate-1.txt` was rewritten during this review with no `suite:` line yet. Gate 1.9's row reads `pass` only from a finished green run.

## 7. Omission detection
- Ordering rules and their real runs: R-8, R-9 a and b, R-10 and R-11 of `design.md` each hold both outcomes together. No findings.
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
- What must be fixed? Nothing that blocks. `approval.md` records the plan at `d0cfa26e`, and plan files changed after it (`ae45d018`, `1df689c1`, `64c34775`, `2e331a7e`, `65f0a0c9`), so the owner's plan approval has to be renewed.
- Main risk if ignored? Work continues on a plan the owner has not approved in its current text.
