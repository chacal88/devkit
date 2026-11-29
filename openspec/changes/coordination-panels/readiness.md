<!-- devkit-stage readiness result=failed attempt=10 commit=6285ecc341d99094f2772cd59935cde872e02b7a -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Blocker C of attempt 9 is resolved inside design.md, the new scenarios and tasks 3.1/4.1: D-4 step 3 now names its changes. The fix creates a new conflict, though. The plan now runs `flow-check` and reads `tasks.md` for changes the change panel does not show. Three things the plan cannot override forbid that: the change's own ADR decision 3 ("for the change the change panel shows, and for no other"), AC-12, and the requirement body of its own spec delta. The owner's delegate approved those words, and the pre-approval covers form-only corrections, not this. The design and these statements cannot both hold. The view model also has room for only one change's reads.

This is the tenth round. The caller suggested no verdict. I judged the whole plan at `6285ecc3` (plan attempt 7) and read `git diff 01a4a07a HEAD -- openspec/changes/coordination-panels`.

Checks run at `6285ecc3`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `python3 scripts/check.py`: `all checks passed`. I ran no suite file (readiness runs no long gate).
- `openspec/config.yaml` `rules.readiness` (:62-63): only "written by this agent". Applied.

How attempt 9's items stand:
- Blocker C. D-4's table rows (design.md:215-216), step 3 (:228-238), the files sentence (:247-250), D-11 row 1 (:406), the reworded scenario "The roadmap panel alone" (devkit-panel spec.md:224-226), the two new scenarios (:228-234), task 3.1 (tasks.md:185-186) and task 4.1 (tasks.md:210-215) now agree with each other. The "states" row matches step 1 (started with the board). Resolved as a contradiction inside the design, but see blocker D.
- The Low item on `actingCount`: the old sentence is gone (design.md:450-457). Resolved.

Claims checked against the code at `6285ecc3`:
- `locateChecker($, root)` is at `plugins/panel/hooks/project.ts:84`, as D-4 says.
- `state --change` goes through `runState` (`change-loop.mjs:3499-3504`, `STATE_ARGS`) and prints `{ version: 1, changes }`. `--offline` is the only GitHub switch. D-4's online choice holds.
- I did not re-check the anchors that attempts 8 and 9 confirmed (`roadmap-loop.mjs:904`, `:983`, `:1778`, `:1795`, `:690`), because the revision did not touch them.

## 2. Scope validation
Classification: ambiguous. The revision widened which changes get `flow-check` and file reads (the session's change behind the roadmap panel, and two changes at once). The proposal's scope line (proposal.md:29-33), AC-12 and the ADR still say one change, the one the change panel shows. See blocker D.

## 3. Proposal review
- proposal.md:29-33 says the pane reads `flow-check`, `tasks.md` and the summary line "for the one change of the change panel". AC-12 (proposal.md:69, copied from requirements.md:54) says "for the one change of the change panel, `flow-check.mjs <id> --json`". Both contradict D-4 step 3 (a) and (b). This is part of blocker D.

## 4. Design review
- Blocker D (ADR conflict). The change's ADR, `docs/adr/coordination-panels.md:56-58`, decision 3, reads: "For the change the change panel shows, and for no other, the pane runs `flow-check.mjs <id> --json` ..., and reads `openspec/changes/<id>/tasks.md`". The ADR title says the same (`:1`), as do `decisions.md:4`, requirements.md:25 and questions 7 and 11 (requirements.md:75, :79), and the approval record (approval.md, the bullet "On the change coordinator's panel ... for the one change the panel shows"). D-4 step 3 (design.md:228-233) and the "stage results" row (:216) now run `flow-check` and read `tasks.md`/`proposal.md` in two cases the ADR forbids:
  - (a) for the session's change while the roadmap panel is shown, when no change panel is shown at all;
  - (b) for the session's change and a different pressed change together, while the change panel shows only one of them.
  "Sources beyond the state and the board" (design.md:673) still says "for the one change shown". The config rule at `openspec/config.yaml:56` asks for an ADR before readiness when the plan departs from one. The plan cannot both satisfy decision 3 and build step 3 as written. Escalate this: it changes an owner-approved read rule, which the pre-approval for form-only corrections (approval.md) does not cover.
- Medium. D-5's view (design.md:268-272) holds one change slot, `change?: { id, isSession, state, flow, phases, summary }`, and one `errors.change?`. Under step 3 (b) (spec.md:232-234), the pressed `bar`'s flow, phases and summary and the session's `feat`'s phases are both live in one refresh. The band (D-11 #1) needs `feat`'s phases while the panel draws `bar`. The view has nowhere to keep both, and two developers will key it differently (a second slot, a map, or overwriting). This was risk 2 of attempt 9. Blocker C's fix made it a requirement.
- Low. design.md:219-221 and the alternatives row at :688 say "the panels draw a state only for the in-progress lines and the shown change". Step 1 now also reads the session's change when it is not shown (the band draws it).

## 5. Specs review
- Part of blocker D. The requirement "The pane reads the state, the board and one change's files" (devkit-panel spec.md:201-206) says the pane SHALL read "for the shown change its `flow-check.mjs <id> --json`, `tasks.md` and proposal summary". The scenarios "The session's change behind the roadmap panel" (:228-230) and "A pressed change is read while it is shown" (:232-234) require those reads for a change that is not shown, and for two changes at once. A requirement body and its own scenarios contradict each other.
- Low. The scenario "The commands run" (spec.md:209-210) says the pane runs the board, "then" `state --change` "for each in-progress id of the boards and for `feat`". D-4 step 1 starts `feat`'s state together with the board, not after it, and task 4.1 (tasks.md:205-206) pins that. A test written from the scenario's "then" would assert the wrong order. Reword it as "and, started with it, `state --change feat`".

## 6. Tasks review
- Tasks 3.1 (tasks.md:185-186) and 4.1 (tasks.md:210-215) pin step 3 (a) and (b). If the fix for blocker D narrows step 3, these tasks follow it.
- No other findings. With `release.md` present, no task bumps a version or numbers an ADR. Every task path is under a real directory.

## 7. Omission detection
- No findings beyond D-5's slot (section 4). If blocker D is resolved by narrowing the reads, the band's change line behind the roadmap panel needs a stated fallback. D-11 #1's bracket is optional, and the state carries `phase` but no totals. `/devkit-panel status change` (design.md:426, "else of the session's change") then needs a defined output when that change was never read with a flow-check.

## 8. Execution risks (top 5 failures)
1. The reviewer bench reads AC-12 or ADR decision 3 against a pane that runs `flow-check` on the roadmap panel, and rejects the delivery. Impact: rework after phase 4. Prevention: blocker D.
2. Under step 3 (b), the pressed change overwrites the single `change` slot. The band then shows `bar`'s phase and tasks under `feat`'s id, or loses them. Prevention: name the view's second slot (D-5).
3. A test follows the scenario "The commands run" ("then") and fails against step 1's order. Prevention: the Low reword.
4. Online `state --change` reads on a 5-minute poll hit the GitHub rate limit. D-4 pauses on `isRateLimited`, and task 1.7 records the calls.
5. The headless pane may not count as open. Task 1.7 records this and stops if so.

## 9. Mandatory fixes before implementation
- [ ] High. Blocker D. Where: `docs/adr/coordination-panels.md:1`, `:56-58` (decision 3), proposal.md:29-33 and :69 (AC-12), requirements.md:25 and :54, devkit-panel spec.md:201-206, design.md:673, against design.md:216 and :228-233 and spec.md:228-234. Why it matters: the design runs `flow-check` and reads `tasks.md` for changes the ADR and AC-12 forbid, so a faithful build fails its own acceptance criterion. The owner's delegate approved these words. Smallest correction, one of two, chosen by the coordinator on the owner's delegation, not by the author alone:
  - (i) Keep the ADR and AC-12. Step 3 covers only the change the change panel shows. Behind the roadmap panel, the band's change line draws `<stage>` and `<who>` from the session's state read, with no bracket. Restore the scenario at spec.md:228-234 to match, and say what `/devkit-panel status change` prints there.
  - (ii) Amend ADR decision 3 and its title, AC-12 (in requirements.md and proposal.md), the proposal's scope line, design.md:673 and the requirement body at spec.md:201-204 to "the shown change and the session's change". Record the re-approval in approval.md. Also decide whether `flow-check` and `proposal.md` are needed for a change that is not shown: the band needs only `tasks.md`.
- [ ] Medium. design.md:268-272 (D-5). Why it matters: the view cannot hold the two changes' reads that step 3 (b) requires. Smallest correction: with option (ii), add the session's change's phases (and state) to the view as a named field beside `change`, and say which one the band reads. With option (i), nothing is needed.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation. devkit-panel spec.md:209-210: replace "then" with step 1's order.
- [ ] Low, Fix during implementation. design.md:219-221 and :688: add "and the session's change" (only with option (ii)).
- [ ] Low (carried). The ADR's decision 3 permits a stage-header read that no task does.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes. The 15 s bound is pass/fail.
3. Are error behaviors defined? Yes, including the shown change's failed state read and `root: null`.
4. Are edge cases covered? Mostly. A pressed change beside the session's change has no place in the view (D-5).
5. Are dependencies clear? Yes. D-4 orders the reads of one refresh.
6. Are contracts defined? The commands are. The view's shape for two read changes is not.
7. Can two developers interpret this differently? Yes. One builds to the ADR and AC-12, the other to D-4 step 3.
8. Are any decisions implicit instead of written? One. Widening the ADR's one-change read rule is done in design.md without amending the ADR or AC-12.
9. Do the tasks fully deliver the intended outcome? They deliver D-4 as written, which then fails AC-12.
10. What will be discovered too late if implementation starts now? At the review bench, that the pane breaks its own ADR decision 3 and AC-12.

## 13. Final conclusion
- Can we start? Tasks 1.6c, 1.6d, 1.7 and phase 2 do not depend on blocker D. Phases 3 and 4 do.
- What must be fixed? Blocker D: pick option (i) or (ii) and make the ADR, AC-12, the proposal, the spec requirement body and D-4 say the same. Then D-5's slot for option (ii).
- Main risk if ignored? A delivery that the review bench rejects against its own ADR and acceptance criterion, or a band that draws the pressed change's counts under the session's id.
