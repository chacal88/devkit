Verdict: rejected
Commit: 616b42fb4ed5e7d4539ab0553b70df8fbc58faf9

## Spec review — board-next-tick-wording

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs:647 (reached for named roadmaps through line 495); spec delta, requirement "The row of a ready change says how it goes on" — Spec ambiguity resolved silently: a ready change of a named roadmap's items run with no session prints "has no session: type /devkit roadmap again to start one - roadmap <name>", but bare /devkit roadmap runs only the default roadmap (roadmap-coordination, "A repository holds named roadmaps beside the default one", scenario "No name runs the default roadmap"), so the typed command does not start that session (/devkit roadmap <name> would); the delta writes the bare command, as the existing roadmap-no-session-lost line does, and no scenario or test covers a named roadmap. Say in the delta whether the row names the roadmap or the bare command is accepted (a delta edit is a plan revision).

In-scope specs: openspec/specs/roadmap-coordination/spec.md (read end to end), openspec/changes/board-next-tick-wording/specs/roadmap-coordination/spec.md (the delta). Cross-checked by section only: openspec/specs/roadmap-conductor/spec.md (item sessions, "Typed again, the command starts sessions only for the items that have none"), ADR 0054 decision 1, and the unarchived specs-strict-validation delta of roadmap-coordination (it does not touch the modified requirement).

### Coverage
| Requirement | Status |
|-------------|--------|
| The board places each open change by its state (modified; all five scenarios) | covered |
| The row of a ready change says how it goes on (added; all seven scenarios) | covered (see F1 for named roadmaps) |
| The run's replies come from the one message table (both keys in en and pt-BR) | covered |
| The status command shows the whole picture | covered (blocks and counts unchanged) |
| The status board names the roadmap of a named roadmap's open change | covered (suffix unchanged) |
| The status command prints every roadmap's board as JSON | covered (no row text; state and reason unchanged) |
| The board shows what each waiting change waits for | covered (held rows unchanged) |

### Notes
- Scope creep: none found. The export of sessionOfItem changes no behaviour, and the docs/openspec-flow.md clause and release.md describe only the delivered rows.
- openspec validate board-next-tick-wording --type change --strict: valid. No test file was run; the gate results were read from proof/.
- No open decision is touched and no ADR is contradicted.

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: F1; fixed: none; refuted: none
