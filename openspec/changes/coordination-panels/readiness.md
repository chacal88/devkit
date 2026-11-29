<!-- devkit-stage readiness result=passed attempt=11 commit=a0431615ba539aa3f7499412ec1dfc4dda912b69 -->
# Readiness review: coordination-panels

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. Blocker D of attempt 10 is resolved by option (ii), narrowed. The coordinator decided it under the owner's delegation, and the decision is recorded (requirements.md:97, "AC-12 widened on 2026-11-29"). Besides the change shown, the pane reads only the state and `tasks.md` of the session's own change, on every refresh. The ADR's title and decision 3, decisions.md, AC-12 in requirements.md and proposal.md, the proposal's scope line, the spec requirement body, D-4, D-5, D-11, D-12, "Sources beyond the state and the board" and tasks 3.1, 4.1, 5.1 and 5.3 now say the same thing. The D-5 Medium is resolved by the `own` slot. Only Low items remain, each fixable during implementation.

This is the eleventh round. The caller suggested no verdict. I judged the whole plan at `a0431615` (plan attempt 8) and read `git diff 6285ecc3 HEAD`.

Checks run at `a0431615`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `python3 scripts/check.py`: `all checks passed`. I ran no suite file (readiness runs no long gate).
- `openspec/config.yaml` `rules.readiness`: only "written by this agent". Applied.

How attempt 10's items stand:
- Blocker D. Resolved. ADR decision 3 (`docs/adr/coordination-panels.md:56-67`) keeps "for no other" on `flow-check`, the stage header and the proposal summary. It names `tasks.md` and the state read of the session's own change as the only additions. AC-12 (requirements.md:54, proposal.md:69) and the spec body (devkit-panel spec.md:201-206) copy that. D-4's table (design.md:216-218) and step 3 (:232-246) build exactly that: `flow-check` and `proposal.md` only for the change the change panel shows, and `tasks.md` only for the session's change while it is not shown. The scenarios at spec.md:228-234 match. requirements.md:25 and questions 7 and 11 (:75, :79) still say "the one change the panel shows", but they are about `flow-check` and the stage detail, and those stay one-change. The widening is recorded as a coordinator decision beside them. No conflict.
- Medium (D-5 slot). Resolved. design.md:276-283 adds `own?: { id, state, phases }` and `errors.own`, says both slots are held at once when a pressed change is shown, and says the band reads `change` when `change.isSession`, else `own`. D-11 #1 (design.md:418) follows it.
- Low ("then" in "The commands run"). Resolved (spec.md:225-226: "together with", then the board's ids, then `flow-check` once `feat`'s state answered).
- Low (design.md:219-221 and :688). Resolved. Both now add "the session's change".
- Low (stage-header permission wider than used). Carried. design.md:698-700 states it openly.
- Omission from section 7 of attempt 10 (`status change` behind the roadmap panel). Resolved. D-12 (design.md:438-441) and the new scenario "No change panel shown" (spec.md:303-305) print `No change read.`, and task 5.1 pins it. The real run is not affected: D-17 Run A starts on the change panel (requirements.md:20), and Run B is on a detached head.

Claims checked against the code at `a0431615`:
- `locateChecker($, root)` is still at `plugins/panel/hooks/project.ts:84`.
- `readPhases` does not exist yet. design.md:173 declares it new in `phases.ts`, and it reuses `grammar.ts`'s expressions. `grammar.ts:5` says it mirrors `deliver-check.mjs#parseTasks` and `#readPhases`, as design.md:189 says.
- No file outside the change still carries the ADR's old title (`git grep` on both old phrasings: no hit outside readiness.md). Task 5.3's `ADRs:` entry uses the new title.
- The revision did not touch the anchors that attempts 8 to 10 confirmed (`change-loop.mjs:3499-3504`, `roadmap-loop.mjs:904`, `:983`, `:1778`, `:1795`, `:690`), so I did not re-check them.

## 2. Scope validation
Classification: correct. The scope line (proposal.md:29-33), AC-12, the ADR and D-4 name the same reads. The widening is the coordinator's recorded decision, not one the author made alone.

## 3. Proposal review
No findings. proposal.md:155-158 ("Open decisions inherited") lists the new read.

## 4. Design review
- Low, Fix during implementation. D-11 #1 (design.md:418) and D-4 step 3 (:246) say the band's line, for a failed or rootless read of the session's change not shown, draws "without the phase and task part". This leaves two things open:
  - Where `<stage>` and `<who>` come from then. D-4's general rule (:259-266) suggests the last good state answer.
  - What the line is when no earlier answer exists. The general rule suggests "only the line", that is `◐ <id>`.

  The general rule also keeps a failed read's last good answer drawn, while this row drops the bracket even when an earlier `tasks.md` read succeeded. Task 4.1 pins dropping the bracket, so the test settles that part. Smallest correction: one clause in D-11 #1 saying `<stage>` and `<who>` come from the id's last good state and, with none, the line is `◐ <id>`.

## 5. Specs review
- Low, Nice to have. The requirement header "The pane reads the state, the board and one change's files" (devkit-panel spec.md:201) now covers two changes' files. Its body is correct. Retitling it means a REMOVED+ADDED pair under OpenSpec's rules, so leaving the title is acceptable.
- Low, Fix during implementation. The band's failed-read fallback (D-11 #1) has no scenario under "The band shows one line" (spec.md:177-190). Only task 4.1 pins it. Adding one scenario would bring the spec into line with the design's table.

## 6. Tasks review
No findings. Tasks 3.1 (tasks.md:181-186), 4.1 (:203-221), 5.1 (:231-240) and 5.3 (:251-257) follow the revised D-4, D-5 and D-12. With `release.md` present, no task bumps a version or numbers an ADR. Every task path is under a real directory.

## 7. Omission detection
No findings beyond section 4's Low.

## 8. Execution risks (top 5 failures)
1. The band keeps the session's change's id but loses its stage on a first failed read, because the source is not named (section 4). Impact: a blank or wrong `<stage>`. Prevention: the D-11 #1 clause.
2. A refresh on a pressed change's panel now runs up to two step-1 state reads, the board, the in-progress reads, one `flow-check` and three file reads. That is still under the cap of 4, but it adds time to the 15 s bound. Task 1.7 and 6.1 measure it.
3. Online `state --change` reads on a 5-minute poll hit the GitHub rate limit. D-4 pauses on `isRateLimited`, and task 1.7 records the calls.
4. The headless pane may not count as open, so turn-end reads do not repeat. D-17 records this as found.
5. The `change` slot keeps a pressed change's data after "› Roadmap" until the next read. D-12 avoids printing it, because `status change` keys on `shown`, not on the slot. A builder that keys on the slot instead would print stale data. Task 5.1 pins this.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation. design.md:418 (D-11 #1): name the source of `<stage>`/`<who>` for a failed read of the session's change, and the line with no earlier answer.
- [ ] Low, Fix during implementation. devkit-panel spec.md:177-190: one scenario for the band's line without the bracket.
- [ ] Low, Nice to have. devkit-panel spec.md:201: the header says "one change's files".
- [ ] Low (carried). The ADR's decision 3 permits a stage-header read that no task does.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).
- [ ] Recording the re-approval in approval.md. The approval stage does that after this round. Its plan hash no longer matches the edited plan.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes. The 15 s bound is pass/fail.
3. Are error behaviors defined? Yes, with one Low gap: the band's stage on a first failed read.
4. Are edge cases covered? Yes. They include a pressed change beside the session's change, `status change` behind the roadmap panel, and a session on no change's branch.
5. Are dependencies clear? Yes. D-4 orders the reads of one refresh.
6. Are contracts defined? Yes. The commands, the view's `change` and `own` slots, and the JSON board are defined.
7. Can two developers interpret this differently? Only on the Low in section 4.
8. Are any decisions implicit instead of written? No. The widened read rule is written in the ADR, AC-12 and the coordinator decisions.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing material. The refresh time with two step-1 reads is measured in task 1.7.

## 13. Final conclusion
- Can we start? Yes, after the approval stage records the re-approval of the revised plan.
- What must be fixed? Nothing before implementation. The Lows can be fixed during implementation.
- Main risk if ignored? The band draws an empty stage for the session's change on a first failed read.
