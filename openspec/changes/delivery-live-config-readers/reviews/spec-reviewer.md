Verdict: rejected
Commit: 0b734ffdcc8be99b49e3bd5965e6c4445ef4f0d8

## Spec review — delivery-live-config-readers

### Findings
- [important] requirements.md Assumptions vs scripts/test-map.json and openspec/config.yaml — requirements.md says 11 tests are added and that test-map-documents.test.mjs is already listed in the map; the change adds 12 files (test-map-documents included) and adds it to files["openspec/config.yaml"], which no requirement or assumption states. The plan (H-4, H-5) declares it, but requirements.md was not updated.
- [important] plugins/openspec/hooks/guard.test.mjs (conductor AC-22 live-check) vs requirements.md — The guard.test.mjs edit (mapped = map.slow plus every map.files list) is not asked by any AC or the Out of scope list. It is needed to keep the test green after the command grows and is declared in tasks.md H-6, but requirements.md does not cover it, so it is an extension the requirements never wrote down.
- [nit] proof/red-phase2-guard.txt vs tasks.md 2.6 — Task 2.6 check says the red diff names exactly the 8 fast files; the proof file keeps only the failing assertion line (acknowledged in evidence.md), so that check is not evidenced.

In-scope specs: none canonical (skip_specs, no spec delta). The baseline is the change's requirements.md (AC-1 to AC-3), the paired proposal.md and tasks.md, and ADR 0044 decision 13 and its review trigger (the live command stays a literal list in openspec/config.yaml, which the change respects).

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 every test under files["openspec/config.yaml"] or files["openspec/roadmap.md"] is in devkit.delivery.live, with a test that fails when one is left out | covered (command checked against the map: no reader missing; T-1 to T-2 with mutation proofs in proof/mutations-phase1.txt and mutations-phase2.txt) |
| AC-2 the 9 earlier entries are still in the command, pinned by a test that fails when one is dropped | covered (T-3 LIVE_KEPT; M-2 mutation) |
| AC-3 the plan states the command before and after and its measured run time | covered (proposal.md, tasks.md H-4, evidence.md AC-3 row with proof/live-time.txt, same-load pairs) |
| Scope: no derivation from the map, no ADR change, guard.mjs, roadmap-loop.mjs and release-merge.mjs untouched | covered (diff touches only test-map-documents.test.mjs, guard.test.mjs, scripts/test-map.json, openspec/config.yaml and the change folder) |

No escalation: no spec conflict, no ADR contradicted, no new capability. Both extensions (map entry, guard test) are small, necessary consequences of the request and were in the approved plan; the implementer decides whether to write them into requirements.md.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
