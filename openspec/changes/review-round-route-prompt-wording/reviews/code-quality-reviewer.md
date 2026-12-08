Verdict: approved
Commit: c2b318aa9270c271b5828a7ff841c04e5e7539a0

## Quality review — review-round-route-prompt-wording (round 1)

### Findings
- [praise] plugins/core/skills/review-change/scripts/review-round.test.mjs:1005 — Structural test replaces the tautological self-comparison; it checks opening once, closing once and in order, with each assertion message naming the mutation, and mutation proofs exist per variant.
- [nit] plugins/core/skills/review-change/scripts/review-round.test.mjs:1010 — The 'closing after opening' check uses indexOf(opening)+opening.length-1 with a strict >, which is correct but obscure; >= indexOf(opening)+opening.length would read clearer.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
