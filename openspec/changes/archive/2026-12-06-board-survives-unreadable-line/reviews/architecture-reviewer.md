Verdict: approved
Commit: 95adc45bb690f21eb4ec2e005579c8865c891866

## Architecture review: board-survives-unreadable-line (stale-only re-review)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:238 — New key line.unreadable nearly duplicates the existing blocked-why.unreadable; the board branch bypasses stateRow for the entry's why:'unreadable'. Reuse one key if stateRow ever renders it.

Analyzed (re-review of range 3b125efde415d5623515bc9df9ba27d77b58bd67..95adc45bb690f21eb4ec2e005579c8865c891866): the merge of origin/main (93a318f0) touches change-loop.mjs only by adding the adjacent key line.after-malformed (en line 316, pt-BR line 641) beside line.unreadable (en 315, pt-BR 640); both keys are kept in both languages and neither collides with the other. The collection and board code (roadmap-loop.mjs:238 and 456-458) is unchanged by the merge; the owner, the seam and the additive f.unreadable contract stand as in round 0. The plan rewording (requirements.md and proposal.md AC-2 and AC-5, commit c5fb6488) now states the run decision (`next`) and the stop lock exit 0 instead of 3 with the line blocked and given no stage or start, and that the typed run and the tick are unchanged. That matches the code path I reviewed, so it adds no design friction. No new module or home appeared, so no deletion test applies, and no new structural decision needs an ADR.

No blocking or important findings.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
