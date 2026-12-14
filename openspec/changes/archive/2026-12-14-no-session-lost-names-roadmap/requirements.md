<!-- devkit-stage requirements result=passed attempt=1 commit=27e7bb829b9071c0cab772ee9c7b02ee05008674 -->
# Requirements

## Request

> no-session-lost-names-roadmap (after: board-next-tick-wording) — found by the review of board-next-tick-wording (2026-12-12): the message `roadmap-no-session-lost` says to type `/devkit roadmap`, which runs only the default roadmap, so a named roadmap's item names the wrong command; the board's no-session row also carries no `round <k>` after a round run. Make the message name the command of the item's own roadmap (and its round when the run was a round run), in both languages of the message table.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The command named is `/devkit roadmap[ <name>][ round <k>]`; `default` is never written, and the number of places is never written (typing it without `<n>` runs 1 place, ADR 0039: left as it is).
- The round is kept in each item's record of the run file (`items[<id>].round` in `plugins/openspec/hooks/run-file.mjs`), written by a typed run with `round <k>` and removed by a later typed run without one; a `stop` changes nothing. The run file gains no field.
- Widened by the coordinator's message of 2026-12-13, relaying the owner: "your change becomes the package of small open lines on plugins/openspec/hooks/roadmap-loop.mjs and its tests", "Your change keeps its id (no-session-lost-names-roadmap) and now also delivers these open lines": `board-stopping-run-row`, `stop-release-recheck-untested`, `wake-redo-review-nits`, `board-run-index-review-nits`, `session-titles-nits` (`openspec/roadmaps/coordinator.md`) and `hold-since-nits` (`openspec/roadmaps/panels.md`). "Leave the `testRunCmd` function and plugins/openspec/hooks/test-slots.mjs alone" and "Leave the `tick` verb's code alone too". "If one turns out not small, drop it and tell me which."
- An open change that is no item of the round run reads the command without `round`, and so does every item of a run file that records none (both asked to the coordinator, not yet answered: the recommended reading is taken and is for correction at the plan approval).
- The other messages that say the bare `/devkit roadmap` (for example `roadmap-ended-stopped`) are not part of this change.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `lost-names-the-roadmap` — when `lost` marks an item of a named roadmap, its line says to type `/devkit roadmap <name>` again, in English and in Brazilian Portuguese; for the default roadmap it says `/devkit roadmap`.
- AC-2 `lost-names-the-round` — when the typed run was a round run, the same line says `/devkit roadmap[ <name>] round <k>`.
- AC-3 `board-names-the-round` — after a round run, the board's row of an item of that run with no session says `/devkit roadmap[ <name>] round <k>`, in both languages.
- AC-4 `no-round-when-not-a-round-run` — after a run typed with no round (also one typed after a round run), with a run file that records no round, and for an open change that is no item of the run, both messages name the command without `round`.
- AC-5 `stopping-run-row` — while a run of item sessions is stopping, the board's row of a ready item with a session does not say it goes on in its own session; it says the run is stopping.
- AC-6 `stop-release-recheck-tested` — a test fails when `releaseTrainClaimOnStop` drops the train claim without rechecking its owner under the run file's lock.
- AC-7 `wake-redo-nits` — `sessions T-43` tests hold a repeat with a ready-hold key and with a record dated in the future, and the requirement "A wake-up goes once per state of the item and again after 30 minutes" says which call sends a repeat without claiming one for a `conduct` that returns before its wake-ups.
- AC-8 `run-index-nits` — a test pins the run-file reads of a call with neither `stages` nor `outside`; a named roadmap's run file that does not exist is not read once per id, with a test; the header comment of `readRoadmap` in `guard.mjs` no longer says it is read for the session report only.
- AC-9 `session-titles-nits` — the typed run drops the `titles` of ids that left the queue; the `/devkit` skill says to set the session title before carrying out the action; the exact-title tests pass on a machine with a long name; both fallbacks of a `reply` title exit 0 with the end line and no title line.
- AC-10 `hold-since-nits` — a test holds that a session's own stale claim taken again by an item turn carries no mark; `docs/openspec-flow.md` and the change-state spec say that only a place, load or dependency hold taken from a claim's mark keeps its time; the third point (a held record written again with no claim moves `since`) is settled in the plan.

## Out of scope

- The wording of other messages that name `/devkit roadmap`.
- Keeping the number of places across a re-typed command.

### Answered by triage

1. [scope] Must the board's row gain `round <k>` too? → Yes, both are defects of the line. (source: `openspec/roadmaps/coordinator.md:106`)
2. [scope] Must the other messages with the bare command change? → No, the line names only the lost message and the board's row. (source: `openspec/roadmaps/coordinator.md:106`)
3. [end effect] What command text? → `/devkit roadmap[ <name>] round <k>`, `default` omitted. (source: `docs/adr/0039-multi-roadmaps.md:54`)
4. [edges] After a later run with no round, is the round gone? → Yes; a `stop` is no new run. (source: `openspec/roadmaps/coordinator.md:106`)
5. [project rules] May the run file gain a field `round`? → A new run-file field needs an ADR amending ADR 0013 decision 4; this change adds none (see Assumptions). (source: `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md:78`)
