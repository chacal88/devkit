Verdict: rejected
Commit: 3aa8ec812815ae29dd0bae32509b99c7820eab49

## Spec review — session-per-change-doc

### Findings
- [important] docs/openspec-flow.md:331; plugins/openspec/README.md:28 — AC-1 partial: the edited 'Other machines' paragraph still states that a loaded machine sends new changes elsewhere, that a change opens on the machine with the fewest open changes and that a start is held only when no machine can take it (the pack README devkit row likewise says a run 'may open changes on' the listed machines), against roadmap-coordination 'A change opens on the machine with the fewest open changes' scenario 'Loaded while a listed machine answers' and roadmap-conductor 'A change splits over machines by its pushed branch' scenario 'Loaded with another machine listed' (ADR 0044 decision 10; roadmap-loop.mjs openingOf: the machines setting places nothing).
- [nit] docs/openspec-flow.md:337 ('The locks.') — The rewrite reads 'a tick's session writes a gate file ... only after its sweep recorded that gate, an item's session writes none, and never writes openspec/standing-answers.md', so the standing-answers ban now attaches only to the item's session, while roadmap-conductor 'The standing answers are the owner's file' forbids it to every conductor session.
- [nit] docs/openspec-flow.md:325 ('The load.') — The paragraph says the run's session 'orders' a load-held change (and held changes are 'ordered by its next conduct' on start anyway), but a change held mid-drive already has its order and gets a wake-up (roadmap-conductor 'The run's session orders each item once, when it is ready' scenario 'Ordered once'; 'A wake-up goes once per state of the item and again after 30 minutes').
- [nit] plugins/openspec/README.md:32,66 — The tick-gate.mjs row and the prompt-hook row still say 'the run's scheduled task' with no 'earlier release' mark, although a typed run creates none (roadmap-conductor 'A typed run creates no scheduled task' scenario 'No task'); tasks.md H-9 and evidence.md record leaving them on purpose.

In-scope specs: `openspec/specs/roadmap-conductor/spec.md`, `openspec/specs/roadmap-coordination/spec.md` (both read end to end), and the change's delta `openspec/changes/session-per-change-doc/specs/roadmap-conductor/spec.md`. ADRs consulted: 0054 and 0059 (read), 0044 decision 10 (searched). No test suite was run; the gate evidence is `evidence.md` (own-files at `00623cd1`, later commits touch only `openspec/`).

### Coverage
| Requirement | Status |
|-------------|--------|
| Delta: The overlap map is kept in a file beside the run file, one entry per group (two scenarios reworded, five kept) | covered |
| The mediator's proposal decides nothing / One read-only mediator per overlapping group (text tests, AC-6) | covered |
| AC-1 flow page describes the item sessions | partial (F1) |
| AC-2 design driver bullet and superseded note | covered |
| AC-3 roles, pack README, root README | covered (F1 also touches the pack README's `machines` words; F4) |
| AC-4 ship-change writer of a delegated gate | covered |
| AC-5 comment, four refusals, two scenarios | covered |
| AC-6 overlap text tests | covered |
| AC-7 title line in the devkit skill, with its test | covered |
| AC-8 release note and checks | covered |
| roadmap-conductor, as the edited texts describe it: One typed command starts one waiting session per item; Item sessions start only on the typed turn and only on this machine; A typed run creates no scheduled task; The run's session orders each item once; The run's session sweeps and dispatches the train; In a run of item sessions the run's session and the item's session do the tick's work; A run's end is recorded with no task to delete; A task an earlier run left is blocked and named once; the two train pull request requirements | covered |
| roadmap-conductor, A change splits over machines by its pushed branch; roadmap-coordination, A change opens on the machine with the fewest open changes (as the flow page describes them) | partial (F1) |

No scope creep found: no behaviour, key, exit code or flag changes; the hook diff is one comment and four refusal strings.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
