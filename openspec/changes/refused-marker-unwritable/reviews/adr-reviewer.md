Verdict: rejected
Commit: 9bec0395d601ffbc23bc0171a2031ed129f622eb

## ADR review — refused-marker-unwritable

### Findings
- [important] docs/adr/refused-marker-unwritable.md:Amends (ADR 0017); docs/adr/0017-a-change-state-is-derived-in-one-place.md:4-8 — The record declares it amends ADR 0017 decision 1, but 0017 gets no 'Amended by' line, which ADR 0048 added for its own amendment of 0017.

ADRs reviewed: ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0016 (`docs/adr/0016-stage-roles-write-their-own-files.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR [refused-marker-unwritable] (`docs/adr/refused-marker-unwritable.md`, unnumbered per ADR 0034 decision 3, accepted).

### Conformance notes
- `refusedCommits` reads through the hooks' git seam and adds no import (ADR 0041 decision 1). The hold, its why, place, message and owner-only lift (ADR 0048 decisions 2 to 4) are unchanged. 0048 carries the Amended by line and the reworded known limit.
- The agent never stages `.claude/devkit-refused/`; `.claude/` is exempt in the guard (ADR 0016), so the marker raises no commit step.
- The change touches no open decision.

### Fix for F1
Add `- Amended by ADR [refused-marker-unwritable] (refused-marker-unwritable.md)` to ADR 0017's header, or drop the 0017 amendment from the record.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
