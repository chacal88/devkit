<!-- devkit-stage readiness result=passed attempt=4 commit=9221d3d00e3a73efbd13ff1a2912735d83007e15 -->
# Readiness review: implementer-hand-off-end

Paths are relative to the repository root. `<change>` is `openspec/changes/implementer-hand-off-end`.
Round 4, a re-review after a plan revision. HEAD is `9221d3d0`. Commit `9221d3d0` added one requirement and one scenario to the end of `<change>/specs/delivery-train/spec.md` and moved its stage header to attempt 2. No other plan file changed. Nothing was fetched.
Stage reached: ready-for-implementation (the code is already built). Only the new requirement is re-reviewed. Rounds 1 to 3 stand for the rest of the plan.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes
- Plan: sha256:ffd47758a4ff
- Release note: sha256:28ad25cae51c

The plan hash is not the one in `<change>/approval.md` (`sha256:2489ce4d9dcf`), because the spec delta changed. The release note hash is unchanged. The owner's approval therefore has to be renewed on the revised plan. That is the delivery's own check, not a readiness finding.

## 2. Scope validation
Classification: correct

The new requirement adds no behaviour that was not already in the plan. It states in the spec what `proposal.md:30-36` and `design.md` D-3 already commit the agent text to: the base merge is committed in `resolve-base-conflict` with no other commit, and the commits that other hand-offs ask for stay as their own text says and are never pushed. The proposal says "No sentence claims the base merge is the agent's only commit", and the requirement is the spec form of that sentence. This closes the review round 1 spec finding.

## 3. Proposal review
No findings. `proposal.md:34-36` matches the requirement in every term: the hand-offs named, "never pushed", and the first `## Never` bullet naming the exception.

## 4. Design review
No findings. D-3 items 1 to 4 and the intro paragraph of D-3 (which names `resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` as commits that must stay allowed) are what the new requirement says.

Claims checked against the code:
- `plugins/core/agents/tdd-implementer.md:13` is the opening paragraph with the exception.
- `:103` is the `## Returns` bullet. It names `resolve-base-conflict`, `rejoin-train` and `fix-train-head`, says "in that hand-off make no other commit, never push", and then says the commits of `resolve-support-conflict` and `fix-resolution` on the support branch and the merge commit of the `resolve-release-conflict` command "stay as that text says, never pushed".
- `:116` is the first `## Never` bullet. It names a commit a hand-off's own text asks for as the exception, "no other, and never push it".
- The kit copy `plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md` and `.compozy/agents/tdd-implementer/AGENT.md` each hold all three of these sentences (counted by grep). The two files differ from the core one only in the front matter, which is the generated form.
- The rows the agent text refers to exist in `plugins/openspec/skills/ship-change/SKILL.md`: `resolve-support-conflict` at `:89` (`git commit --no-edit`), `fix-resolution` at `:91` ("Commit each fix there, on the support branch"), `resolve-base-conflict` at `:103` ("commit the merge; never push").

## 5. Specs review
No findings. `openspec validate implementer-hand-off-end --type change --strict --no-interactive` passes.

The new requirement uses `SHALL`. Its scenario has one WHEN and one THEN, and the THEN is a check on text: `## Returns` and the first `## Never` bullet. Each clause of the THEN has a line of the agent to compare with:
- `resolve-base-conflict` is among the hand-offs that commit the base merge and make no other commit: the `:103` bullet.
- The `resolve-support-conflict` and `fix-resolution` commits on the support branch, and the `resolve-release-conflict` command's merge commit, are kept as their text says and never pushed: the last sentence of `:103`.
- The first `## Never` bullet names the exception, never pushed: `:116`.

The scenario is consistent with the three earlier requirements of the delta (they cover the two train steps) and does not repeat them. No outcome row of a decision table in `design.md` lacks a scenario.

## 6. Tasks review
No findings, and no task line is needed.

Coverage: the test `implementer-hand-off-end AC-1 AC-2 AC-3 T4 ...` at `plugins/openspec/hooks/release-note.test.mjs:1073` (design test table, `design.md:160`) pins each clause of the scenario, in the core agent and in its kit copy. Its `merge` constant is the whole `:103` bullet, including the sentence that names the `resolve-support-conflict`, `fix-resolution` and `resolve-release-conflict` commits. Its `never` constant is the `:116` bullet, and `opening` is the `:13` sentence. The test uses `returns.includes(line)` and `sectionOf(text, '## Never').split('\n').includes(never)`, so the lines are checked as whole lines. A change to the other-hand-off sentence or to the `Never` exception makes it fail. Tasks 1.1 (tests) and 1.4 (regeneration, which `gen-agents.mjs --check` and `gen-agents.test.mjs` hold) already carry the work. The new requirement has no AC label of its own. It falls under the ACs T4 is named for (AC-1 to AC-3), and no criterion is left without a way to be verified.

A new `tasks.md` line would be wrong here: it would stale readiness and the plan approval for no change in work. The release note reads (`packs:` with three packs, a `## ` title and a body). No task bumps a version or numbers an ADR.

## 7. Omissions
No findings. The new requirement adds no validation, error, permission or rollback behaviour. The refusal and failure paths are in the earlier requirements.

## 8. Execution-readiness test
Missing decisions: none. Vague terms: none. Two developers cannot read the scenario differently, because each of its clauses is a line of a file with a fixed text. Major doubts: 0.

## 9. Top production failures
1. The agent text is edited and the kit copy is left behind. Prevention: T4 reads both files, and `gen-agents.mjs --check` holds the copy.
2. A later edit drops the sentence that keeps the other hand-offs' commits. The implementer then refuses the `resolve-support-conflict` or `fix-resolution` commit its row asks for. Prevention: T4 pins the sentence and the requirement now states it.
3. The plan hash in `approval.md` is stale after this revision. The delivery's stale-approval check will say so. Prevention: renew the owner's approval before the next review round.
4. A Returns line that says "no other commit" is read without its hand-off scope. Prevention: the `:103` bullet says "in that hand-off", and the requirement scopes the rule to `resolve-base-conflict`.
5. The scenario is tested only as prose, with no real run of the other hand-offs. This is accepted: the requirement is about the agent definition's text, which T4 proves, and no behaviour of the loop changes.

## 10. False-completeness check
No findings. The scenario is not a placeholder: its THEN names the section and the hand-offs, and a test pins each of them.

## 11. Mandatory questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by T4.
3. Are error behaviors defined? Yes, in the earlier requirements; this one has none.
4. Are edge cases covered? Yes. The other hand-offs' commits are named one by one.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes, the text of three lines of the agent.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit? No.
9. Do the tasks fully deliver the intended outcome? Yes, with 1.1 and 1.4 as they are.
10. What will be discovered too late? Nothing found; the plan approval hash has to be renewed (section 1).

## 12. Findings
No open findings. Blockers: 0.

## 13. Final conclusion
- Can we start? Yes. The code is built; the revised plan can go back to the owner and then to review round 2.
- What must be fixed? Nothing in the plan. The owner's approval must be renewed on `sha256:ffd47758a4ff`.
- Main risk if ignored? A stale approval hash stops the delivery check at the plan-approval step.
