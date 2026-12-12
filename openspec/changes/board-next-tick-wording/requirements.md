<!-- devkit-stage requirements result=passed attempt=2 commit=none -->
# Requirements

## Request

> board-next-tick-wording (after: roadmap-run-preopens-sessions) — found by the review of roadmap-run-preopens-sessions (2026-12-06): the message `running.next-tick` ("goes on at the next tick of the run") in `plugins/openspec/hooks/change-loop.mjs` is stale for an items run, which has no tick.

## Assumptions

<!-- Settled from the files, no question to the owner (the coordinator's rule). Each names its source. -->
- The only printer of `running.next-tick` is the placed row of the status board (`plugins/openspec/hooks/roadmap-loop.mjs`, the `ready` row of a conducted run); its two texts live in the message table of `plugins/openspec/hooks/change-loop.mjs`.
- `isConducted` (`plugins/openspec/hooks/run-file.mjs`) is true for a run that records its scheduled task and for an items run still under way; only the first has a tick, so the first keeps `running.next-tick` unchanged.
- An items run records `items[id].session` and `items[id].lost`; a change has its own session only when `session` is a string and `lost` is null (D-6 of `roadmap-run-preopens-sessions`). Without one the change goes on only after a typed `/devkit roadmap` starts a session (`needs` `start`).
- The JSON board and the `state` entry keep their `ready` reason and text: they never used this key.
- Revised after review round 1 (the coordinator, under the owner's delegation): `/devkit roadmap` with no name runs only the default roadmap (ADR 0039 decision 2; `roadmap-coordination`, scenario "No name runs the default roadmap"), so the no-session row of a change a named roadmap lists names that roadmap in the command.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: on the status board of an items run, a ready open change whose item holds a live session reads, in `en` and `pt-BR`, that it goes on in its own session, and nothing about a tick.
- AC-2: on the same board, a ready open change with no live session (lost, refused, not started yet, or not an item of the run) reads that it has no session and which command, typed again, starts one: `/devkit roadmap` for a change of the default roadmap, its row byte for byte as before, and `/devkit roadmap <name>` for a change of the named roadmap `<name>`.
- AC-3: on the status board of a run that records its scheduled task, the same change still reads `running.next-tick`, byte for byte.

## Out of scope

- The other "next tick" texts of the specs, the skill and code comments, the legacy loop, and the tick's own removal.
- Any change to what a run does: orders, wakes and session starts stay as they are.
- The roadmap's name in `roadmap-no-session-lost`, which also says the bare command, and the rest of the stale paragraph "A session per change." of `docs/openspec-flow.md`: two follow-ups the conducting session adds to the roadmap at the archive.
