Verdict: approved
Commit: cf62e4c43678aa59435fc7f30976c52aa5a0f235

## Spec review — train-head-doc-nits

### Findings
- [nit] openspec/changes/train-head-doc-nits/proposal.md:78 — Impact says the test file gets 'three test cases', while What Changes (line 45) and the tasks add four (the T14 ADR pin is the fourth); fix the count.
- [praise] docs/adr/0046-train-head-gate.md decisions 5 and 6 — The two ADR additions restate the canonical requirement 'A failing row is set aside once the branch merged its base' and the 'Setting a failing row aside is not staleness' text without widening them; the edit is owner-authorized (proposal and requirements assumption D) and the record stays accepted.

In-scope specs: openspec/changes/train-head-doc-nits/specs/delivery-train/spec.md (MODIFIED delta), openspec/specs/delivery-train/spec.md (baseline), docs/adr/0046-train-head-gate.md, docs/adr/0044 decision 13 (cited).

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 verifier bullet sentence in the three copies (source, generated template, installed copy plus manifest digest) | covered |
| AC-2 ADR 0046 decisions 5 and 6, record stays accepted, T14 pin | covered |
| AC-3 delivery-train: A change taken off returns to its own cycle (sentence added, 'Held by the owner' narrowed, new scenario 'Held by the owner without its simulated-head row'), J8 and T14 pins | covered |
| AC-4 check, gen-agents, gen-catalog and own-files gates | covered (gate outputs are under proof/; not rerun by this review) |

The delta modifies the whole requirement and keeps its other scenarios. Its narrowed WHEN and new scenario match the behaviour the proposal cites (J6 and the new J8 cover merged, open and closed). No code file changed, so there is no scope creep. The ADR edit rests on the owner's recorded authorization, an escalation condition the proposal handles explicitly.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
