Verdict: rejected
Commit: 3aa8ec812815ae29dd0bae32509b99c7820eab49

## ADR review — session-per-change-doc

### Findings
- [important] docs/openspec-flow.md:331 ("Other machines."); plugins/openspec/README.md:28 (`devkit` skill row, `machines`) — Drifts from ADR 0054 decision 8 and ADR 0044 decision 10, which decision 9 keeps (`docs/adr/0054-roadmap-run-preopens-sessions.md`, `docs/adr/0044-helper-conductor.md`): the paragraph still opens by saying a run opens changes on other machines, on the one with the fewest open changes, with a start held only when no machine can take it, which contradicts the sentence this change added below it (sessions only on the typed machine) and the code (`roadmap-loop.mjs` helper drive: always this machine); the README row repeats 'other machines ... a roadmap run may open changes on'. Fix: say a conducted run opens every item on this machine and places none on the `machines` list, keeping that setting's use to what still applies (a plan revision, since tasks.md H-1 left these sentences).
- [nit] docs/openspec-flow.md:337 ("The locks.") — 'an item's session writes none' is absolute, but ADR 0044 decision 6, kept by ADR 0054 decision 9, lets the session holding the claim write the retro's proposals into `retro.md`, and `guard.mjs` `writerViolation` allows it (`docs/adr/0054-roadmap-run-preopens-sessions.md`). Fix: add 'but the retro's proposals'.
- [nit] docs/openspec-flow.md:261 ("The model of each stage.") — The edited sentence says no session of a roadmap run is switched, item sessions included; this matches the `roadmap-conductor` scenario 'No switch', but ADR 0054's Amends line says ADR 0023 decision 4 (which steps a change session down) applies to an item's session again (`docs/adr/0054-roadmap-run-preopens-sessions.md`, `docs/adr/0023-the-model-is-chosen-by-stage.md`). Pre-existing tension between record and spec, not introduced here; fix: note it in the retro for the owner.
- [nit] README.md:68 — The edited sentence lists ADR 0021 among the records of the roadmap decision beside 0044 and 0054 without saying it is superseded as a whole by ADR 0044 (`docs/adr/0044-helper-conductor.md`). Fix: drop it or mark it superseded.
- [nit] openspec/changes/session-per-change-doc/approval.md:8 — The plan approval is recorded from the coordinator session's words, not the owner's, while `openspec/standing-answers.md` delegates only the retro by name (ADR 0044 decision 6 asks a delegation by name in a conducted run, `docs/adr/0044-helper-conductor.md`). The record says so openly and I cannot verify a delegation from the repository. Fix: the owner confirms the delegation before the merge.

ADRs reviewed: ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0059 (`docs/adr/0059-session-titles-show-stage.md`), read in full; the decision sections of ADR 0010, 0013, 0014, 0020, 0022, 0023, 0034 and 0052 under `docs/adr/`.

### Conformance

- The code change is one comment and four refusal strings in `roadmap-loop.mjs`; no decision, `why` code or exit code changes. The strings name both driver sessions, consistent with ADR 0054 decisions 5 and 6.
- The `ship-change` rows name the run's session as writer of a delegated gate, as ADR 0054 decisions 7 and 9 state; `guard.mjs` enforces it.
- The flow page's statements on the train claim and the train pull request lock match ADR 0054 decision 7 and the guard.
- ADR 0034: `release.md` is present and no version or ADR number is written by the branch in the files reviewed. No accepted record is edited.
- No finding contradicts a record in code, and none requires a superseder.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
