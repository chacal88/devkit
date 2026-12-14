<!-- devkit-stage readiness result=failed attempt=10 commit=7b94eb0ad1de4b63a61a74b454c6f6f3574172c5 -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: medium
- Ready to implement: no

Round 10, checked at `9003e69c` (the plan revision after review round 1; `7b94eb0a`, committed while this review ran, adds only `proof/fix-1.txt`), with `origin/main` `0390a133` (local ref, not fetched; an ancestor of HEAD). Run here: `openspec validate suite-lock-in-runner --type change --strict` (valid), `python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0), and the count checks of tasks 1.1, 1.4, 2.2, 2.5 and G-1 to G-3 and G-6 (all as named). No test file and no `scripts/test-suite.mjs` was run, as the caller required, so no gate was run at the base. That is why confidence is medium.

One blocker: a `SHALL` of the spec delta is absolute where the revised ADR and design state an exception.

## 2. Scope validation
Classification: correct. The revision adds no behaviour beyond what `d2c327f5` holds. Each open finding of `review.md` has an answer:
- "A third direct gate" unproved (spec, code-quality, test-coverage): S-13, `test-suite.test.mjs:3703`.
- `--own-files` slot kind unobserved (test-coverage): S-12, `test-suite.test.mjs:3685`.
- Rule scope (spec F2): the three requirements now say "among the test runs that take a slot", and a new requirement names those runs.
- Two callers composing the protocol (architecture F1): `test-slots.mjs#slotHold` (`:193-209`), used at `scripts/test-suite.mjs#machineSlot` and `roadmap-loop.mjs#testRunCmd`.
- Holder name `head` (architecture F2): accepted and stated in proposal.md, design.md D-6 and the ADR.

AC-1 to AC-8 keep their tasks and ways to be verified.

## 3. Proposal review
No blocking finding. Claims checked at HEAD:
- `slotted` is `typed || conducted.length > 0` (`roadmap-loop.mjs#testRunCmd`), so no call is newly slotted.
- `train-head.mjs` runs the command through `sh -c` (`:212`) in `<scratch>/head` (`:323`) and keeps only `KEPT_LINE` lines (`:30`); `openspec/config.yaml:36` is `node scripts/test-suite.mjs --own-files`.
- Six added requirements in each delta: counted.
- The other open change, `load-and-machines-stale-texts`, modifies a different requirement of `roadmap-conductor`.

One Low wording item in section 10.

## 4. Design review
The claims the revision adds hold:
- D-1: a change's whole suite behind a running one returns before writing `suiteWaiting` (`test-slots.mjs:152-157`); the train reads no `suiteWaiting` (`:141-151`).
- D-3: `tryTakeSlot` removes the callers' gates (`:123-126`) and `releaseSlots` records none again (`:166-178`), so the window after the inner run is real.
- D-4: `ps` has `timeout: 2000` (`:94`); pid 1 is excluded (`:103`); `callerPlan` and `slotHold` are as described (`:109-115`, `:193-209`).
- D-6: `who` is read only when the run asks; `startedAt` is set after `take`; the ledger-error path calls `give`.
- The ADR scope sentence quoted in design.md matches the revised ADR. ADR 0047 does define `DEVKIT_TRAIN_REPORT_DIR` (`0047-train-failure-record.md:43,50`).

## 5. Specs review
One finding (section 9). The revision scoped "A whole suite and a gate never run together" to the runs that take a slot (`specs/roadmap-conductor/spec.md:129-132`) and kept it absolute inside that scope. The same revision states in design.md D-3 and in the ADR's Consequences (`docs/adr/suite-lock-in-runner.md:146-151`) that, after a whole run under its callers' gates ends, the remainder of the caller's run holds no entry and another whole suite may start beside it. That remainder belongs to a run that took a slot: a `test-run` gate, or a selective run of the runner whose test file started the whole run. "Decision 2 binds the inner whole run, not that remainder" appears in the ADR and nowhere in the delta, which is what becomes the canonical spec.

The other requirements and scenarios have testable WHEN/THEN. "Another test command outside a run" is held by `suite-slot-outside-a-run AC-4 T-4` (`test-slots.test.mjs:423`), "The runner started directly" by S-1.

## 6. Tasks review
No findings. Every task is ticked and no task line is added. The recounted numbers are right: 17, 1 and 13 change tests; 53, 145 and 168 tests per file; `rootOf(ctx.cwd)` 38. Round 9's optional item on the count of 177 is closed.

## 7. Omission detection
- Ordering rules, each with a real run that holds both outcomes: the train before a waiting whole suite (R-8); the earlier cause gives the wait line (R-9 a and b); no file over the wait (R-10); an ancestor's suite over an ancestor's gate (R-11). The revision adds no ordering rule.
- Errors, signals, rollback, older packs: no findings.
- `release.md` reads; no task bumps a version or numbers an ADR.

## 8. Execution risks (top 5 failures)
1. Cause: a `test-run --kind gate` command that runs a whole run and then goes on. Impact: another whole suite starts beside the rest of that command. Prevention: accepted in the ADR; say it in the spec (section 9).
2. Cause: a gate asks first when a whole suite ends with another whole suite queued behind it. Impact: the queued suite then waits for that gate too. Stated in design.md D-1.
3. Cause: the train head check waits under the holder name `head`. Impact: another session cannot tell which change holds the slot. Accepted in the ADR.
4. Cause: an installed pack older than this change writes the ledger. Impact: a waiting whole suite's entry is erased until its next round. Accepted; stated in `release.md`.
5. Cause: a test starts a runner with no state folder of its own. Impact: it takes or waits on the user's real ledger. Prevention: D-9 and G-5.

## 9. Mandatory fixes before implementation
- [ ] Medium, Mandatory before implementation - `specs/roadmap-conductor/spec.md:129-132` ("A whole suite and a gate never run together") contradicts design.md D-3 ("The window after the inner run") and ADR Consequences - the canonical spec would forbid what the code does on purpose, and review round 2 is the last round. Smallest correction: add the exception to that requirement, for example "Save for the rest of a caller's run after a whole run under its gates ended, which holds no slot (test-suite, "A whole run under its callers' gates takes the whole-suite slot")". No code, test or task changes.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have. `proposal.md`, What Changes: "a gate waits while a change's whole suite runs or waits" reads as true for any waiting whole suite; one queued behind another whole suite records no `suiteWaiting` (design.md D-1). "runs or waits for the gates to end", as the spec says, is exact.
- [ ] Low, nice to have. The order "waiting train's line over a running change suite's line" for a gate has a test (S-10) but no real run of its own; R-9 covers the order of causes with two other pairs, and earlier rounds took it as the run of that one rule.
- [ ] Note for delivery, not a plan finding. `d2c327f5` changed `test-slots.mjs`, `roadmap-loop.mjs` and `test-suite.mjs` after real runs R-1 to R-11 and after gate 2.12 were ticked. The gates have to be recorded again, and the real runs rerun or the PR body says they were not.

## 11. Explicitly out of scope
- [ ] A lock across machines, the hand-kept `whole-suite.lock`, the CompozyOS loops.
- [ ] Recording the dropped gates again after the inner run (rejected in design.md D-3).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes, save that the spec delta omits one the design states.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Only on the requirement of section 9: one reading asks the code to record the gates again.
8. Are any decisions implicit instead of written? None found; the exception is written in the ADR and design, not in the spec.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? A reviewer of round 2 reading the absolute `SHALL` against `test-slots.mjs:123-126`.

## 13. Final conclusion
- Can we start? Not yet.
- What must be fixed? The one sentence of section 9. Then readiness again and the owner's approval: `approval.md` records the plan digest from before this revision, so the approval has to be renewed in any case.
- Main risk if ignored? The canonical spec states a guarantee the runner does not keep, and the last review round is spent on it.
