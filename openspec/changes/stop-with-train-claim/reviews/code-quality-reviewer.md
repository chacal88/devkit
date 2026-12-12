Verdict: rejected
Commit: 23d86452436969574dc08e67faf3ed4623b9c7d8

## Quality review — stop-with-train-claim (round 1)

### Findings
- [important] docs/openspec-flow.md:335 — The new sentence says 'A session whose run word is `stop` and that holds the train's claim ... releases it when it stops', but a tick's or an item's session with that same run word is refused once and keeps the claim (`current.stopping && !isDriver`; tests S9(a) and S10), so the page states a release that two of the three session kinds do not do. Fix: scope the sentence to the session the owner typed the run in (never a tick's or an item's); the grep substring of task 1.5 stays, and the literal wording of design D-3 is what carries the error.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:250 — No test fails if the re-check under the lock (`if (mine(run))` inside `updateRun`) is removed: S4 and M1 are stopped by the outer `mine(readRun(file))`, and the race it guards (claim taken between read and lock) has no seam to drive it.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:241 — The release reuses `hasTasks`, `findRoot`, `runFilePath`, `readRun` and `updateRun`, reads before it writes so no run file is created, re-checks ownership under the lock, keeps the hold, and cannot turn an allowed stop into a refusal.

### What was checked
- Intent and scope: the diff outside the change folder is the four files `tasks.md` declares; `scripts/test-map.json` needs no edit (no test file added or moved).
- Architecture: the release sits in the owner of the stop lock, on the RS1 branch only. The idle bound and the claim in the default run file (ADR 0044 decision 12, ADR 0054 decision 9) are not changed. A consequence worth knowing, not a finding: a stopping run whose only live item was this claim now reads `stopping` instead of `stopping-busy` at once, so a later tick can record its end without waiting for the idle bound.
- R-2 of `design.md` (only background tasks are looked at, not a departure at work) is a declared risk the coordinator accepted; not raised again.
- Edges: missing, broken and locked run file, foreign claim, background task, no `openspec` root (all inside one `try`); lock wait is 3 s against the hook's 60 s.
- Tests: the five red-before tests, the green run (283/283), mutations M1 to M3 and the own-files gate (78 files, 5518/5518 at `b559a33a`) were read from `proof/`; no test file was run here. `git diff 3de12b59 HEAD -- plugins docs scripts` is empty.

### Acceptance, real output
`guard.mjs stop` was run on a scratch project (fixture builders, outside the tree) as the typed session of a stopping run holding the claim with a `github` hold:

```
background 1 exit 0 {"claim":{"session":"session-roadmap-0001",...},"hold":{"kind":"github","at":"x","recheckAt":"y"}}
background 0 exit 0 {"claim":null,"hold":{"kind":"github","at":"x","recheckAt":"y"}}
hook log: "mode":"stop", "decision":"allow", "why":"stopping" (both stops)
```

No real `/devkit roadmap stop` session was run, as `evidence.md` says under Not covered.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
