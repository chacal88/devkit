Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## Quality review — train-head-gate (round 2)

### Findings
- [important] plugins/openspec/skills/ship-change/SKILL.md:61 — The `verify` row dispatched `pr-verifier` without handing over `next.trainHead`; the row now ends the prompt with the words that trigger the verifier's bullet, T14 pins it, and proof/handoff-verify-ship/prompt.txt shows `trainHead` once with a row written. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [important] plugins/openspec/hooks/deliver-check.mjs:722 — The no-merge-base guard of `addedAdrs` had no test; T5 now covers an unrelated `origin/main` (plugins/openspec/hooks/train-head-gate.test.mjs:100) and proof/mutations-round-1.txt records it red without the guard. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/deliver-check.mjs:3263 — A red row is replaced only when the evidence goes stale or the branch merges the base it ran on, so a fix confined to `openspec/` or a flaky red leaves `fix-train-head` repeating until the no-progress stop; fix: say so in the brief or set the row aside when the branch head moved.
- [nit] plugins/openspec/hooks/train-head.mjs:132 — On a signal the command's group gets only SIGTERM, so a command that ignores it leaves the step waiting until a SIGKILL; fix: escalate on a second signal or after a grace period.
- [nit] plugins/openspec/hooks/train-head.mjs:189 — A command ended by a signal the step did not receive is answered `failed` with `exit: null`, which records a red row for what may be an out-of-memory kill, and no H test pins the branch; fix: answer `error` or pin the choice with a `kill -9 $$` case.
- [nit] plugins/core/agents/pr-verifier.md:42 — `tableRows` splits on every `|`, so a failing test name holding one in the `fail:` cell makes the row read as missing and `verify` repeats; fix: tell the verifier to drop or replace `|` in the summary.
- [nit] plugins/openspec/hooks/change-loop.mjs:1096 — The red brief of `fix-train-head` did not say where the command's output is; both halves now name `proof/train-head.txt` and the `train head` row, and proof/handoff-fix-red/prompt.txt shows it. · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [praise] plugins/openspec/hooks/train-head.mjs:42 — The join and the removal are one exported pair the train's `build()` really calls, `JoinError` keeps the train's message, H3 pins the wiring and H14 now covers a join that cannot run.
- [praise] plugins/openspec/hooks/train-head.test.mjs:298 — Cleanup is proven with real signals against the command's process group, a signal injected during the synchronous join and a sweep case for each kept branch, now with the step's own `owner.pid` pinned.
- [praise] plugins/openspec/hooks/train-head-gate.test.mjs:392 — The rows the merge joins (draft, held departure, simulated head) have J1 to J7 on both sides, from `nextStep` down to `boardedSet` on a real repository, each red under at least one recorded mutation.

### Context checked
- Round 1's two important findings (F1, F2) are fixed in e5f56ffa, as is nit F7. Nits F3 to F6 stay as they stand; design D-16 leaves every nit open.
- e5f56ffa: `gatesSection` reuses `fencedLines`; `ciTrainHeadApart` only sets rows apart and asks for none; `numberedAt` now asks `ownRecords` through `repoReader` instead of carrying a second matcher; `scripts/test-map.json` follows the new import.
- Merge 9b979b26: `fix-train-head` and `verify` precede `rejoin-train` (held) and `draft-pr`, as design D-6 states; `trainHeadBrief` and the new `rejoinBrief` both sit in `BRIEFS`; `train-loop.mjs#boardedSet` lists a draft as skipped only on `draft-pr`; the `guard.test.mjs` difference from `main` is its comment alone; `proposal.md`, `design.md` and `tasks.md` were edited for what the merge superseded.
- J1 to J7 hold no case for a held change with a red row. In a scratch copy, moving the `fix-train-head` block below the `rejoin-train` branch turned T9 red (63 of 64 in `train-head-gate.test.mjs`), so I raise no finding for it.

### Acceptance
- `evidence.md` demonstrates AC-1 to AC-7 with real output at 499f82f1: the own-files run (70 files, 4774 tests, 4770 pass, 0 fail, 4 skipped), the simulated-head run on this change (record numbered `docs/adr/0046-train-head-gate.md`, same counts, row `pass`), and the revised hand-offs under `proof/handoff-*/`. The three deviations in `proof/handoff-summary.txt` are recorded as accepted by the conductor's coordinator. `evidence.md` lists the paths with no real run and says which proofs predate trains 41 to 43.
- I did not run the suite or the own-files gate; those results are the caller's and the files under `proof/`. I ran one test file once, on the mutated scratch copy described above, with no suite lock present.
- Large proof logs and JSON answers were opened in part (heads, tails and the fields cited).

### Summary
- 7 findings (0 blocking, 2 important, 5 nit) + 3 praise; open: F3, F4, F5, F6; fixed: F1, F2, F7; refuted: none
