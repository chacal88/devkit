Verdict: approved
Commit: 02bbeb396c821d8c968475fa7f3be11ee7d9877d

## Coverage analysis — commit-message-loose-ends (round 1)

In-scope surfaces: plugins/core (agent commit-and-pr, skill commit-message-guidelines), the generated copies (.compozy/agents, plugins/compozy/kit/templates, kit-manifest.json), plugins/openspec/hooks (prose tests K1 to K11), the change folder's proofs.
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading; mutation runs by this reviewer: 0):
- Repeated label refused with its own text -> K1; mutation K1A; real runs r1a to r1c
- End line before start line -> K2 (the clause removed fails it); mutation K2A; real run r2
- Fault-to-refusal mapping and check order -> K3 (sentence order by index, refusals deepEqual CM_ORDER, a swapped pair fails); mutations K3A to K3C; r1c shows repeat decided before missing end
- Step 3, one commit command per sentence -> K9 (each sentence pinned, the verbatim command named once, the joined form fails); mutations K9A to K9C; real runs r3 and r4
- Timing remark kept out, caller's body still byte for byte -> K10, K11; mutations; r3, r5, r6 (no timing word), r4 (body byte for byte)
- Five older clauses (either label line, read whole diff, label alone on line, write only the title, skill reads git diff --cached) -> K4 to K8, each with a removal assertion
- Generated copies -> gen-agents --check and manifest in the gates (AC-7); no unit test compares them, covered by the checker

Runs: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` -> 1 file, 115 tests, 115 pass, 0 fail.

### Findings
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs (K4 to K8) — these pin phrases that already existed, so they were green on the old text (stated in evidence AC-4); their red proof is the mutation runs only. Acceptable, noted.
- [nit] implementation-coupled: K1 to K11 assert exact prose sentences (CM_S0 to CM_S4, CM_CA, CM_NV); a legitimate rewording of the agent text goes red. This is the project's convention for prose tests (M1 to M7), and the real runs carry the behaviour.
- [nit] [3] The agent's obedience to the check order (which refusal wins when two faults hold) is shown by one real run (r1c) only; no test can reach it. Acceptable as real-evidence item.

### Well covered
- Refusal order and texts of precondition 5 — K3 plus mutations K3A to K3C and real runs r1a to r2.
- Commit command per message kind — K9 plus r3 (own message) and r4 (caller's body verbatim).
- No timing remark in a message, caller's body untouched — K10, K11 plus r4, r5, r6.
