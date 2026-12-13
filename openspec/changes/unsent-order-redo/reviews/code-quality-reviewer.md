Verdict: rejected
Commit: 41ee5d764b4647f940c8220a904d811f870e7985

## Quality review — unsent-order-redo (round 1)

### Findings
- [blocking] plugins/openspec/hooks/run-file.mjs:522-523 (`counted` / `pending` in `orderReady`) — An unreadable line with an unclaimed order still takes a place: `readError` is never consulted for `pending`, so with 1 place and x's order 0 or 40 minutes old, a real `conduct` gave `a` no order (at 0 minutes it also printed nothing), for up to the 2 h claim-stale bound, against the delta's 'the item SHALL take no place ... and go on to the next ready item' and AC-2; fix: leave an order whose id has a `readError` out of the count (memoized read), with a test of an unreadable id that holds a pending order.
- [blocking] openspec/changes/unsent-order-redo/proposal.md:87 — The proposal says 'No test file is added or moved, so `scripts/test-map.json` is not edited', and the diff edits `scripts/test-map.json` (task 1.9 added two keys and updated tasks.md only, against the CLAUDE.md rule that the same commit edits proposal.md and tasks.md); fix: correct the sentence and record the approval digest again.
- [important] openspec/changes/unsent-order-redo/specs/roadmap-conductor/spec.md (A review-round delegation answers a review's dispute) vs openspec/specs/roadmap-conductor/spec.md:286-298 — A delegated dispute now writes no request and no answer file, but the unmodified requirement 'A decision travels as a request file' (scenario 'A request the conductor may answer') and ADR 0044 decision 7 say a helper that needs a decision writes one; the plan weighs only decision 6, so the archived spec would hold two contradicting SHALLs; fix: add a MODIFIED delta naming the exception and record the owner's or coordinator's reading of decision 7, as was done for ADR 0054 decision 4.
- [nit] plugins/openspec/hooks/change-loop.mjs:333, printed by roadmap-loop.mjs:1987 — The reused English `roadmap-blocked` line ends 'The changes after it wait.' in the same `conduct` output that orders the next line (seen in a real run; the pt-BR text, which says only dependents wait, is right, and the tick already reuses it); a follow-up could word the English like the pt-BR.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1879-1897 — `conduct` now keeps two per-call memos of the same change read (`unreadable` via `readAction`, `read` via `actionOf`/`nextAction`), so a change can be read twice and the comment 'read once per call' on the second is no longer true; one memo holding `{ action, error }` would serve both.
- [nit] plugins/openspec/skills/devkit/SKILL.md:155 (Owner gates) and plugins/openspec/skills/ship-change/SKILL.md:60 — The delegated exception follows 'carry out the action it prints' and does not say the run's session must leave that action to the item's drive (in the real run `declare` printed a commit-and-pr agent action, which the session did not run); add that sentence.
- [praise] plugins/openspec/hooks/run-file.mjs:45-49, plugins/openspec/hooks/standing-answers.mjs:13-14 — The 30-minute bound and the gate-to-delegation mapping each live in one helper (`pastRedo`, `delegationOf`) that both production callers use, and the failed first real run is kept as proof with the D7 test that reproduces it.

### Demonstration run by this review

Real `roadmap-loop.mjs` calls on scratch projects outside the repository (places 1, queue `x`, `a`; `x` open with `x-devkit-flow: abc`):

- `a` ordered 29 minutes ago, unclaimed: `actions` empty. 31 minutes ago: one `order` action for `a` (AC-1).
- no order recorded: one `order` action for `a`, and `lines` says `x stopped: the change cannot be read (...). The changes after it wait.` (AC-2, F4).
- `item-turn` of `x`: `wait: unreadable` with the same reply, run file unchanged (AC-3).
- `x` holding an unclaimed order 0 minutes old: `actions` empty, `lines` empty. 40 minutes old: `actions` empty, `lines` names `x` (F1).

AC-4 rests on `proof/real-delegated.txt` and `proof/real-not-delegated.txt`. `evidence.md` holds no real run for AC-1 to AC-3.

### Summary
- 6 findings (2 blocking, 1 important, 3 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
