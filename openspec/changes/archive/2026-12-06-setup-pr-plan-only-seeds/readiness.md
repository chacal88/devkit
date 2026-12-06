<!-- devkit-stage readiness result=passed attempt=2 commit=0a85effd4f35dc29538129d5e74cbde8239de007 -->
# Readiness review: setup-pr-plan-only-seeds

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2. Both mandatory fixes of round 1 are in `0a85effd`. `openspec validate setup-pr-plan-only-seeds --type change --strict` prints `Change 'setup-pr-plan-only-seeds' is valid`. No suite file was run.

## 2. Scope validation
Classification: correct. One sentence appended to one failure message, a doc passage, eight tests and a spec delta. The non-goals are tight.

## 3. Proposal review
`proposal.md` now says "eight new tests ... (tasks.md H-2)", matching H-2 (T1 to T8) and task 1.1. The merge of `origin/main` (`a2dc26d0`) is stated as done, and it is an ancestor of HEAD. No finding.

## 4. Design review
Round 1 re-derived every claim against live code; the only commit since touches `proposal.md` and `tasks.md`, so none moved.
- `runSeveral` at `plugins/openspec/hooks/deliver-check.mjs:4279`, the message at `:4293`, `roadmapFacts` at `:2025`, `listRoadmaps` already imported at `:18`.
- `docs/openspec-flow.md:777` and `:815`.
- `severalRepo` at `deliver-check-cli.test.mjs:1123`, `gitRepo` takes `files`, and the four pinned tests are at 1181-1231.
- `deliver-check-cli.test.mjs` is already in `scripts/test-map.json`.

No ADR conflict: ADR 0012 decision 2 stays true.

## 5. Specs review
The MODIFIED requirement carries the full text and one new scenario, "Several plan-only seeds". The AC-2 negatives have no scenario of their own; tests T3 to T5 carry them (Low, optional).

## 6. Tasks review
Task 1.6 now runs `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && openspec validate ...`. It requires the `selected` and `suite:` lines as their own `pass` row, and keeps the one-file run as a second row. This meets the Gates rule of `openspec/config.yaml`. Task 2.2 is the evidence gate with `--own-files`. The ACs are all mapped to tasks. `release.md` is valid and no task bumps a version or numbers an ADR.

## 7. Omission detection
No findings. The exit code and the message shape are unchanged, and the release is a patch.

## 8. Execution risks (top 5 failures)
1. Cause: the `--own-files` gate flakes under load. Impact: a false red. Prevention: the plan's load and lock rules (R-2); re-run the file alone.
2. Cause: the new-project doc sentence is read as leave to push past a ruleset. Impact: misleading doc. Prevention: wording fixed in H-3 and R-3.
3. Cause: a later base merge moves line numbers. Impact: low; every place is also named by function, heading or test name.
4. Cause: the fixture roadmap text is not literal. Impact: low; `parseRoadmap` accepts any text and `- [ ] <id>` lines suffice.
5. Cause: the real-run proof is made on the wrong checkout. Impact: a stale proof. Prevention: task 1.5 names the scratch repository and the environment variables.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Spec scenarios for the AC-2 negatives, or a note that T3 to T5 carry them.

## 11. Explicitly out of scope
- [ ] A pass for a pull request of seeds alone, and any diff-path check.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by byte-for-byte literals.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes, none beyond the base.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? No.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Nothing material.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? Gate flakes under load, handled by the plan's rules.
