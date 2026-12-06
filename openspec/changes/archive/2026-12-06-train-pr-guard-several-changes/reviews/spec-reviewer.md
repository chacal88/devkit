Verdict: approved
Commit: c32bb16a98a1d9c8122f17f9bdde553ef26d17f2

## Spec review — train-pr-guard-several-changes

### Findings
- [nit] plugins/openspec/hooks/guard.mjs trainRecordProblem (deliver-check.mjs import failure branch) — The refusal 'deliver-check.mjs could not be loaded beside guard.mjs' has no scenario in the spec delta; it is tested but not specified (an invalid-record case by extension). Add a scenario or fold it into 'A record that cannot be read'.
- [nit] openspec/changes/train-pr-guard-several-changes/requirements.md (Assumptions, Scope) — Scope names 'the delivery-train spec delta' but the delta lives in specs/roadmap-conductor/spec.md; wording drift only.

In-scope specs: openspec/changes/train-pr-guard-several-changes/specs/roadmap-conductor/spec.md (MODIFIED requirement 'The tick's session that holds the train's claim opens the train's pull request'; ADDED 'A train's pull request outside a conducted train passes on its record'), requirements.md AC-1 to AC-5, docs/openspec-flow.md.

### Coverage
| Requirement / scenario | Status |
|---|---|
| Tick's session opens train PR: with several active changes | covered (claim path unchanged) |
| Tick's session opens train PR: typed by a session that does not hold the train | covered (test 'a valid record does not open ... while the claim is live') |
| Record passes: valid record with two active changes (AC-1) | covered |
| No record on the train's branch | covered |
| No record and no active change | covered |
| A record of another train | covered |
| A record that cannot be read | covered |
| A head that is no train (AC-3) | covered |
| The claim and tick rules stay (AC-4) | covered |
| Same verdict in every folder of the clone (AC-5) | covered (git refs read through the common dir; test plus real-case-train-65 proof) |

No scope creep beyond F1: guardBash stays synchronous, only the train branch returns a promise, and the docs edits state the same rule as the spec. Release note matches the delta. No ADR is contradicted (the proposal cites ADR 0044 decision 12 and D-39 and changes no decision).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
