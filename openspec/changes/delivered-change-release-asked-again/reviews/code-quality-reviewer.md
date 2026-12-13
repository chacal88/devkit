Verdict: rejected
Commit: 72a8281e8f2664f84cceb8f3b9a4bf823a63db81

## Quality review — delivered-change-release-asked-again (round 1)

### Findings

- [important] plugins/openspec/skills/ship-change/SKILL.md:58; plugins/compozy/kit/templates/loops/devkit-review/loop.yaml:273 — The review row no longer states the header format (result, attempt, commit) and names review-md only as the review-change skill's command, but the CompozyOS consolidate node and both change-coordinator agents still say to write review.md with its stage header 'as the ship-change review row says', so that path lost its format and is never told to run review-md (AC-6); fix: name `devkit-kit review-round review-md` with `{ file, args, consensus, text }` in the loop.yaml prompt and in the change-coordinator agents, regenerate the .compozy copies, and pin it in loop-templates.test.mjs.
- [important] plugins/openspec/hooks/change-loop.mjs:2271 — `accept-decisions --approved-by owner --words` passes the words through wordsOf, which cuts silently at 200 characters, so a long acceptance is written into the ADR as 'in their own words' with its end (for example a condition) dropped, while recordApproval (change-loop.mjs:3571-3572, already on the base) refuses the same input; fix: refuse words longer than WORDS_MAX before any write and add that case to the AC-7 refusals test.
- [nit] plugins/openspec/skills/ship-change/SKILL.md:52 — The stop-plan-approval row, which also covers a delegated approval, still ends 'The loop then hands `accept-decisions`, which marks the records accepted', now false for a delegate; the sibling that kept this row unedited (approval-words-cut) is already on the base; fix: say who approved decides.
- [nit] plugins/openspec/skills/devkit/SKILL.md:113 — If the owner typed the approval in one session and another session reaches accept-decisions (restart before the step ran), the rule runs the delegate's form and approval.md records '- Approved by: a delegate' for an approval the owner gave; recovery exists through --words, but the note is wrong.
- [nit] plugins/core/skills/review-change/SKILL.md:181 — On the agents path `inputs` writes no review-md input, so the session retypes consolidate's whole text into a JSON by hand, the Consensus line the gate reads included; letting review-md take consolidate's input and compute consensus and text itself would remove the transcription.
- [nit] openspec/changes/delivered-change-release-asked-again/specs/change-coordination/spec.md (The forms of accept-decisions) — 'Either form SHALL refuse, changing nothing, while the approval is not current' is contradicted by the next sentence, where the owner's form with words accepts with no current approval; scope the first sentence to the forms without --words.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3068; plugins/openspec/hooks/guard-pr-merge.test.mjs:515 — The delivered rule sits in releaseDelivery, the single source every release row reads, rather than in one row, and a parity test holds it to the guard's merge rule across delivered, head-only and tip-only notes.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
