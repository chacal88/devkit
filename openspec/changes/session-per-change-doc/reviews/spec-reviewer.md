Verdict: approved
Commit: 82c069296376256efab72c0fcf43cea13f2e16a4

## Spec review — session-per-change-doc

### Findings
- [important] docs/openspec-flow.md "Other machines."; plugins/openspec/README.md `devkit` skill row — AC-1 partial: the 'Other machines' paragraph and the pack README devkit row still said a loaded machine sends new changes to a listed machine, against roadmap-coordination 'A change opens on the machine with the fewest open changes' scenario 'Loaded while a listed machine answers' and roadmap-conductor 'A change splits over machines by its pushed branch' scenario 'Loaded with another machine listed'. · fixed in 862a94f6
- [nit] docs/openspec-flow.md:337 ("The locks.") — The sentence reads 'an item's session writes none, and never writes openspec/standing-answers.md', so the standing-answers ban attaches only to the item's session, while roadmap-conductor 'The standing answers are the owner's file' forbids it to every conductor session (left on purpose, noted for the retro in tasks.md Workflow follow-up).
- [nit] docs/openspec-flow.md "The load." — The paragraph said the run's session 'orders' a load-held change, but a change held mid-drive already has its order and gets a wake-up (roadmap-conductor 'The run's session orders each item once, when it is ready' scenario 'Ordered once'). · fixed in 862a94f6
- [nit] plugins/openspec/README.md:32,66 — The tick-gate.mjs row and the prompt-hook row still say 'the run's scheduled task' with no 'earlier release' mark, although a typed run creates none (roadmap-conductor 'A typed run creates no scheduled task' scenario 'No task'); left on purpose and noted for the retro.
- [nit] docs/openspec-flow.md "The load."; openspec/changes/session-per-change-doc/tasks.md (H-10, Workflow follow-up) — The new sentence 'an item not yet ordered is not reached and waits for the load to fall' matches the code (recordStartAnyway), but roadmap-conductor 'The run's session orders each item once, when it is ready' (ready = load below the limit 'or the owner said to start anyway'; scenario 'The machine loaded': the owner may say to start anyway) and roadmap-coordination 'The owner can start held changes anyway' read as reaching it; the gap predates this change and the retro note names only the held message, so it should also name these two requirements.

Round 2 of 2, range `3aa8ec812815..HEAD`: previous findings and the lines changed since. No test suite was run; the gate evidence is `evidence.md` (own-files round 2: 84 files, 5743 tests, 5743 pass).

In-scope specs: `openspec/specs/roadmap-conductor/spec.md`, `openspec/specs/roadmap-coordination/spec.md` (the requirements the changed paragraphs describe). ADRs consulted: 0044 decision 10 and 0054 decisions 8 and 9.

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 flow page describes the item sessions, the load and the other machines | covered |
| AC-3 pack README `devkit` row (`machines` words) | covered |
| roadmap-coordination, A change opens on the machine with the fewest open changes (as the flow page describes it) | covered |
| roadmap-conductor, A change splits over machines by its pushed branch (as the flow page describes it) | covered |
| roadmap-conductor, The run's session orders each item once; roadmap-coordination, The owner can start held changes anyway (as "The load." describes them) | covered as the code behaves; the difference from the spec text is F5 |
| AC-2, AC-4 to AC-7, and the delta `The overlap map is kept in a file beside the run file, one entry per group` | covered in round 1, no line of theirs changed since |
| AC-8 release note and checks | covered (evidence rows after the round 1 fix) |

No scope creep: the range changes two documentation files and the change folder only; no behaviour, key, exit code or flag changes.

### Summary
- 5 findings (0 blocking, 1 important, 4 nit) + 0 praise; open: F2, F4, F5; fixed: F1, F3; refuted: none
