Verdict: approved
Commit: 9416a1da16c77b43a523ee0a2689780f40461e42

## Spec review — train-head-output-extracted-lines

### Findings
- [nit] plugins/openspec/skills/ship-change/SKILL.md:102 — The fix-train-head hand-off reads the file for the failure's cause; it now holds only FAIL/LEFT/selected/pass/suite: lines, with no error detail. The spec asks for exactly this, so it is only a follow-up question.

In-scope specs: openspec/changes/train-head-output-extracted-lines/specs/delivery-train/spec.md (ADDED requirement), openspec/specs/delivery-train/spec.md (baseline; states no --output content, so no conflict), requirements.md AC-1..AC-4. ADR 0046 was cited by the proposal but not opened; I relied on the proposal's account of decisions 4 and 6.

### Coverage
| Requirement / scenario | Status |
|---|---|
| The step's output file holds the run's summary lines and its result | covered |
| Scenario: A long passing log | covered (KEPT_LINE anchored at line start, keepResult appends the 7 fields, JSON tail unchanged; test O1) |
| Scenario: A failed run keeps the failing files | covered (O2) |
| Scenario: Lines cut across chunks | covered (summaryLines per-stream decoder and carry, last line flushed at close; O3, O4) |
| Scenario: A command ended after it started | covered (kept() wraps the interrupted and signal-error ends, exit stays null; O5, O6) |
| Scenario: A command that never started | covered (keepAnswer and the no-file cases untouched; keepResult runs only after runDeclared) |

No scope creep: the edits stay inside the declared regions of train-head.mjs, plus one sentence of docs/openspec-flow.md.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
