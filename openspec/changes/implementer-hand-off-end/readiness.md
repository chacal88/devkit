<!-- devkit-stage readiness result=passed attempt=3 commit=dcb5d9d57f797911056c0fe4aa3b76c6d471fd7c -->
# Readiness review: implementer-hand-off-end

Paths below are relative to the repository root. `<change>` is `openspec/changes/implementer-hand-off-end`.
Round 3. The plan was read as it stands in the worktree: `dcb5d9d5` plus uncommitted edits to `proposal.md`, `design.md`, `release.md`, `tasks.md` and the spec delta. The local `origin/main` is `4cdd24e1` and `HEAD..origin/main` is empty (nothing was fetched).
Stage reached: ready-for-implementation.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct

The scope matches `<change>/requirements.md`: two briefs, two rows, the agent and its copies, tests and a real run. The non-goals are explicit.

Round 2 findings:
- B3 (the prompt builder would reject or rewrite the new literals) is fixed. D-7 "The prompts" names the exact tokens filled, keeps `<why>`, `<one sentence>` and `<reason>` byte for byte, limits the exit-1 check accordingly and says how a missing, `null` or empty fact fills; task 1.6 says the same. A throwaway simulation of that rule on the D-1 sentence, `ROW_END` and the current rows, for the five facts, left only those three literals, each once in the brief and once in the row. The tokens of both current rows are all covered by the filling pattern.
- The three round 2 optional items are taken up (`resolve-base-conflict` listed as left out, the tests placed in task 1.1, a read of `core.hooksPath` not counted).

## 3. Proposal review
No findings.

## 4. Design review
No findings. Claims the plan depends on, checked against the code:
- `rejoinBrief`, `trainHeadBrief`, `BRIEFS` (`plugins/openspec/hooks/change-loop.mjs:1085-1108`) read as described; both steps and `resolve-release-conflict`, `renumber-adr` and `implement` are `tdd-implementer` rows of `ROWS` (`:1126-1137`); the fallback brief, the wrapper and `retried` are as described.
- `FAILURE_LINE`, `subagentRun` and `handOffsOf` are in `plugins/openspec/hooks/guard.mjs` as quoted.
- `nextStep` answers `commit` for dirty paths (`plugins/openspec/hooks/deliver-check.mjs:3224`); `gitFacts` is exported (`:326`).
- The `fix-resolution`, `resolve-support-conflict`, `rejoin-train` and `fix-train-head` rows are in `plugins/openspec/skills/ship-change/SKILL.md` (`:89`, `:91`, `:101`, `:102`).
- The `## Never` bullet D-3 item 4 edits is in `plugins/core/agents/tdd-implementer.md`.
- The D-1 arrow function evaluates to the text D-1 quotes for `main`.

## 5. Specs review
No findings. `openspec validate implementer-hand-off-end --type change --strict` passes.

## 6. Tasks review
No findings. Every AC has a task and a way to verify it. The held-form regex the plan says still matches is at `plugins/openspec/hooks/delivery-train-archives.test.mjs:454`, with the three `rejoin-train` rows T1 reuses at `:436`, `:442`, `:449`. Base gates on the worktree: `node scripts/test-suite.mjs --own-files` selects no test file (8 own files, none maps to a test); `python3 scripts/check.py` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0. `release.md` reads and no task bumps a version or numbers an ADR. `rules.readiness` of `openspec/config.yaml` is met: this file is written by the readiness reviewer.

## 7. Omission detection
No findings. Rollback is a revert, with no data, permission or migration change.

## 8. Execution risks (top 5 failures)
1. Cause: a merge that cannot be committed is left in progress and followed by `commit` (`deliver-check.mjs:3224`). Impact: a file with conflict markers may be committed. Prevention: stated in D-7 Risks, outside the requirements' scope, proposed to the owner as a roadmap line.
2. Cause: an agent resolving a `rejoin-train` conflict writes a test, as "test first" asks, and leaves it uncommitted. Impact: C9 or C10 is not `merged-clean`. Prevention: task 1.6 stops and goes to the coordinator.
3. Cause: the real agent ignores the new rule in one case. Impact: the texts need a plan revision. Prevention: task 1.6 runs before the gate and the review.
4. Cause: the `claude` CLI or `--plugin-dir` loads the installed agent. Impact: the proof tests old texts. Prevention: the probe of D-7.
5. Cause: a sibling change edits the same rows or briefs. Impact: pinned literals drift. Prevention: the "Workflow follow-up" of `tasks.md`.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- [ ] Changing what the loop does after a failed merge (retry order, aborting the merge).
- [ ] Rewording the agent's frontmatter `description` (D-4).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by pinned literals and the D-7 checks.
3. Are error behaviors defined? Yes, for a merge that cannot be committed.
4. Are edge cases covered? Yes, with the combinations left out named in D-7 for the owner to accept.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes, the shipped texts (D-1 to D-3) and the prompt filling rule (D-7).
7. Can two developers interpret this differently? No material point found.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified; the agent's behaviour is proven at task 1.6, before the gate.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval, which includes the cases D-7 leaves out.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable; the residual risk is the failed-merge path of section 8, item 1.
