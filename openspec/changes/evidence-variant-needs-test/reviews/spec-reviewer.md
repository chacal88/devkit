Verdict: rejected
Commit: 0a58829f4dae9b083248883da8e46cb3a567f879

## Spec review — evidence-variant-needs-test

### Findings

- [important] plugins/core/agents/change-planner.md:37 — Partial coverage: requirement "The plan names a proof for each variant a criterion names", scenario "One test for two variants" (THEN that test's row says it asserts each of them): the agent text only conditions sharing ("one test serves several variants only when it asserts each") and never tells the planner to say so in the row; the two generated copies carry the same gap, and real run pd gave each variant its own test, so the case was not exercised.
- [important] plugins/core/agents/pr-verifier.md:47 and :65 — Partial coverage: scenario "One variant tested, the other left to reading" (the row ends with `fail:` naming the unproven variant) and AC-3: the text says "the proof reads `fail: <variant>: proven only by reading`" and the row bullet only asks the last cell to hold the worst result (`fail`, ...), so a last cell of bare `fail` with the variant named only in the proof cell complies; state that the last cell reads `fail: <variant>: ...` (run va happened to write it that way).
- [nit] plugins/core/agents/change-planner.md:47 — The step 5 cross-check "Every variant of every acceptance criterion has its own test, real run or command" reads against requirement "The plan names a proof for each variant a criterion names", which lets one test serve several variants when it asserts each (also step 4, line 37): "its own" invites rejecting a shared test.

In-scope specs: `openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md` (delta, three ADDED requirements), `openspec/specs/stage-deliverables/spec.md` (read whole; "The demonstration is recorded as text"), `openspec/specs/compozy-kit-setup/spec.md` ("The kit's agents are generated from the Claude agents"), and, as cross-cutting checks on the evidence writer and its readers, the related sections of `openspec/specs/file-writers/spec.md` and `openspec/specs/change-stages/spec.md`.

### Coverage

| Requirement | Status |
|-------------|--------|
| The verifier proves each variant a criterion names on its own | partial (F2: the naming in the last cell of scenario "One variant tested, the other left to reading"); the other three scenarios are covered |
| The verifier keeps one row per criterion with the worst result | covered (V-2, pinned by T3; scenario "A failed and an unproducible variant together" rests on the text and T3, no real run declares it) |
| The plan names a proof for each variant a criterion names | partial (F1: scenario "One test for two variants"); "A criterion with two variants" is covered, text pinned by T1 and exercised by run pd |
| The demonstration is recorded as text (existing) | covered: header, `Commit:` line, `### Gates` table and one row per criterion are unchanged; `deliver-check.mjs` item 4 still reads the last cell by its `pass`, `fail` or `no proof` prefix |
| The kit's agents are generated from the Claude agents (existing) | covered: `gen-agents.mjs --check` reports 21 agents up to date at the reviewed commit; the installed `.compozy/agents/` copies carry the same added text |

Scope: no creep found. The agent edits, their copies, the three tests, the `scripts/test-map.json` link and the release note all derive from the delta or from AC-1 to AC-6; `deliver-check.mjs`, the schemas and `openspec/config.yaml` are untouched, as the proposal's non-goals say. No ADR or open decision contradiction came up in what the change cites. The va run's `fail` was obtained under a prompt that limited the verifier to the tests `tasks.md` names, and `evidence.md` and `proof/checks.txt` both say so.

Checks run at the reviewed commit: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` (56 tests, 56 pass), `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (up to date), `python3 scripts/check.py` (passed), `openspec validate evidence-variant-needs-test --type change --strict` (valid). The long gate was not rerun; its saved output under `proof/` was read by its selected, status and suite lines.

### Summary

- 3 findings (0 blocking, 2 important, 1 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
