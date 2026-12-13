Verdict: rejected
Commit: f4cde704c93ac58c6acb04c601dae08896532331

## Spec review — tick-leftover-code-removal

### Findings
- [blocking] openspec/specs/roadmap-conductor/spec.md:119-131 — Gap: "A tick's session hands each stage one level below it" (SHALL run the review round as the review bench's Workflow; scenario "The review round of a drive") is not in the delta, while the change drops the only exception that allowed the Workflow on an untyped turn (review-change "Which path runs" and Never; "The drive" says the agents path), so no session can meet it, even under the added reading rule ("under the same rules"); it needs a MODIFIED or REMOVED delta.
- [important] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:175-182 — The MODIFIED "A conducted roadmap run's stop is judged by its sessions' rules" still quotes "The typed session of a conducted run may stop", which the same delta REMOVES (the replacement is "The typed session of a run of item sessions may stop"), so the main spec would hold a dangling reference after the archive; its scenario title also still says "records its task".
- [important] openspec/specs/roadmap-coordination/spec.md:131-136 — "Stopping a run orders nothing new and records its end once none is in flight" is not in the delta and still sends a run with an earlier task to "A task an earlier run left is blocked and named once", which this change REMOVES; a task-only `run stop` now clears the task and records no end (evidence.md, Open observations).
- [important] openspec/specs/roadmap-coordination/spec.md:542-546 — "The end of a run cleans up after itself" still says the watch SHALL end only after it has shown the line about deleting the task when an earlier run left one; the change removes the `@run` line (the task is now named in the typed run or stop reply) and no delta modifies the requirement.
- [important] openspec/specs/roadmap-coordination/spec.md:632, 680-682 — "The roadmap's readers never fetch the base" keeps the tick's prompt hook in its text and its scenario "The prompt hook", and "The roadmap's delivery decisions are judged from a freshly fetched base" still lists the `tick` verb; neither is actor-only wording and neither is in the delta, although the hook and the verb are deleted (AC-6).
- [important] openspec/specs/roadmap-conductor/spec.md:211-228 — "A delegated gate is recorded with the quoted standing answer" keeps the tick's hand-off rules; read on `conduct` "under the same rules" they do not hold (a delegated item is woken and claimed by `item-turn`; `handedAt` is cleared only on a train claim), and the tests that pinned "not handed again before a claim" and "never claimed" were deleted. Item runs behave as on the base, so the text needs a MODIFIED delta rather than code.
- [important] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:92; openspec/specs/coordination-locks/spec.md:359 — The MODIFIED train-claim requirement says "none of the three" after listing two (item sessions, end), and the unmodified "The roadmap coordinator does not stop while a run's work is ready" still applies only to a file with "no scheduled task", which disagrees with the ADDED rule that a task-only file is no conducted run.
- [nit] openspec/changes/tick-leftover-code-removal/specs/coordination-locks/spec.md:63-70 — Scenario "A task and no item": the stop clause is pinned only at predicate level (guard T6, sessions T-2), no test drives the Stop hook with a task-only run file (proof/modified-requirements.md says so); the path is the unchanged one of a project with no run.
- [nit] openspec/changes/tick-leftover-code-removal/specs/roadmap-coordination/spec.md (reading rule) — The ADDED reading rule covers every place a requirement "names a tick", but the capability also uses "tick" for a roadmap checkbox (openspec/specs/roadmap-coordination/spec.md:58, "the tick SHALL gate nothing"); limit the rule to the scheduled tick.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1667 — `item-turn` now prunes old refusal lines (`dropOldRefusals`, proposal D-2, provisional) and no spec requirement or delta says so.

In-scope specs: openspec/specs/roadmap-conductor/spec.md, openspec/specs/roadmap-coordination/spec.md, openspec/specs/coordination-locks/spec.md, openspec/specs/change-state/spec.md, openspec/specs/stage-models/spec.md, openspec/specs/delivery-train/spec.md, openspec/specs/change-coordination/spec.md, openspec/specs/review-round/spec.md, with the seven deltas under openspec/changes/tick-leftover-code-removal/specs/.

### Coverage
| Requirement | Status |
|-------------|--------|
| A change session sets its own title / Only a change's own sessions set their title | covered |
| A ready roadmap change of a run of item sessions is running with the reason ready | covered |
| Each entry carries the time its state began / A declared end records when it was declared | covered |
| A change run is known from the typed command and the loop's printed line | covered |
| Lock decisions are recorded when the log is asked | covered |
| The typed session of a run of item sessions may stop | covered |
| A run file that records only a scheduled task is no conducted run | partial (F8) |
| A tick a lock requirement names is an item's session | covered |
| The run's session holding the train's claim stops as a tick's does | partial (F7) |
| A tick's session does not stop while its claim's drive has no wait | covered |
| In a conducted roadmap run only a claiming session hands work, for its claimed change | covered |
| A conducted roadmap run's stop is judged by its sessions' rules | partial (F2) |
| A roadmap run is known from the typed roadmap command and the loop's line | covered |
| A reviewed change boards the train | covered |
| A change opens on its own machine and is left to the machine that claims it | covered |
| A run's places count the changes whose stage loads the tests | covered |
| A tick a requirement names is the work of the run's session or the item's session | partial (F1, F6) |
| A train's pull request outside a conducted train passes on its train record | covered |
| One read-only mediator per overlapping group / The mediator's proposal decides nothing / The overlap map is kept in a file beside the run file | covered |
| The roadmap command reads its number, a name or stop | covered |
| A typed command resumes from the files | covered |
| A run of item sessions ends by itself | covered |
| The row of a ready change says whether a session goes on with it | covered |
| A tick a requirement of this capability names is a session's turn | partial (F9) |
| The board places each open change by its state | covered |
| The 1M variant is an explicit opt-in on every stage agent | covered |
| Removed requirements of the deltas (tick verb, prompt hook, envelope reading, takeover, task rules) | covered (code deleted) |
| Canonical, not in the delta: A tick's session hands each stage one level below it | missing (F1) |
| Canonical: A delegated gate is recorded with the quoted standing answer | partial (F6) |
| Canonical: Stopping a run orders nothing new and records its end once none is in flight | partial (F3) |
| Canonical: The end of a run cleans up after itself | partial (F4) |
| Canonical: The roadmap's readers never fetch the base / judged from a freshly fetched base | partial (F5) |
| Canonical: The roadmap coordinator does not stop while a run's work is ready | partial (F7) |

### Acceptance checks
- AC-1: `hooks.json` has no `UserPromptSubmit` entry, `tick-gate.mjs` is deleted and proof/p1.txt and p3.txt show the unknown verb and the events left.
- AC-2: the `task` field is read in `run-file.mjs` and `runCmd` only.
- AC-3: `helper-next` refuses `--machines` (proof/p2.txt) and the skill passes it to no verb that refuses it.
- AC-4: the only difference in proof/p5.txt is in the `run stop` reply.
- AC-5: proof/p4.txt and claude-C.txt show an envelope session gets no lock.

### proof/modified-requirements.md
The table covers the MODIFIED requirements whose own text changed, and no finding comes from a wrong row. The rows that say no test drives the hook with a task-only run are acceptable as a nit (F8): that path is the one of a project with no run. What the table does not cover is the canonical requirements left out of the delta (F1, F3 to F6). D-3 (provisional) holds only where the tick is the actor of behaviour that survives; F1 and F5 name behaviour or components that do not survive.

No test or suite was run; the gate results are the conducting session's (proof/gate.txt, merge-files.txt, post-merge.txt).

### Summary
- 10 findings (1 blocking, 6 important, 3 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6, F7, F8, F9, F10; fixed: none; refuted: none
