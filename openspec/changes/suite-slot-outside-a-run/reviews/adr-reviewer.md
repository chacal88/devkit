Verdict: approved
Commit: c5860dfdafcb279e8875cd29d3258d10518a3ec6

## ADR review — suite-slot-outside-a-run

### Findings
- [nit] CONTRIBUTING.md (new whole-suite paragraph, last sentence) — "an inner whole-suite call waits for ever on the slot its outer call holds" is not true: the outer slot's `at` is set when it is taken and never renewed, and test-slots.mjs drops a slot older than two hours (SLOT_MAX_AGE_MS; `openspec/specs/roadmap-conductor/spec.md`, requirement "A test slot taken more than two hours ago holds no slot"), so the inner call takes it then and runs beside the outer one; not an ADR violation, but openspec/config.yaml asks that each stated fact be true at the shipping commit. Fix: say it waits until the outer slot is two hours old (the plan's H-4 quotes the current wording; G-2 pins only the first clause).

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`). ADR 0026, 0037 and 0044 were read in full; ADR 0034 and 0052 in their decision sections.

### Conformance
- ADR 0044 decision 13: the typed call uses the same ledger and admission rules (no code line of `test-slots.mjs` changes), so one whole suite at a time and the train first still hold among callers that take a slot. Extending the slot to a call outside a conducted run adds to that decision and contradicts none of it.
- ADR 0037: the rejected global lock is not taken. The typed call is opt-in, a typed gate does not wait for a change's whole suite, and a plain run takes no lock. The runner's cap and load wait are not touched.
- ADR 0026: `scripts/test-suite.mjs` is not edited, and the new test in `test-suite.test.mjs` imports no other test file.
- ADR 0034: `release.md` carries the release; no manifest, changelog or ADR number is in the diff.
- ADR 0052: `approval.md` is present with the plan digest and the release note hash.
- No ADR is added and none is needed: no rejected alternative is adopted, and no open decision is touched.

### Considered, not findings
- A typed gate on a clone with no conducted run counts 2 gate slots even while another clone on the same machine runs conducted with a lower cap. Before this change such a session's gate took no slot at all, so the machine's cap is not weakened.
- The recorded approval words are a coordinator-delegated approval, while `openspec/standing-answers.md` on this branch delegates only the retro (ADR 0044 decision 6 governs what a conductor records). No run is conducted on this change and the review cannot verify the delegation from the files, so it is left to the owner and the delivery check.
- No home path was found in the changed files; no test was run by this review (the proof files under `proof/` were read).

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
