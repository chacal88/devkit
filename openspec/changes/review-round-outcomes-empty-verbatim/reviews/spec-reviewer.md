Verdict: approved
Commit: 79f14566bb924307b2131fd73c66d1753f4228e7

## Spec review — review-round-outcomes-empty-verbatim

### Findings
- [nit] openspec/specs/review-round/spec.md (Requirement: The writer prompt leaves out the reviewer's own summary) — The spec says the rest of sections reaches the writer prompt verbatim but is silent on an empty rest; the change resolves it by dropping the block, which is consistent but unrecorded in the capability spec (requirements.md declares it out of the spec by design).

In-scope specs: openspec/specs/review-round/spec.md; change requirements.md AC-1..AC-3 (no delta specs, devkit-lite).

### Coverage
| Requirement | Status |
|---|---|
| AC-1 empty-block-dropped | covered |
| AC-2 block-kept-with-text | covered |
| AC-3 both-paths | covered |
| review-round: writer prompt leaves out the reviewer's own summary (rest verbatim) | covered, unchanged |

Scope: code diff touches only writerPrompt (one const and one conditional) and three tests; no scope creep. No ADR conflict found.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
