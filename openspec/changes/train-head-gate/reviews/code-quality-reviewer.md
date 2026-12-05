Verdict: rejected
Commit: d3a50cfd4307b329389faa0d15d0b7f48b9529fa

## Quality review — train-head-gate (round 1)

### Findings
- [important] plugins/openspec/skills/ship-change/SKILL.md:61 — The `verify` row still dispatches `pr-verifier` with a fixed sentence that never hands over `next.trainHead`, while the new D-11 bullet acts only "when the `verify` hand-off's detail names `trainHead`": a delivery driven by `ship-change` itself (not the `/devkit change` brief, which embeds the JSON) writes no `train head` row, gets `verify` again and stops on "no progress". Fix: make the row append `next.trainHead` verbatim to the prompt when present, with a test beside T14 that pins it.
- [important] plugins/openspec/hooks/deliver-check.mjs:722 — The `!gitOk(root, ['merge-base', tip, facts.head])` guard of `addedAdrs` (design D-2, "git finds no merge base") has no test: T5 (train-head-gate.test.mjs:80) covers every other empty case, and without the guard the `tip...head` diff fails and `collectState` throws. Fix: add a T5 case whose `origin/main` has an unrelated history (orphan commit) and assert `[]`.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3235 — A red row is replaced only when the evidence goes stale or the branch merges the base, so a fix confined to `openspec/` (for example the `ADRs:` line of `openspec/config.yaml`, which tests read) or a flaky red leaves it current and `fix-train-head` repeats until the no-progress stop; consider saying so in the brief or setting the row aside when the branch head moved.
- [nit] plugins/openspec/hooks/train-head.mjs:134 — On a signal the command's group gets only SIGTERM, with no SIGKILL escalation, and later signals are swallowed, so a command that ignores SIGTERM leaves the step waiting until a SIGKILL; escalate on a second signal or after a grace period.
- [nit] plugins/openspec/hooks/train-head.mjs:193 — A command ended by a signal the step did not receive (out-of-memory kill, outer timeout) is answered `failed` with `exit: null`, which records a red row and sends the implementer after a test defect, and no H test pins that branch; answer it as `error` or pin the choice with a `kill -9 $$` case.
- [nit] plugins/core/agents/pr-verifier.md:42 — `tableRows` splits on every `|`, so a failing test name holding one in the `fail:` cell makes the row read as missing and `verify` repeats instead of `fix-train-head`; the bullet should say to drop or replace `|` in the summary.
- [nit] plugins/openspec/hooks/change-loop.mjs:1080 — The red brief of `fix-train-head` names the command but not where its output is; pointing to `openspec/changes/<id>/proof/train-head.txt` and the `train head` row would spare the implementer a rerun of a multi-minute head.
- [praise] plugins/openspec/hooks/train-head.mjs:41 — The join and the removal moved into one exported pair the train's `build()` really calls, `JoinError` keeps the train's message, and H3 pins the wiring so the step cannot prove a head the train does not build.
- [praise] plugins/openspec/hooks/train-head.test.mjs:282 — Cleanup is proven with real signals against a grandchild only a group kill reaches, a signal injected during the synchronous join, and a sweep case for each kept branch.

### Context checked
- Diff `origin/main...HEAD` (88 files) against proposal, spec delta, design, tasks, ADR [train-head-gate] and ADR 0022's new note. Scope matches the declared plan; the `guard.test.mjs` and `test-suite.test.mjs` edits are the ones design D-12 and D-13 name, and the relaxed `ADRs:` pin still finds the 0044 entry by name and keeps the number order.
- No locked decision is contradicted: ADR 0022 is amended explicitly (decision 2), decision 5 is untouched, CI (`devkit-reviews`) is unchanged by D-14.
- `train-loop.mjs#build` keeps its signature and return shape; the differences from the old inline join (a spawn failure now reads `exit null`) are the ones D-8 states.
- The three `pr-verifier` copies add the same bullet; T14 pins the rows they write against the reader.

### Acceptance
- `evidence.md` demonstrates AC-1 to AC-7 with real output: the deliver-check JSON before and after the evidence (`trainHead.row` missing, then pass), the simulated-head run on this change at 82204b3b (record numbered `docs/adr/0045-train-head-gate.md`, `suite: 70 files, 4708 tests, 4704 pass, 0 fail`), and the verifier and loop runs for red, conflict, fetch error and no record. The `real-host-*` and `verifier-*` runs predate the train 41 merge, as `evidence.md` says.
- No test or suite was run in this review; the gate results are the ones the caller gave and the files under `proof/`.

### Summary
- 7 findings (0 blocking, 2 important, 5 nit) + 2 praise; open: F1, F2, F3, F4, F5, F6, F7; fixed: none; refuted: none
