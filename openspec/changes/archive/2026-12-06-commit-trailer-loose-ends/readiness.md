<!-- devkit-stage readiness result=passed attempt=1 commit=70ca89f38f958a9404824f4e5b74676f1a2761c2 -->
# Readiness review: commit-trailer-loose-ends

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The change fixes three nits of `commit-trailer-block`, and its roadmap line (`openspec/roadmaps/train.md:52`) names the same three: the footer placement, the missing PR value for a refused call, and the three unpinned clauses. The proposal's non-goals (loop, `docs/openspec-flow.md`, the `Commit:` line, two-PR reply, new ADR, full `devkit` script) keep it inside that line. Script is `devkit-lite` (`.openspec.yaml`: `schema: devkit-lite`) and the how lives in `tasks.md` H-1 to H-7, with no `design.md`. No ADR is added or edited (no `docs/adr` diff against `origin/main`; the proposal states "No new ADR"). No screen is involved.

## 3. Proposal review
Problem, goal, impact per pack, non-goals and exit criteria are explicit. Five ACs (AC-1 to AC-5) map to tasks in the `tasks.md` table. The proposal records that T12 of `refused-commit.test.mjs` already covers the Escalate bullet and that L5 still lands as the requirements ask.

## 4. Design review
`devkit-lite`: no `design.md`; the tasks give the exact edits, so none is needed. Claims checked against live code:
- `plugins/core/agents/commit-and-pr.md:93` holds the `**The shape.**` paragraph with the `BREAKING CHANGE:` sentence; `:100` is the example line the plan adds `Refs: #<n>` after; `:121` is `PR: <url> | none (commit only)`; `:45` has `whatever its result`; `:38` has `use the path it prints`; `:113` has `show the sha and each missing line`. All as the plan says.
- `change-loop-remote-state-locate.test.mjs`: T7 at `:569-573` pins the `BREAKING CHANGE` sentence and the example (the plan keeps that sentence unchanged); T14 at `:633` ends the commit-trailer-block section, where L1 to L5 go.
- The template `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` and `.compozy/agents/commit-and-pr/AGENT.md` exist and carry the `PR:` line (`:141` of the template); they are generated, and the plan edits them only through the generators.
- `scripts/test-map.json`: keys exist for `plugins/core/agents/commit-and-pr.md` (13 tests, includes the locate test), `plugins/core/skills/commit-message-guidelines/SKILL.md`, and `.compozy/kit-manifest.json`. The template and the installed copy are covered by the folder key and rule S6, as H-5 states. No file is added or moved, so the map needs no edit, and the plan edits none. I did not re-run the simulation that gives 37 files (my import of `sharedUses` failed); the claim rests on the keys above.
- No parser of the `PR:` line exists outside the agent copies (a grep of `none (commit only)` finds only the three agent files).

## 5. Specs review
`specs/commit-attribution/spec.md`: one MODIFIED requirement (with the new scenario "A body footer of trailer form") and one ADDED requirement. Each has WHEN/THEN scenarios: ordinary refusal, archive refusal, commit-only, and the text of Returns. `openspec validate commit-trailer-loose-ends --type change --strict --no-interactive` reports the change valid. The delta covers each outcome value of the PR line.

## 6. Tasks review
Tasks are ordered, in `- [ ]` form, name their files and carry check lists. Phase 1 holds text edits, generated copies, five tests with a red run and mutation proofs; phase 2 holds the real run and the evidence gate. Every AC has a task and a way to be verified before the pull request merges: tests for AC-3 to AC-5, tests plus a real run (r1 to r3) for AC-1 and AC-2. The real run covers the call kinds (commit-only, ordinary, archive), as the project rules ask. One test per guard condition, each with a negative (the clause removed or moved). The gate commands exist on the base. `release.md` exists (`packs:` devkit-core patch and devkit-compozy patch, a `##` title and a body, no open code fence), and no task bumps a version, edits a CHANGELOG or numbers an ADR. The test file is edited and not added, so the test-map rule does not apply.

## 7. Omission detection
No findings. Validation, error behavior (refused values), idempotency of the generators, rollout (patch release) and test strategy are stated. No migration or flag applies.

## 8. Execution risks (top 5 failures)
1. Cause: the real run (H-6) depends on `claude -p` and a scratch remote. Impact: cost or delay at phase 2. Prevention: the plan probes first and states the pass checks.
2. Cause: the new example line `Refs: #<n>` is adjacent to `BREAKING CHANGE:` and could break the T7 example checks. Impact: a red existing test. Prevention: the plan lists T7 and the other pinned tests and keeps the `BREAKING CHANGE:` sentence.
3. Cause: a base merge changes the generated copies. Impact: a manifest digest mismatch. Prevention: `gen-agents.mjs --check` is in both gates.
4. Cause: L5 overlaps T12 of `refused-commit.test.mjs`. Impact: two tests red on one mutation. Prevention: stated in the proposal.
5. Cause: a gate is run beside another suite on the machine. Impact: a slower or false-red run. Prevention: the working rules require a gate to run alone.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] The plan files are untracked in the worktree (`proposal.md`, `tasks.md`, `release.md`, `specs/`); the loop commits them with the stage files. No change needed.

## 11. Explicitly out of scope
- [ ] The `Commit:` line of a call refused before its commit; the reply of a two-PR or test-branch archive call (proposal non-goals; `tasks.md` retro line).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: three named nits.
2. Is the result measurable? Yes: AC-1 to AC-5 with tests and a real run.
3. Are error behaviors defined? Yes: `none (refused)`, `Outcome: refused — <reason>`.
4. Are edge cases covered? Yes: commit-only, ordinary, archive and a no-footer case (r3).
5. Are dependencies clear? Yes: none open; both predecessors are archived.
6. Are contracts defined? Yes: the `PR:` values and the footer shape are in the spec delta.
7. Can two developers interpret this differently? No: the edits are given verbatim.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Only a model's behavior in the real run, which phase 2 proves before review.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? Not applicable; the main residual risk is the real run's variance (risk 1).
