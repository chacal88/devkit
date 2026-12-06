<!-- devkit-stage readiness result=passed attempt=2 commit=45e7d5b3d58b820e95886752cbac4e1b70333db5 -->
# Readiness review: panels-board-extras

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2. The two mandatory fixes and the unchanged-test item of round 1 are in the artifacts. No open blocker.

## 2. Scope validation
Classification: correct. Unchanged from round 1: one pack, one capability (`devkit-panel`), ADDED requirements only, tight non-goals.

## 3. Proposal review
- AC-4 (`proposal.md:47`) now reads "m the working count (the in-progress changes minus those owed to you), so with 4 in progress and 1 owed m is 3". It agrees with the design and with "Two boards" (working 3).
- AC-6 (`proposal.md:49`) now puts the flow's own `x-devkit-machine` claim in `.openspec.yaml` (ADR 0020) outside the rule. The "Reading of the criteria" block says the same.
- `requirements.md` was not touched. It still carries the owner's original wording, which is left to the coordinator, as round 1 said ("if the coordinator confirms the owner's wording").

## 4. Design review
No `design.md`; not required. The code claims verified in round 1 still hold, and the code is unchanged (HEAD is the same commit, `git status` shows only change-folder files). One more check this round: `space` in `roadmap-panel.ts:96` takes `rows = 1`, and `space('help', 2)` is at `:202`. "The help link's own two-row space" is therefore exact.

## 5. Specs review
`openspec validate panels-board-extras --type change --strict --no-interactive` passes. The scenario "The figures of the counts line" now reads: last board line, then the who-owes line, then the help link's space, then the help link. That is the same order task 1.3 pushes (`space('owes')`, the owes line, `space('help', 2)`, the help link).

## 6. Tasks review
- Task 1.3 (`tasks.md:88-97`) now states the order as who-owes line, the help link's own space, the help link, and adds "the who-owes line is not directly against the help link". The text-form and pane-form tests are written against that order.
- `AC-11 AC-14 read-only` is named in the "must pass unchanged" list (`tasks.md:45`), with the note that it presses the new `open:<id>` button.
- Tasks 2.7 and 3.4 use `grep -cwF` and `grep -lwF` (`tasks.md:178-179`).
- All else is as in round 1: dependency order, one test per guard, pinned-tests table, `release.md` readable, no version, CHANGELOG or ADR number in a task, paths real, gate commands present on the base.

## 7. Omission detection
No findings. Validation, error paths, idempotency, privacy, observability and test evidence are covered. Rollout and rollback are n/a (a pack release at merge).

## 8. Execution risks (top 5 failures)
1. Cause: the "line 9" figure for the counts line on the fixture (`tasks.md:89`) would break if the head changes. Impact: a test that fails for an unrelated reason. Prevention: the same task also pins the line "right after the Now box's foot", so the risk is low.
2. Cause: the pane-only name travels through a module variable and a flag on `drawnNow`. Impact: a new caller could pass the name to the text form. Prevention: the tests in 2.5 cover status, `status roadmap` and the tool.
3. Cause: two siblings touch the same panel files. Impact: a merge conflict. Prevention: the order is the coordinator's, in the Workflow follow-up.
4. Cause: `hostname` returns a long name or one with a domain. Impact: a wrong label. Prevention: task 2.1 has one test per form and the 64-character cut.
5. Cause: a short machine name matches inside other words in the 2.7 check. Impact: a false positive. Prevention: `-w` is now used.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Task 1.3 says "line 9" for the counts line on the fixture. Drop the number and keep "right after the Now box's foot".

## 11. Explicitly out of scope
- [ ] Order against `change-state-other-machine`, `change-state-stage-results` and `panels-owner-look` (the coordinator's).
- [ ] The look of the machine name on the desktop pane (`panels-owner-look`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes; AC-4 and AC-6 now match the design.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No; the who-owes order is now stated once and the same way in tasks and spec.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable.
