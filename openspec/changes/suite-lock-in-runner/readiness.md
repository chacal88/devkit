<!-- devkit-stage readiness result=passed attempt=11 commit=62a8835afb73819118b99892eef5a492df27cf51 -->
# Readiness review: suite-lock-in-runner

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Round 11, checked at `62a8835a`, with `origin/main` `0390a133` (local ref, not fetched). Since round 10 the only plan edit is two lines of `specs/roadmap-conductor/spec.md` (the same commit holds round 10's report). Run here again: `openspec validate suite-lock-in-runner --type change --strict` (valid), `python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0). No code or test changed since round 10, so its code checks and counts are carried over. No test file and no `scripts/test-suite.mjs` was run, as the caller required, so no gate was run at the base. That is why confidence is medium.

Round 10's blocker is closed.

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
No blocking finding. "A whole suite and a gate never run together" (`specs/roadmap-conductor/spec.md:130-134`) now states the exception: the rest of a caller's run, after a whole run under its gates ended, holds no slot. It matches design.md D-3, the ADR's Consequences (`docs/adr/0060-suite-lock-in-runner.md:146-151`) and the code (`test-slots.mjs:123-126`, `:166-178`), and the requirement it names exists in the `test-suite` delta. It adds no behaviour and needs no new test.

One Low wording item in section 10. The other requirements and scenarios are unchanged since round 10.

## 6. Tasks review
No findings. Every task is ticked and no task line is added. The recounted numbers are right: 17, 1 and 13 change tests; 53, 145 and 168 tests per file; `rootOf(ctx.cwd)` 38. Round 9's optional item on the count of 177 is closed.

## 7. Omission detection
- Ordering rules, each with a real run that holds both outcomes: the train before a waiting whole suite (R-8); the earlier cause gives the wait line (R-9 a and b); no file over the wait (R-10); an ancestor's suite over an ancestor's gate (R-11). The revision adds no ordering rule.
- Errors, signals, rollback, older packs: no findings.
- `release.md` reads; no task bumps a version or numbers an ADR.

## 8. Execution risks (top 5 failures)
1. Cause: a `test-run --kind gate` command that runs a whole run and then goes on. Impact: another whole suite may start beside the rest of that command. Prevention: accepted, stated in the ADR, design.md D-3 and now the spec.
2. Cause: a gate asks first when a whole suite ends with another whole suite queued behind it. Impact: the queued suite then waits for that gate too. Stated in design.md D-1.
3. Cause: the train head check waits under the holder name `head`. Impact: another session cannot tell which change holds the slot. Accepted in the ADR.
4. Cause: an installed pack older than this change writes the ledger. Impact: a waiting whole suite's entry is erased until its next round. Accepted; stated in `release.md`.
5. Cause: a test starts a runner with no state folder of its own. Impact: it takes or waits on the user's real ledger. Prevention: D-9 and G-5.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have. `specs/roadmap-conductor/spec.md:133-134`: the exception starts when the inner whole run ended, but the caller's gates are removed before that run waits (`test-slots.mjs:123-126`). A caller that keeps running other work in parallel while the inner run waits also holds no slot then. This needs concurrency inside the caller, so it is narrow; "holds no slot once its gates are removed" would cover both. Not worth a round by itself.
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
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No difference in observable behaviour found.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found beyond the risks of section 8.

## 13. Final conclusion
- Can we start? Yes, once the owner renews the plan approval: `approval.md` records the plan digest from before the revision.
- What must be fixed? Nothing that blocks.
- Main risk if ignored? Work goes on under a plan the owner has not approved in its current text.
