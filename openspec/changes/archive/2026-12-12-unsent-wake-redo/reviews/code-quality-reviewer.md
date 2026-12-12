Verdict: approved
Commit: c6a31da1dc8c3677eea8b7a3fa044227761382ab

## Quality review — unsent-wake-redo (round 1)

### Findings
- [nit] openspec/changes/unsent-wake-redo/specs/roadmap-conductor/spec.md:10 — The delta says the wake-up is sent again by the run session's next call and lists what ends the repeats, but a call of a stopping run, or one that returns at the end, record-delegated or train step (roadmap-loop.mjs:1877-1901), sends none; fix: say 'the next call that reaches its wake-ups' at the next plan revision, not worth one on its own.
- [praise] plugins/openspec/hooks/run-file.mjs:491-493 — The bound lives in the one predicate, after every existing guard; conductCmd already re-evaluates it under the lock and rewrites wakes.<id>.at, so the repeat is rate-limited with no new field and no edit to roadmap-loop.mjs.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:718 — The tests use a literal BOUND so the red run fails for behaviour, cover both sides of the boundary at the pure function and through conduct, and each part of the new condition has a mutation that a test kills.

### Verification run by this review
- `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3`: `suite: 1 files, 144 tests, 144 pass, 0 fail, 128.3s, concurrency 3` (load average about 14).
- Own-files and whole suite not run; the own-files result (77 files, 5144 pass) is read from `proof/own-files.txt`.

### Acceptance demonstration (real CLI)
The change's `evidence.md` shows the criteria through tests only, so this review ran `node plugins/openspec/hooks/roadmap-loop.mjs conduct` as a process on throwaway repositories, twice per case:

| Case | First call | Second call | Criterion |
|---|---|---|---|
| record 31 minutes old, same key | `wake a local_a`, `wakes.a.at` rewritten | no action | AC-1 |
| recorded time `not-a-time` | `wake a local_a`, `at` rewritten | no action | AC-1 |
| record 29 minutes old, same key | no action, record unchanged | no action | AC-2 |
| new key, record 1 minute old | `wake a local_a` | no action | AC-3 |
| live claim, record 90 minutes old | no action, record unchanged | no action | AC-4 |

The other AC-4 variants (hold not ready, no order, lost or no session, archived) rest on the tests W5 and C4, and on guards the diff does not change.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
