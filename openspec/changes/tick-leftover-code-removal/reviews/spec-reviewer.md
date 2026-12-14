Verdict: approved
Commit: 217bb0dff6546ab45a369bfff324b270e1a9fba4

## Spec review — tick-leftover-code-removal (round 2)

### Findings
- [blocking] openspec/specs/roadmap-conductor/spec.md:119-131 (round 1 F1) — Gap: 'A tick's session hands each stage one level below it' was left out of the delta, so the review round as a Workflow could not be met. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] specs/coordination-locks/spec.md (round 1 F2) — The MODIFIED conducted-run stop requirement quoted the REMOVED 'typed session of a conducted run may stop'. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/specs/roadmap-coordination/spec.md:131-136 (round 1 F3) — 'Stopping a run' pointed at a REMOVED requirement and left the task-only stop unstated. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/specs/roadmap-coordination/spec.md:542-546 (round 1 F4) — 'The end of a run cleans up after itself' still required the watch to show the delete-the-task line. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/specs/roadmap-coordination/spec.md:632,680-682 (round 1 F5) — The two base-fetch requirements kept the prompt hook and the tick verb. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] openspec/specs/roadmap-conductor/spec.md:211-228 (round 1 F6) — 'A delegated gate is recorded with the quoted standing answer' kept the tick's hand-off rules. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [important] specs/coordination-locks/spec.md:92; openspec/specs/coordination-locks/spec.md:359 (round 1 F7) — 'None of the three' after two, and the coordinator-stop requirement still keyed on 'no scheduled task'. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [nit] specs/coordination-locks/spec.md 'A task and no item' (round 1 F8) — Stop clause for a task-only file was pinned at predicate level only. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [nit] specs/roadmap-coordination/spec.md reading rule (round 1 F9) — The reading rule covered a roadmap checkbox's tick as well as the scheduled tick. · fixed in 8cf510d401dc67025f8e58c17eb76a2096fea82b
- [nit] plugins/openspec/hooks/roadmap-loop.mjs (dropOldRefusals in item-turn) (round 1 F10) — item-turn prunes old refusal lines and no requirement says so; the proposal records it as a provisional decision for the coordinator, so it stays open.
- [nit] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:278 — The scenario title 'A run whose file records its task, its item sessions or its end' still names the task, while its WHEN and the requirement text say item sessions or end.
- [nit] openspec/changes/tick-leftover-code-removal/specs/roadmap-coordination/spec.md:166-167 — 'Stopping a run' now says a typed stop on a task-only file clears the task, names it and records no end, but no scenario in the delta states it; it is pinned only by sessions T-5.
- [nit] plugins/openspec/hooks/run-file.mjs (readConductor, ended.task: null) — The end is written with task: null for sessions on the previous plugin; the compatibility is in proposal Review round 1 and no requirement states it.

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/coordination-locks/spec.md, openspec/specs/change-state/spec.md, openspec/specs/stage-models/spec.md, openspec/specs/delivery-train/spec.md, openspec/specs/change-coordination/spec.md, openspec/specs/review-round/spec.md, and the seven deltas under openspec/changes/tick-leftover-code-removal/specs/.

### Coverage
| Requirement | Status |
|-------------|--------|
| Every requirement covered in round 1 | covered (unchanged) |
| roadmap-conductor: A tick's session hands each stage one level below it (MODIFIED: item's session, Agent tool, never a Workflow) | covered |
| roadmap-conductor: A delegated gate is recorded by the run's session quoting the standing answer (replaces the REMOVED one) | covered (claim rule matches `holdReady`/`itemTurnCmd`; handedAt cleared on the train claim at roadmap-loop.mjs:1808) |
| coordination-locks: The roadmap coordinator does not stop while a run's work is ready (no item session and no end) | covered |
| coordination-locks: In a typed roadmap run a hand-off names an open change (no item session, or the end) | covered |
| coordination-locks: A conducted roadmap run's stop is judged by its sessions' rules (no dangling reference) | covered |
| roadmap-coordination: Stopping a run / The end of a run cleans up after itself / The number can change during a run | covered (see F12) |
| roadmap-coordination: The roadmap's readers do not fetch the base / delivery decisions from a fetched base (no `tick` verb, no prompt hook) | covered |
| roadmap-coordination: reading rule limited to the scheduled tick | covered |

### Checks run
- `openspec validate tick-leftover-code-removal --strict`: valid.
- A grep of `openspec/specs/*/spec.md` for the words prompt hook, firing, UserPromptSubmit, tick-gate, `devkit-roadmap-tick`, the `tick` verb and `elsewhere`: every hit lies in a requirement the deltas REMOVE or MODIFY (checked by requirement header). No canonical requirement outside the deltas keeps a deleted component.
- No test, suite or loop verb was run; results are the conducting session's (evidence.md, proof/review-1-tests.txt, proof/gate.txt).

Round 1 findings F1 to F9 are fixed in 8cf510d4, which holds the delta edits and the code and skill edits. F10 stays open as a nit. F11 to F13 are new nits and block nothing. No scope creep and no gap against the requirements or ADR 0054 decision 10 found in the lines changed since round 1.

### Summary
- 13 findings (1 blocking, 6 important, 6 nit) + 0 praise; open: F10, F11, F12, F13; fixed: F1, F2, F3, F4, F5, F6, F7, F8, F9; refuted: none
