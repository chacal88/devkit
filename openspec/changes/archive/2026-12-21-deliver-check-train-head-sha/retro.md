<!-- devkit-stage retro result=passed attempt=1 commit=3fc1ebff5c99a963557b0e1e6f4c517bfa278089 -->
## Retro: deliver-check-train-head-sha

1. Went wrong: The plan said "No new ADR" while the rule it added (a passing `train head` row goes stale when the branch sha it records predates the last product commit) contradicts the last sentence of ADR 0046 decision 5 ("a `pass` row stays current while the evidence does"). The planner cited decision 5 and read its first sentence; round 1 of the review caught the contradiction through adr-reviewer, which cost a new ADR, a plan re-approval, a second simulated train head run (22 min) and a second round. Two nits stayed open at the end: the plan files and `decisions.md` still call the ADR "proposed" after the owner accepted it, and the comment at `plugins/openspec/hooks/deliver-check.mjs` above `archiveIdOfHead` names the test as a reader. The evidence also states the ADR's renumbering to 0062 from the hand-off, as `proof/train-head.txt` holds no numbering line.
2. Better next time: Before the plan approval, read every sentence of each cited ADR decision and compare each with every case the new rule covers, not only the sentence the rule serves; when one sentence is contradicted, the plan carries the amending ADR from the start. A defect found in passing (here the archive PR from `archive-<id>` that the train could not see, PR 715 reopened as PR 716) is delivered by the change that fixes it only when the plan names the whole path: `boardedSet` and also `archiveBaseFacts`, which the delivery checker reads on an `archive-<id>` checkout.
3. Remember: Defect 2 of this change's request (`boardedSet` recognised only `chore/archive-<id>`, while `archiveHeads` and `isArchiveHead` accept `archive-<id>` too) is delivered by this change through one helper, `archiveIdOfHead` in `deliver-check.mjs`; it had no roadmap line, and the line `deliver-check-train-head-sha` of `openspec/roadmaps/coordinator.md` is ticked in the archive commit. The relayed words of the owner do not take the owner form of `accept-decisions`; the owner typed `aceito o ADR` in the change's own session, and that is what the loop recorded.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Compare each sentence of a cited ADR decision with the rule's cases before the plan approval | process-friction | memory | user |
| 2 | Defect 2 (`archive-<id>` heads invisible to the train) delivered here, with the `archiveBaseFacts` edit it needed | defect-found | none (delivered) | change |
| 3 | Three wording nits left open (ADR "proposed" wording in the plan files, one comment, one evidence note) | nit | note in the retro | change |

## Proposed updates

### user memory (memory-only)
Plan check: for each ADR decision a plan cites, read all its sentences and test the new rule against each one (a decision's last sentence often states the exception the rule breaks); a contradiction means the plan brings the amending ADR before the approval, not after review round 1.
Answered by the coordinator session, delegated in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".
- Answer: approved
Applied by the coordinator, in the user memory plan-adr-citations-checked.
- Applied: yes
