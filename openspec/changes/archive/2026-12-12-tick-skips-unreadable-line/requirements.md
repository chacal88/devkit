<!-- devkit-stage requirements result=passed attempt=1 commit=97d69357852f75f8ab26c89a77bc3ce3bdc7edaa -->
# Requirements

## Request

tick-skips-unreadable-line (after: board-survives-unreadable-line): found by
board-survives-unreadable-line's plan and retro (2026-12-06): a tick does not go through
collectRoadmap, so it may still claim an open own line whose next action this checkout cannot read,
while the board and the decision now show that line blocked; make the tick leave such a line
unclaimed and print why.

(The line of this name in `openspec/roadmaps/coordinator.md`, Round 52.)

## Assumptions

No question was asked of the owner: the line and the files below settle each point, and the
coordinator approves the plan.

- "Cannot be read" is what the boards already mean: reading the line's next step (`unplacedAction`,
  else `nextAction`) fails with `LoopUsageError` or `FlowUsageError`
  (`plugins/openspec/hooks/roadmap-loop.mjs`, `collectRoadmap`). Source: the spec requirement "A
  roadmap line whose change cannot be read is shown blocked"
  (`openspec/specs/roadmap-coordination/spec.md`).
- Any other error still stops the command with exit 3. Source: the same requirement.
- The tick reads only a line it is about to claim and whose change has a folder in this clone
  (open, or just taken over from its pushed branch), never the lines behind the one it claims.
  Source: the scenario "A tick with such a line" of the same requirement.
- "Print why" is a `lines` array in the tick's JSON, one existing message `line.unreadable` per line
  left, and one sentence in the `### A tick` part of `plugins/openspec/skills/devkit/SKILL.md` that
  has the tick's session say them. Source: the shape of the `lost` and `conduct` verbs' `lines`.
- The line left gets no claim; the holds the run file already has for it stay as they were.

## Acceptance criteria

- **AC-1**: a tick whose next ready item is an open own line whose next step cannot be read claims
  nothing for it: the run file records no claim for it and no new hold, and the tick's JSON holds
  `lines` with the `line.unreadable` text that names the line and carries the error, in the `--lang`
  language.
- **AC-2**: the same tick goes on to the next ready item and claims it; with no other ready item it
  prints `claim: null` with those `lines`, and exits 0.
- **AC-3**: any other error of that read still stops the tick with exit 3 and that error, with no
  claim written.
- **AC-4**: a tick that leaves no line prints the same JSON as before, with no `lines` key; an
  unreadable line queued behind the claimed one is not read.
- **AC-5**: the `### A tick` part of the devkit skill says to show each entry of `lines` as printed.

## Out of scope

- The claim of an item session in a run whose session conducts (`item-turn`) and the orders of
  `conduct`.
- The tick gate hook (`tick-gate.mjs`): it reads run files only, so it still lets a firing through
  when the unreadable line is the only ready item.
- The text of `line.unreadable` (the roadmap line `merge-unreadable-messages`).
