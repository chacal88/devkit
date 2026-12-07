<!-- devkit-stage readiness result=passed attempt=4 commit=d11b214ef06115ccca49b5f5f5e7203ae010ec47 -->
# Readiness review: lite-plan-approval

Round 4: re-review of the plan after the merge of `main` (trains 55-65), which removed `plugins/openspec/hooks/conduct-check.mjs`. The edits since the approval at `dfbccaf7` were read in full (`git diff dfbccaf7 HEAD -- openspec/changes/lite-plan-approval`) and every claim they make about the code was re-derived on this branch.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

`openspec validate lite-plan-approval --type change --strict --no-interactive`: valid.

## 2. Scope validation
Classification: correct. The merge only removed the conductor's part of the scope (task 1.8, D-6, one table row, T6, one spec scenario); no scope was added. Phases 1 and 2 are ticked; the 5 unticked boxes in `tasks.md` are the later phase(s) that this review does not change.

## 3. Proposal review
`proposal.md` lines 34-35 and 86 now say "the loop's `next` reads the delivery checker's answer" and drop `conduct-check.mjs` from the touched hooks. Both match the code: `conduct-check.mjs` is gone (`git log` shows `8496b39a refactor(openspec)!: remove conduct-check`; `ls plugins/openspec/hooks` has no such file). The one remaining `roadmap-conductor` capability (proposal line 80, spec `roadmap-conductor/spec.md:22`) is a different thing (`roadmap-loop-conductor.test.mjs` exists) and is untouched. No findings.

## 4. Design review
Claims re-derived on the branch:
- `deliver-check.mjs:3281-3283`: the short script's branch returns `step('stop-plan-approval', planApprovalReason(state.approval), { readiness: null, ... file: approval.md })`, with no started exemption. D-6 says this. True.
- `deliver-check.mjs:3087-3092`: `planApprovalReason` gives `no recorded owner approval` for a missing or non-APPROVED record. True (the reworded spec scenario quotes this text).
- `deliver-check.mjs:3637-3646`: `byPlan = !needsReadiness && asksLiteApproval(...)`; `approval` is `null` when neither readiness nor `byPlan`. D-6's "an unreadable pin reads no approval stage, `collectState` keeps `approval: null`" is true, and the import at line 18 carries `asksLiteApproval` as D-4/D-5 say.
- `delivery-row.mjs:38,50,60`: `stop-plan-approval` is in `ASKABLE` and has the label `plan approval`; D-6 and T6 say "passes it through unchanged". True.
- `change-loop.mjs:1557-1560`: `stop-plan-approval` ends `waiting-approval` / `waiting-approval-again`. True.
- `version-pin.test.mjs:322-327`: `version-pin AC-3 deliver: a version-2 change's state does not need readiness` asserts `approval` null on `flowV2()`. The reworded D-0 and the table row cite it by name (`AC-3 deliver`), and it exists. The old line cites (`:314-318`, `:345-352`, `:354-363`) are gone from the plan, so no stale anchor remains.
- `grep conduct` over proposal, design, tasks, requirements and specs: the only hits are the explanatory D-6 text, T6, task 1.8 and the `roadmap-conductor` capability. No other row, import line or file table still asks for a `conduct-check.mjs` edit.

No failed re-derivations.

## 5. Specs review
`specs/change-stages/spec.md:174-176`: the scenario "The delivery row of a plan written and not approved" (WHEN the loop reads a flow 3 lite change with tasks and no `approval.md`; THEN `stop-plan-approval`, reason `no recorded owner approval`, `readiness` null, not `implement`) is testable and matches `deliver-check.mjs:3282`. Line 260 drops "the conductor's planning row" from the list of readers; consistent with the code. Every outcome row of the design's decision tables still has a scenario; the removed `approve` planning row has no scenario to keep. No findings.

## 6. Tasks review
Task 1.8 now says no edit lands in the conductor, names the replacement (task 1.4's `stop-plan-approval`, task 1.9's `waiting-approval`), the pinning tests (T5, T8) and the check (`deliver-check-items.test.mjs`, `change-loop-declared-ends.test.mjs`, `version-pin.test.mjs`). All three files exist; all three are ticked tasks already implemented. Task 1.1 only lost the `conduct-check.mjs` entry. No line was added, so no new task goes stale against the approved plan structure. `release.md` exists and the plan numbers no version or ADR. No findings.

## 7. Omission detection
Validation, error handling, fail-open on an unreadable pin, idempotency (`waiting-approval-again`), rollback (flow versions 1 and 2 unchanged), compatibility and tests: covered as in the earlier rounds. The one gap the merge could open, a lite change with an unreadable pin owing `approval.md` as a plan file, has no code to reach it: the loop reads no plan-file list from `schema.yaml` (D-6 says so; `conduct-check.mjs` was the only reader). No findings.

## 8. Execution risks (top 5 failures)
1. Cause: the merged base changes a reader again before the delivery. Impact: D-6's claim about `delivery-row.mjs` stops being true. Prevention: `delivery-row.test.mjs` pins the `plan approval` label, T6 names it.
2. Cause: the flow 3 `devkit-lite` approval reaches only the readers D-5 and D-7 name. Impact: a reader left out lets code open early. Prevention: T5, T7 and T8 pin guard, checker and loop.
3. Cause: a project's renamed lite flow drops `script`. Impact: no approval asked. Prevention: D-0 and the flow-check test cover it.
4. Cause: a plan edit after approval. Impact: stale approval. Prevention: `waiting-approval-again` in T8.
5. Cause: a release note edit after approval. Impact: the merge ships an unapproved note. Prevention: the release-note reason in `planApprovalReason`, T8.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] none

## 11. Explicitly out of scope
- [ ] The roadmap conductor capability and its tests, unrelated to the removed `conduct-check.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by the acceptance criteria and tests T1-T11.
3. Are error behaviors defined? Yes (refusal reasons, fail-open).
4. Are edge cases covered? Yes (unreadable pin, other script, edits after approval).
5. Are dependencies clear? Yes; the base's removal of the conductor is now stated in D-6.
6. Are contracts defined? Yes (the `stop-plan-approval` step shape, `approval.md` lines).
7. Can two developers interpret this differently? No finding.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? None from this round; the reworded plan is true about the code on the branch.
