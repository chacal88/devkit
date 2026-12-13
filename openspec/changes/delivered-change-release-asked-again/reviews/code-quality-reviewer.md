Verdict: approved
Commit: b248dc34554a8740b34592779d4dcda3595d0a52

## Quality review — delivered-change-release-asked-again (round 2)

### Findings
- [important] plugins/openspec/skills/ship-change/SKILL.md:58; plugins/compozy/kit/templates/loops/devkit-review/loop.yaml:273 — The review row no longer states the header format (result, attempt, commit) and names review-md only as the review-change skill's command, but the CompozyOS consolidate node and both change-coordinator agents still say to write review.md with its stage header 'as the ship-change review row says', so that path lost its format and is never told to run review-md (AC-6); fix: name `devkit-kit review-round review-md` with `{ file, args, consensus, text }` in the loop.yaml prompt and in the change-coordinator agents, regenerate the .compozy copies, and pin it in loop-templates.test.mjs. · fixed in 64d0e75f
- [important] plugins/openspec/hooks/change-loop.mjs:2271 — `accept-decisions --approved-by owner --words` passes the words through wordsOf, which cuts silently at 200 characters, so a long acceptance is written into the ADR as 'in their own words' with its end (for example a condition) dropped, while recordApproval (already on the base) refuses the same input; fix: refuse words longer than WORDS_MAX before any write and add that case to the AC-7 refusals test. · fixed in 64d0e75f
- [nit] plugins/openspec/skills/ship-change/SKILL.md:52 — The stop-plan-approval row, which also covers a delegated approval, still ends 'The loop then hands `accept-decisions`, which marks the records accepted', now false for a delegate; the sibling that kept this row unedited (approval-words-cut) is already on the base; fix: say who approved decides. · fixed in 64d0e75f
- [nit] plugins/openspec/skills/devkit/SKILL.md:113 — If the owner typed the approval in one session and another session reaches accept-decisions (restart before the step ran), the rule runs the delegate's form and approval.md records '- Approved by: a delegate' for an approval the owner gave; recovery exists through --words, but the note is wrong.
- [nit] plugins/core/skills/review-change/SKILL.md:181 — On the agents path `inputs` writes no review-md input, so the session retypes consolidate's whole text into a JSON by hand, the Consensus line the gate reads included; letting review-md take consolidate's input and compute consensus and text itself would remove the transcription.
- [nit] openspec/changes/delivered-change-release-asked-again/specs/change-coordination/spec.md (The forms of accept-decisions) — 'Either form SHALL refuse, changing nothing, while the approval is not current' is contradicted by the next sentence, where the owner's form with words accepts with no current approval; scope the first sentence to the forms without --words. · fixed in 6cce7148
- [praise] plugins/openspec/hooks/deliver-check.mjs:3068; plugins/openspec/hooks/guard-pr-merge.test.mjs:515 — The delivered rule sits in releaseDelivery, the single source every release row reads, rather than in one row, and a parity test holds it to the guard's merge rule across delivered, head-only and tip-only notes.

### Round 2 scope
Checked the round 1 findings and the lines changed in `72a8281e8f2664f84cceb8f3b9a4bf823a63db81..b248dc34554a8740b34592779d4dcda3595d0a52`. No new finding in those lines.

- F1: the `ship-change` `review` row now names `review-md`, its `devkit-kit review-round review-md` form and its input. The CompozyOS consolidate node and the `change-coordinator` agent still point at that row, so they now reach the command; `devkit-kit` resolves `review-round` to the script that has `review-md`. The fix took the row instead of the loop prompt I suggested, which covers the same path. R16 is a Claude Code session standing for that node, not a CompozyOS loop run, as `evidence.md` says.
- F2: `refuseLongWords` is now one helper called by `recordApproval` and by `acceptDecisions` before any read or write. The new test covers 201 refused with the tree unchanged and 200 accepted; R17 shows the session asking for a shorter acceptance.
- F3 and F6: the row and the spec delta now say what the code does.
- F4 and F5: the lines did not change; both stay as optional nits.

### Acceptance
No test was run (no test slot). The judgement rests on reading the diff and the proof files: the full `--own-files` gate on `64d0e75f` (5934 tests, 5930 pass, 0 fail), the `--direct` gate (5105 tests, 5101 pass, 0 fail), `proof/red-round1.txt`, `proof/mutation-round1.txt` and runs R16 and R17. `git diff --stat 64d0e75f HEAD` lists no file outside the change folder, so those results hold for the reviewed head.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 1 praise; open: F4, F5; fixed: F1, F2, F3, F6; refuted: none
