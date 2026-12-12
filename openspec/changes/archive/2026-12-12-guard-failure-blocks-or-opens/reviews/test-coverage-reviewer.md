Verdict: approved
Commit: de3a1b746d341535a16cbd346553e0df7d3d1d77

## Coverage analysis — origin/main...HEAD (guard-failure-blocks-or-opens)

### Findings
- [nit] plugins/openspec/hooks/guard.test.mjs:3224 — [3] implementation-coupled: T3, T5a (:3249), T5b (:3259) and the adopted payload of T6 (:3269) provoke the crash with `command: 5` (no host sends it), and T3/T5a/T5b pin `cmd.split is not a function`, so hardening `withoutHeredocs` against a non-string turns them red with the exit rule intact; a stubbed throwing dependency, as T4 does, would not depend on that internal (they fail loudly, so no false green).
- [praise] plugins/openspec/hooks/guard.test.mjs:3201-3317 — Every branch of `bashCrashExit` and both crash paths (synchronous and awaited) are asserted by exit code through the spawned hook, including the not-adopted side, the untold side (`findRoot` and `optedIn` throwing separately), the JSON `null` payload and the declared limit, with recorded mutations M1 to M8 all red.

In-scope surfaces: `plugins/openspec/hooks` (guard hook and its tests), `docs/openspec-flow.md`, the ADR and the change folder.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading the tests and the recorded proof; no test was run and no mutation was made by this reviewer, mutation runs: 0):

- catch exit code to `bashCrashExit(input)` -> caught by T1, T2, T3, T4, T9 (M1 red).
- adopted vs not adopted -> T5a, T5b (M2, M4 red).
- throw inside `bashCrashExit` read as 2 -> T1, T2 (M3 red).
- the judged folder is the payload's `cwd`, read once from stdin, not the hook's own folder -> T5a, T5b and T10 while the suite spawns test files from the repository root (`scripts/test-suite.mjs:692`, an adopted project), T3 from a folder that is not adopted (read, not mutated).
- the session's folder decides, not the command's target -> T10.
- `guardBash` stays inside the chain, so a synchronous throw reaches the catch -> T1 and T3 (exit 1 with a stack otherwise; read, not mutated).
- `input?.cwd` on a `null` payload -> T9 (M5 red).
- bypass line before the `bash` branch -> T6 (M6 red).
- normal refusal and allowed command unchanged -> T8, T7 (M7, M8 red).

The assertion removed from the `conductor train pr:` rejection test (`notEqual(r.status, 2)`) is replaced by a stricter one on the same setup: T4 asserts status 2 and the exact stderr line.

### Well covered

- AC-1 to AC-6: each variant in the table of `tasks.md` H-5 has a test whose assertion would go red, as read; the recorded green run is 12 of 12, the own-files gate 5195 of 5195.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
