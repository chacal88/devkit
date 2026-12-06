Verdict: approved
Commit: cf62e4c43678aa59435fc7f30976c52aa5a0f235

## ADR review — train-head-doc-nits

### Findings
- [nit] docs/adr/0046-train-head-gate.md header (lines 1-8) — The accepted record was edited (decisions 5 and 6) with the owner's authorization noted only in proposal.md; the ADR itself carries no note of the edit, so a reader of the ADR cannot see it changed after acceptance.

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 13, ADR 0022 decision 2 and 5 (via 0046), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`, scope of edits to records).

Notes: the edit of accepted ADR 0046 is authorized by the owner (proposal.md records the words and date), stays `accepted`, and is limited to decisions 5 and 6. The added text matches the requirement "A failing row is set aside once the branch merged its base" in `openspec/specs/delivery-train/spec.md` and the fix-train-head brief; it does not contradict ADR 0022 decision 5 (two layers unchanged). The verifier sentence cites ADR 0044 decision 13 correctly (the test slot). No open decision touched, no superseder required.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
