<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> board-survives-unreadable-line (after: coordination-panels) — found by coordination-panels' plan and retro (2026-11-30): `roadmap-loop.mjs status --board` exits 3 when a roadmap's own open line cannot be read (its next action throws a usage error while the roadmap is collected), so the pane draws only its failed-read line for every board. Keep the other boards and mark that one line, as the text `status` does since AC-18 of coordination-panels.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The fix lives in `collectRoadmap` of `plugins/openspec/hooks/roadmap-loop.mjs`, where `nextAction` is called for each open line of the roadmap; it catches `LoopUsageError` and `FlowUsageError` only (the owner's coordinator, 2026-12-06).
- An unreadable own line is placed in the `stuck` group of the JSON board and the `blocked` block of the text board, in its own roadmap, with the reason `line.unreadable` (pt-BR and en) carrying the error text.
- The text `status` and `status --board` both use that collection; the roadmap decision of a run (`next`) and the stop lock use it too and start nothing on that line; the typed `run` and the tick are unchanged.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: with an open line of a roadmap whose next action throws `LoopUsageError`, `status --board` exits 0 and prints every roadmap's board; that line sits under `stuck` with the reason `line.unreadable` and the error text.
- AC-2: the same for a `FlowUsageError`, raised by a change whose script (`schema`) names no known flow. A change open in a worktree whose branch is not its id is already shown blocked as `wrong-branch` and never reaches this code.
- AC-3: the text `status` exits 0 and lists that line in the blocked block with the same reason, in pt-BR and en.
- AC-4: any other error from the next action still stops the command.
- AC-5: the roadmap decision of a run (`next`) and the stop lock read the line through the same collection, so with an unreadable line they now exit 0 instead of 3: the line keeps its place, is shown blocked and is handed no stage or start, and nothing else on that decision changes. The typed conducted `run` and its tick are not changed: their output is the same whether the line can be read or not (T18). A tick that skips an unreadable line is a follow-up, not part of this change.
- AC-6: every other board is as without the unreadable line.

## Out of scope
- No change to how other roadmaps' lines (AC-18 of coordination-panels) or archived lines are read.
