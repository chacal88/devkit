Verdict: approved
Commit: 7e827beba20180d017cdec2a5daa079aaecb1985

## Coverage analysis: readiness-after-plan-fix (e0d0fc00..7e827beb)

### Findings
- [nit] plugins/openspec/hooks/flow-check.mjs:346 — The `!postMerge` guard in `planSinceFailure` has no test of its own; a failed readiness on a post-merge walk with a committed plan fix should keep today's result, and dropping the guard stays green. Score 3. Write it in flow-check.test.mjs next to the `advancedChange` T127-T129 tests.
- [nit] plugins/openspec/hooks/deliver-check.mjs (planRevisedSince/planDigestAt) — Both functions swallow every git error and return false or null, the intended fail-safe, but no test makes git itself fail (a missing readiness.md commit or a non-repo root); the covered cases are an uncommitted file and a bad rev. Score 2.
- [praise] plugins/openspec/hooks/change-loop-declared.test.mjs (readiness-after-plan-fix AC-1/AC-2) — The loop test walks the whole chain: the failure hands the planner, the fix hands the reviewer in both `next` and the CompozyOS view, and the pass asks the owner again with the new readiness hash and plan digest.

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs, flow-check.mjs; suites flow-check and change-loop-declared).
Blocking gaps (8-10 without a plan): 0
Seams checked, all by reading the tests (mutation runs: 0):
- collectFlow -> facts.planSinceFailure: caught by flow-check AC-1, AC-3 and AC-4.
- artifactState failed branch -> plan-revised stale: caught by flow-check AC-1 and AC-4, and by loop AC-1/AC-2 (`next` and `--view compozy`).
- Readiness pass -> owner asked again (waiting-approval-again, new readiness hash and plan digest, stop-plan-approval): caught by loop AC-1/AC-2.
- Tick alone, uncommitted plan edit, uncommitted failure -> planner stays: caught by flow-check AC-3 and loop AC-3.
- Approval variants (none, no plan line, devkit-lite with a readiness stage): caught by flow-check AC-4.
- Passed readiness and change not started keep today's rules: caught by flow-check AC-5.
- planDigestAt / planRevisedSince git reading (tick, removed file, bad rev, mismatched on-disk copy): caught by the dedicated flow-check test.
- mtime rule against the new rule: pinned by the idle(-10) and idle(10) cases.

Test run: flow-check.test.mjs and change-loop-declared.test.mjs, 254 tests, 254 pass, 0 fail.

### Well covered
- Failed readiness followed by a committed plan fix hands the reviewer again, in the loop CLI and the CompozyOS view (loop AC-1/AC-2).
- The negative cases (tick only, uncommitted edit, uncommitted failure) each have their own assertion (flow-check AC-3, loop AC-3).
