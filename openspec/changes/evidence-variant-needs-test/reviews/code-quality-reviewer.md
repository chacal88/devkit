Verdict: rejected
Commit: 0a58829f4dae9b083248883da8e46cb3a567f879

## Quality review — evidence-variant-needs-test (round 1)

### Findings
- [important] plugins/openspec/hooks/deliver-check-records.test.mjs:692 — T3 pins the `fail:` and `no proof:` output strings but not the conditions that choose between them: in a `git archive HEAD` scratch copy, replacing `A variant left to reading that the environment could have proven (a test or a run could exercise it here) is a defect:` with `A variant is a defect:` and `A variant the environment cannot produce reads` with `Any variant reads` in all three pr-verifier copies left T1 to T3 green (3 pass, 0 fail), so the core of AC-3 can be lost without AC-5's tests failing; fix: add both condition sentences to T3's `parts`.
- [important] openspec/changes/evidence-variant-needs-test/specs/stage-deliverables/spec.md:35 — Declared scenarios have no real run, only text pins: `A failed and an unproducible variant together` (the fail-over-no-proof precedence; va, vb and vc each hold at most one non-pass variant), `A criterion about a file's text` and `One test for two variants` (pd gave each variant its own test), while CLAUDE.md asks the real-run proof of an agent-text change to cover every case the plan declares; fix: add the runs (a three-variant verifier fixture covers the precedence) and record them under proof/ and in evidence.md.
- [nit] openspec/changes/evidence-variant-needs-test/proof/verify-text.txt:1 — The file holds only `present <path> | <label>` lines, not the command or the searched strings (the other verify-*.txt files record theirs), and no label names the `environment could have proven` condition that the AC-3 row of evidence.md says this command checked; fix: save the command and its patterns in the file.
- [nit] plugins/core/agents/change-planner.md:37 — `The plan's test table` is not defined anywhere in the agent: the Implementation plan list (lines 58-63) has no test table, that plan is waived for trivial changes and devkit-lite has no design.md (pd happened to create one in design.md); fix: say which file holds the table (design.md, or tasks.md when there is no design.md or the plan is waived).
- [nit] .compozy/kit-manifest.json:15 — The change-planner digest matched the installed file at the base and no longer does after the `cp` (pr-verifier's was already stale); harmless while the installed copy equals its template, but after a later template-only change install-kit.mjs would report it `edited`; follow-up: install through install-kit or refresh the digests.
- [praise] plugins/openspec/hooks/deliver-check-records.test.mjs:650 — The new tests loop over source, generated template and installed copy with a per-part failure message and were shown red first and under mutation, and evidence.md states plainly that va's `fail` was obtained under a prompt that bound the verifier to the named tests.



### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 1 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
