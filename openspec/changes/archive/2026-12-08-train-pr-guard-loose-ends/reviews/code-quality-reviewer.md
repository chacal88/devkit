Verdict: approved
Commit: 3525965fc5571e734e318b29a55b2c7d4df94e97

## Quality review — train-pr-guard-loose-ends (round 1)

### Findings
- [nit] plugins/openspec/hooks/guard.test.mjs (new test "a rejection while judging ... does not exit 0") — the test would also pass before the change (an unhandled rejection already exits 1), so it pins the invariant against a future `.catch(() => {})`, not a red-before-fix case.
- [nit] plugins/openspec/hooks/guard.mjs:2364 — a rejection from the awaited dispatch leaves Node's default unhandled-rejection exit (1) with a stack trace, not a `devkit guard:` message. Fail-closed, so acceptable; a `.catch` that prints `devkit guard: <err>` and exits 1 would be easier to diagnose.
- [nit] evidence.md was written at 30aabdf; HEAD 3525965 differs only by a tasks.md line (`git diff --stat 30aabdf HEAD`), so no code drift.
- [praise] plugins/openspec/hooks/guard.mjs:2364 — the bash dispatch now mirrors the `ci` path (`.then(() => process.exit(process.exitCode || 0))`). `Promise.resolve(...)` also covers the synchronous return, and `block()` still exits 2 first. The only stdout writes in this file are in the session/lock paths, so the explicit exit cannot truncate a verdict.
- [praise] guard.test.mjs — the commonDirOf-null test asserts the precondition (`GUARD.commonDirOf(root) === null`) and the exact message. It also asserts the absence of the several-changes text.
- [praise] specs/roadmap-conductor/spec.md — the new "record reader cannot be loaded" scenario matches the message the existing test already pins.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 3 praise
- Justification: I read the diff of guard.mjs and guard.test.mjs, the spec delta, evidence.md and the saved outputs under proof/ (guard-test-real.txt lists both new tests as passing, with the three existing H-5 tests still green). I ran no test, as instructed. The change is behaviour-neutral, the scope matches the proposal, and each acceptance criterion cites real run output.
