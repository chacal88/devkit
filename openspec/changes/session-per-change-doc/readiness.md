<!-- devkit-stage readiness result=passed attempt=2 commit=10c9524d9d31879d5c7ae3db8320d73ad92dbb79 -->
# Readiness review: session-per-change-doc

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2, on `tasks.md` attempt 2. Both blockers of round 1 are closed. The caller gave no verdict to follow.

## 2. Scope validation
Classification: correct. The two stale statements of round 1 are now in H-1, and the exclusions are listed openly in `tasks.md` ("Left as they are").

## 3. Proposal review
No findings. AC-1 to AC-8 each have a task and a proof row.

## 4. Design review
No `design.md` (devkit-lite; the how is H-1 to H-9 in `tasks.md`).

Re-derived for this round:
- H-1 (d), (e) and (f) match the code: the claim's holder passes the train pull request hook, and a tick's or an item's session is refused with no claim (`plugins/openspec/hooks/guard.mjs:2024` and the `train/<n>` branch of the hook); the typed session reaches `trainStop` (`plugins/openspec/hooks/roadmap-loop.mjs:929-955`); `conductCmd` reads `trainClaimBusy`.
- Applying the H-1 and H-2 pairs to `docs/openspec-flow.md` in a scratch script changes 14 lines, and the phrases of task 1.7 go from present to absent (stale) and from absent to one line (new). The one pair written with double backticks was checked by hand.

## 5. Specs review
No findings. `openspec validate session-per-change-doc --type change --strict` exits 0.

## 6. Tasks review
- Task 1.3 is now the tdd-implementer's whole, with its runs, as a stated exception. The other `Conductor:` tasks write only under the change folder.
- `evidence.md` rows are assigned to the pr-verifier, and 1.11 is run again after a base merge that stales 1.12.
- No ordering rule is stated by the plan, so no combined real run is required.
- `python3 scripts/check.py` passes on the current plan. `gen-catalog.py --check` passed in round 1 on the same base commit. `node scripts/test-suite.mjs --own-files` was not run here.
- `release.md` is present and reads.

## 7. Omission detection
No findings: texts only, with no behaviour, key or exit code change.

## 8. Execution risks (top 5 failures)
1. Cause: a merge of the base touches a quoted paragraph / Impact: the `old` text no longer matches / Prevention: quote it again (Workflow follow-up).
2. Cause: a pinned phrase is edited in the flow page / Impact: a red gate / Prevention: the plan's pin table and gate 1.12.
3. Cause: a note in parentheses after a `new` quote of H-1 is pasted into the page / Impact: rationale in the docs / Prevention: first item of section 10.
4. Cause: a scratch edit of task 1.3 is not reversed / Impact: a changed agent or role text ships / Prevention: the diff checks of task 1.3.
5. Cause: the evidence gate waits for a suite slot / Impact: delay, and a rerun after a base merge / Prevention: take the slot right after the last merge.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
These do not need a plan edit; do not edit `tasks.md` for them after the approval.
- [ ] Low — H-1 (d), (e), (f): each `new` quote is followed by a note in parentheses. The note is rationale, not replacement text: the quote ends at the backtick before it.
- [ ] Low — H-1 (e) and "The locks" say a session holding the train's claim is refused once, the run's session included. After `/devkit roadmap stop` it releases the claim instead (`roadmap-loop.mjs:980-982`). "**Stopping.**" on the same page already states that exception.

## 11. Explicitly out of scope
- [ ] The "by the conductor's tick" boarded message and its copies, the devkit-core grill and pr-verifier sentences, and the other "tick's session" scenarios of `roadmap-conductor`, as `tasks.md` lists them.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: named passages still describe ADR 0044's model.
2. Is the result measurable? Yes: grep counts, numstat lines and tests.
3. Are error behaviors defined? Not applicable; no behaviour changes.
4. Are edge cases covered? Yes: runs that still record a scheduled task are named.
5. Are dependencies clear? Yes: ADR 0054 and 0059, and one base merge before the gate.
6. Are contracts defined? Yes: exact old and new texts.
7. Can two developers interpret this differently? Not materially.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found beyond the risks above.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval.
- What must be fixed? Nothing.
- Main risk if ignored? A base merge that changes a quoted paragraph.
