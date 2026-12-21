Verdict: approved
Commit: e7237b7464239f1d75f959e0abbae37fa26cb918

## Spec review — deliver-check-train-head-sha

### Findings
- [nit] proposal.md, Why/What Changes — The archive-rows edit (archiveBaseFacts reads the archive-<id> branch) is declared as outside the request, but it is now covered by the delta requirement and its scenarios; no action beyond keeping the declaration.

In-scope specs: openspec/changes/deliver-check-train-head-sha/specs/delivery-train/spec.md (MODIFIED and ADDED), openspec/specs/delivery-train/spec.md (baseline).

### Coverage
| Requirement | Status |
|---|---|
| The simulated-head row goes stale with the evidence (MODIFIED) | covered |
| A passing row whose recorded branch head is stale counts as missing | covered |
| An archive pull request boards from either archive head | covered |

Code (deliver-check.mjs stale-row reader and item 1 reason, archiveIdOfHead, boardedSet with the active-change guard, archiveBaseFacts branch), the fixture's optional branch and docs/openspec-flow.md map to the scenarios. No scope creep found; the base-merge reading is stated in the proposal for the owner's decision (ADR 0046 decision 5).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
