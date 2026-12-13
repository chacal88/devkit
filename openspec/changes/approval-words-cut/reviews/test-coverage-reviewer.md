Verdict: rejected
Commit: 8a738f52490fb429d405a287397af3f67c9bea2e

## Coverage analysis — approval-words-cut (origin/main...HEAD)

### Findings
- [important] scripts/test-map.json:192 — [6] The new `openspec/changes/` key is the only wire that makes another change's own gate run the AC-5 check, and no test goes red if it is removed or points elsewhere (the picks in test-suite.test.mjs that hold openspec paths use fake maps, and the only proof is this change's gate log), so a later change with an over-limit MODIFIED requirement would pass `--own-files` and fail only at a whole-suite run; write in: plugins/openspec/hooks/test-suite.test.mjs, beside the test-map-hub-links real-map test, asserting that the repository's map selects specs-strict.test.mjs for `openspec/changes/x/specs/c/spec.md`.
- [important] plugins/openspec/hooks/specs-strict.test.mjs:70 — [5] A delta with `## RENAMED Requirements` (Old to New) plus a 700-character `## MODIFIED` block under the new name is skipped by `if (!target) continue`, so T14 stays green while the archived spec breaks the limit; the change's own `openspec validate --strict` does not refuse it (scratch run: "Change 'x' is valid", exit 0), contrary to the helper's comment, and no fixture covers a rename or a missing name; write in: specs-strict.test.mjs, a fixture beside T10 (the helper must apply the FROM/TO rename first).
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:159 — [4] T14's own loop is the gate and nothing pins it: a wrong `specs` path, an inverted `applied.length` skip or a dropped `[WARNING]` assert leaves every test green, since T10 calls appliedRoot and strictRun directly; moving the loop into a helper that takes the repo root would let the T10 fixture drive it.
- [nit] plugins/openspec/hooks/change-loop-declared-rounds.test.mjs:115 — [3] T8's `no round 1 is handed` assert cannot fail there, because the action after the declare is `verify` (proof/real-run-r1.txt), not `review`; round 3 is really pinned only by the rewritten `resume` test in deliver-check-items.test.mjs.
- [nit] plugins/openspec/hooks/change-loop.mjs:3531 — [3] The spec counts UTF-16 code units, but every fixture is ASCII: counting code points instead (`[...words].length`) keeps all tests green, and 101 emoji would then be accepted and silently cut by wordsOf; write in: change-loop-compozy-record.test.mjs, one row beside T4.
- [nit] plugins/openspec/hooks/deliver-check-records.test.mjs:457 — [3] The new scenario says stale verdicts that approve or decline at the limit are reviewed again, but T7 builds only APPROVED ones; a deadlock row testing `verdict !== 'APPROVED'` would stop on a stale DECLINED security review with no test red.

In-scope surfaces: devkit-openspec hooks (change-loop.mjs, deliver-check.mjs, specs-strict.test.mjs), devkit-compozy loop template and its installed copy, scripts/test-map.json, docs/openspec-flow.md.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this reviewer: 0, no test file run; the recorded M1 to M8 runs were read from proof/):

- `recordApproval` length refusal: caught by T1, T3 and T4 (M1).
- `record-mockup` keeps its cut: caught by the existing record-mockup cut test.
- `ask_approval` prompt, template and installed copy: caught by T5, the adoption byte-equality test and `gen-agents --check`.
- `nextStep` deadlock row over stale rejections: caught by T6, the two rewritten deliver-check-items tests, `review-openspec-fix 17`, T8 and T9 (M2).
- Authorized round after a stale rejection (review round 3, limit 3): caught by the rewritten `resume` test.
- `appliedRoot` replacement: caught by T10 (M3).
- T14 loop over the open changes: gap (F3).
- `openspec/changes/` map key: gap (F1).
- RENAMED plus MODIFIED requirement: gap (F2).
- `SENTENCE_DOT`, `urlHost` and its anchor, the period branch of `sharedLine`: caught by the sharedLine helper rows (M4 to M7).
- `runGate` handing the run's env to `machineFolders`: caught by T15 (M8).

### Well covered
- The approval words bound at 200 and 201, raw and collapsed, with `approval.md` byte for byte unchanged on refusal (T1 to T4).
- The deadlock at the round limit, at both the `nextStep` layer and through the loop CLI, with the below-limit and passed-round rows kept (T6 to T9).
- The proof path edges, each with a positive and a negative row, including the added root-after-URL-host row that mutation M5 showed was missing.

### Summary
- 6 findings (0 blocking, 2 important, 4 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
