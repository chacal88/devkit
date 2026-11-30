<!-- devkit-stage readiness result=passed attempt=33 commit=83b5b196735f0649cfea41645bf51c3f2f590cda -->
# Readiness review: coordination-panels

Round 33, on HEAD `83b5b196`. My last review was round 32 on `25e58267`, which approved. Since then the evidence
gate ran, `evidence.md` was written, review round 1 failed with four important findings (`review.md:15-19`),
origin/main `2e8d2639` was merged, and plan revision 27 answers the round. I read the plan edits with
`git diff 94654db9 HEAD -- openspec/changes/coordination-panels docs/adr` (with proof, reviews, `review.md` and
`evidence.md` left out), and judged the whole plan against the code at HEAD.

The caller's message gave facts only and suggested no verdict.

What I read:
- The diff above, `review.md`, and `tasks.md:588-616`.
- `plugins/panel/hooks/text.ts:291-319` and `:456-484` (the help panel's commands and Jira line, in both languages).
- `plugins/panel/hooks/help-panel.ts:70`.
- `plugins/panel/hooks/screens.test.tsx:1108-1200` (the D-10 tests, the Jira line pinned at `:1193-1199`).
- `plugins/openspec/hooks/roadmap-board.test.mjs:500-570` (the T-20 pattern that 7.1 copies).
- `plugins/panel/hooks/fixtures/flow.ts` and `fixtures/state.ts` (exports `FLOW_STDOUT`, `FLOW_NOT_APPLICABLE_STDOUT`, their `_EN` forms, and `STATE_STDOUT`).
- `scripts/test-map.json:1484-1490`, `scripts/test-suite.mjs:450` and `:617-618`, and `plugins/openspec/hooks/deliver-check.mjs:2338-2346`.
- `openspec/roadmaps/train.md:13`, `docs/adr/0041-git-seam-tests.md:1-12`, and `docs/adr/0034-release-at-merge.md:151`.
- `openspec/config.yaml`, including `rules.readiness`, which I applied (this file is written by this agent only).

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `git merge-base --is-ancestor origin/main HEAD`: origin/main `2e8d2639` is merged.
- `git ls-tree origin/main docs/adr/`: the base's last record is `0041-git-seam-tests.md`, so `0042` is still free.
- `python3 scripts/check.py`, before finishing.
- No test, as the caller asked: an implementer is writing task 7.1's tests.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (phase 7)

## 2. Scope validation
Classification: correct.

Phase 7 answers each finding of round 1 and adds nothing else:
- spec-reviewer F1 and F2 are answered by the spec wording only (7.2).
- test-coverage-reviewer F1 is answered by producer-side tests and two map entries (7.1).
- adr-reviewer F1 is answered by a written decision to keep the hand number (`requirements.md:106`).

No product code changes in this phase.

## 3. Proposal review
`proposal.md:167` now gives a different reason for the hand number. The old reason was that test files sit
outside the citation rewrite. The new reason is that the train's own pull request fails `devkit-reviews` on the
join's citation rewrite inside a change folder. That reason is grounded in two places:
- `openspec/roadmaps/train.md:13` describes the same refusal (train 32) and names `train-ci-citation-allowlist` as the line that ends it.
- `docs/adr/0041-git-seam-tests.md:7-9` states the same exception on main, with the coordinator's assignment of 0042 to this change.

The old reason (`deliver-check.mjs:30-45`, test files outside the rewrite) is gone from every plan file
(searched). No findings.

## 4. Design review
- `design.md:1083-1091` (7.1) is executable as written:
  - The fixtures are `String.raw` literals, so T-20's extraction (`roadmap-board.test.mjs:531`) applies to them.
  - Both target test files exist.
  - `plugins/panel/` is at `scripts/test-map.json:1484`, and today it lists neither `flow-check.test.mjs` nor `change-state-stages.test.mjs`, so the map edit is real.
  - `DEVKIT_SUITE_GIT=real` is the suite's switch (`test-suite.mjs:450`, `:617-618`).
- D-16's claim that `changeAdrs` drops a `NNNN-` path still holds (`deliver-check.mjs:2338-2346`).
- ADR 0042's decision 4 now says what the pane keeps between reads: each read's last good answer, in session memory only. That is consistent with decision 1, which stores nothing outside the session.

No failed re-derivation.

## 5. Specs review
The `devkit-panel` delta (`spec.md:210-231`) now matches the code:
- The eight command lines in the requirement and in Scenario "The commands" are exactly `text.ts:291-305` (pt-BR) and `:456-470` (en).
- The fixed Jira line is `text.ts:319` and `:484`, drawn at `help-panel.ts:70` and pinned by `screens.test.tsx:1197`.
- The new Scenario "The Jira line is fixed" is testable, and the existing D-10 test covers it.

No findings.

## 6. Tasks review
- 7.1, 7.2, 7.3 and 7.9 are ordered (7.3 waits for 7.9). Each has a concrete done condition.
- The AC table adds 7.1 and 7.9 to AC-4, and 7.2 and 7.9 to AC-7.
- 7.9 is the last phase's gate: it runs `--own-files`, as CLAUDE.md asks. It has no `--direct` run, which is right for a last phase.
- 7.1 edits `scripts/test-map.json` in the same commit as the tests.
- No task bumps a version or a CI pin.
- Low: `tasks.md:616` ends with a double period (`coordinator..`). Fix class: Nice to have.

## 7. Omission detection
- Low: `requirements.md:33` still says "This project" reads "the Jira setting" from `openspec/config.yaml`. The spec delta (`spec.md:213-214`, `:228-230`) says the line is fixed because the project keeps no Jira setting. The spec is normative and the code follows it, so an implementer is not misled. Fix class: Nice to have. Correction: drop "the Jira setting" from that list, or call it the fixed Jira line.
- Low: the ADR number is an escalated exception. ADR 0042 is numbered by hand against `openspec/config.yaml:60` and ADR 0034 decisions 1 and 3, and it fires ADR 0034's review trigger (`0034-release-at-merge.md:151`). The plan states this as a written exception in all of these places:
  - `docs/adr/0042-coordination-panels.md:4` and `:7`
  - `decisions.md:6`
  - `requirements.md:106`
  - `proposal.md:167`

  The exception was taken under the owner's delegation, follows the precedent of ADR 0041 on main, and ends with `train-ci-citation-allowlist`. It is not silent, so I record it and do not block on it. Round 2's adr-reviewer judges it again. Fix class: Out of scope for readiness.

## 8. Execution risks (top 5 failures)
1. **The reverse key-path check meets optional keys.**
   - Cause: in 7.1, `flow-check --json` or `state` prints keys that depend on the change's state, which the scratch change does not reproduce.
   - Impact: the reverse comparison fails, or someone weakens it.
   - Prevention: build the scratch change to the state each capture records, as T-20 does with `withStateFacts`.
2. **The map entry is missed.**
   - Cause: 7.1's tests land without the `files["plugins/panel/"]` entries.
   - Impact: a fixture edit runs neither test.
   - Prevention: the done condition plus 7.9's `--own-files` run.
3. **0042 is taken on main.**
   - Cause: a sibling change takes 0042 on main before this branch merges.
   - Prevention: the Workflow follow-up (`tasks.md:612-616`) names the rename, including T-21's pins.
4. **The evidence goes stale.**
   - Cause: a merge of main after 7.9.
   - Prevention: 7.3 runs after 7.9 on the fixed head, and the base merges before the last verify.
5. **Real-git flakes.**
   - Cause: the real-git run of 7.1 fails under load.
   - Prevention: run the two files alone, as the done condition says.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low — `requirements.md:33` — fix the wording on the Jira setting, as in section 7.
- [ ] Low — `tasks.md:616` — drop the double period.

## 11. Explicitly out of scope
- [ ] The train CI's allowlist for citation rewrites (`openspec/roadmaps/train.md:13`).
- [ ] Amending ADR 0034 for hand-numbered exceptions (escalated, as in section 7).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: four named findings of round 1, each with an answer.
2. Is the result measurable? Yes: 7.1's tests, `openspec validate` for 7.2, the 7.9 gate, and round 2's verdicts.
3. Are error behaviors defined? Yes, for this phase: a key-path mismatch fails the test.
4. Are edge cases covered? The not-applicable and English flow captures are named, and so are both state captures (`fixtures/flow.ts`, `fixtures/state.ts`).
5. Are dependencies clear? Yes: 7.3 after 7.9, and 7.9 after 7.1 and 7.2.
6. Are contracts defined? Yes: the CLIs' JSON outputs against the fixtures, and the help panel's lines.
7. Can two developers interpret this differently? Only in how the scratch change for 7.1 is built, and that does not change the behaviour.
8. Are any decisions implicit instead of written? No. The hand number is written, with who accepted it.
9. Do the tasks fully deliver the intended outcome? Yes, for round 1's findings.
10. What will be discovered too late if implementation starts now? Possibly an optional key in the reverse check (risk 1). 7.1's own run finds it.

## 13. Final conclusion
- Can we start? Yes. Phase 7 is implementable as written.
- What must be fixed? Nothing mandatory. Two Low wording items.
- Main risk if ignored? The hand number's exception is judged again in round 2. It is the owner's or coordinator's call, not readiness's.
