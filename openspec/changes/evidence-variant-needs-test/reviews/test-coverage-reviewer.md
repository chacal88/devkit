Verdict: rejected
Commit: 0a58829f4dae9b083248883da8e46cb3a567f879

## Coverage analysis — evidence-variant-needs-test (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/deliver-check-records.test.mjs:694 — [6] The condition that separates `fail` from `no proof` is not pinned: T3's parts start at "the proof reads `fail:..." and at "reads `no proof:...", so deleting "that the environment could have proven (a test or a run could exercise it here)" from V-1 in the three pr-verifier copies, or rewriting the subject "A variant the environment cannot produce", leaves T1-T3 green while the verifier's rule is inverted or lost (evidence.md's AC-3 row rests the `fail` condition on a one-off command, not on T3) - write in: the same T3, extending the two `parts` strings to include each condition's subject, for all three copies
- [important] openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md:35 — [5] The scenario "A failed and an unproducible variant together" has no real run: va combines fail with pass and vc combines no proof with pass, so the only new precedence (`fail` over `no proof`) is held by a text pin alone, and a verifier writing `no proof:` for such a row (which deliver-check reads as `blocked` for the owner to weigh instead of a defect to fix) would be seen by nothing; CLAUDE.md asks the real-run proof to cover every declared case, though owner answer 7 listed four runs - write in: a fifth H-6 case (three variants: one tested, one testable but untested, one needing a real deploy), saved under proof/ and recorded in evidence.md
- [nit] openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md:48 — [3] The planner scenario "One test for two variants", the planner rule for a variant no test can cover, and the verifier scenario "A criterion about a file's text" have no behaviour run (pd gave each variant its own testable test; evidence.md says no run covers the file's text variant); they rest on text pins - write in: further H-6 cases, or leave as recorded
- [nit] plugins/openspec/hooks/deliver-check-records.test.mjs:659 — [3] T1 asserts presence anywhere in change-planner.md: moving the step 4 bullet or the step 5 cross-check line to an unrelated section leaves it green, while T2 and T3 do pin the section for pr-verifier.md - write in: T1, an indexOf order assertion on the source against the step 4 and step 5 headings
- [praise] plugins/openspec/hooks/deliver-check-records.test.mjs:657 — T1-T3 assert each pinned sentence in the source, the generated template and the installed copy with a message naming the file and the part, and are shown red without the rule (proof/verify-ac5-red.txt, proof/1.5-mutation-M1.txt to M4.txt)

In-scope surfaces: devkit-core agent text (`change-planner`, `pr-verifier`), devkit-compozy generated and installed copies, `plugins/openspec/hooks` tests, `scripts/test-map.json`, the change folder's real-run proof.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs by this reviewer: 0; the saved M1-M4 outputs were read):
- planner rule sentences in three copies -> caught by T1.
- verifier variant, proof and reading sentences in three copies -> caught by T2.
- verifier result strings, worst-result order and one-row sentence in three copies -> caught by T3.
- conditions choosing `fail` or `no proof` -> gap (F1).
- `fail` over `no proof` precedence in the agent's behaviour -> text pin only (F2).
- template and installed copy drift -> `gen-agents.mjs --check`, `gen-agents.test.mjs`, `adoption.test.mjs`.
- `scripts/test-map.json` link from `change-planner.md` to `deliver-check-records.test.mjs` -> present; the gate output's `selected` lines were read.
- `fail:` and `no proof:` rows read by `deliver-check.mjs` `acceptanceItem` -> unchanged by this diff, so not scored.

Test run at the reviewed commit: `node scripts/test-suite.mjs --test-name-pattern="^evidence-variant-needs-test AC-" plugins/openspec/hooks/deliver-check-records.test.mjs`: 3 tests, 3 pass, 0 fail. The large saved gate outputs and run streams were read by their selection, summary, tool-call and result lines.

### Well covered
- Each pinned sentence of both agents, in all three copies: T1, T2, T3.
- The three single-criterion outcomes `fail`, `pass` and `no proof`: real runs va, vb and vc (va under a prompt limiting the verifier to the runs `tasks.md` names, as evidence.md states).
- The planner naming a test per variant for two alternatives: real run pd (`proof/pd-plan/design.md` test table).

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
