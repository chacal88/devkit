Verdict: approved
Commit: c6a31da1dc8c3677eea8b7a3fa044227761382ab

## Spec review — unsent-wake-redo

### Findings
- [nit] openspec/changes/unsent-wake-redo/specs/roadmap-conductor/spec.md:12-16 — Requirement "A message carries only an order or a wake-up": "the repeats SHALL end when the item's state changes (its session claims it ..., it gets a new hold, ...), which gives one wake-up for the new state at once" is literally false for a live claim or a hold not ready (scenario "No repeat once the wake-up is no longer due" and the code give none) and reads as if a new state is never repeated; the code follows "sent only when the item's wait has ended".
- [nit] openspec/changes/unsent-wake-redo/specs/roadmap-conductor/spec.md:10 ; plugins/openspec/hooks/roadmap-loop.mjs (conductCmd, early returns before step 6) — Scenario "The wake-up again after 30 minutes": the delta says the run session's next call sends it, but a conduct call that returns early (delegated gate to record, train dispatch, stopping run) prints no wake; the ordering predates this change and the repeat goes out on a later call.

In-scope specs: openspec/specs/roadmap-conductor/spec.md (read end to end) with the change delta openspec/changes/unsent-wake-redo/specs/roadmap-conductor/spec.md; cross-checked: openspec/specs/change-coordination/spec.md ("A freed place does not wake a held change"), openspec/specs/roadmap-coordination/spec.md ("The roadmap command goes on from where a stop left each change"), docs/adr/0054-roadmap-run-preopens-sessions.md decisions 4 and 7 (quoted correctly and kept; no open decision assumed).

### Coverage
| Requirement | Status |
|-------------|--------|
| A message carries only an order or a wake-up (modified): The order's message | covered (unchanged behaviour) |
| ... : A wake-up after an owner's answer | covered (unchanged behaviour) |
| ... : No second wake-up for the same state | covered (W1, C1) |
| ... : The wake-up again after 30 minutes | covered (W2, C2, W6) |
| ... : A recorded wake-up whose time cannot be read | covered (W3) |
| ... : A new state wakes at once | covered (W4, C3) |
| ... : No repeat once the wake-up is no longer due | covered (W5, C4) |
| AC-1 to AC-4 of requirements.md | covered |
| In a run of item sessions the run's session and the item's session do the tick's work ("A change that stopped with work left") | covered (still true) |

No scope creep: the diff outside the change folder is the WAKE_REDO_MS constant, the wakeDue condition with its comments, and the ten tests; each derives from the delta. No new field, message key, verb or timer.

The touched test file was run once at this commit: 144 tests, 144 pass, 0 fail.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
