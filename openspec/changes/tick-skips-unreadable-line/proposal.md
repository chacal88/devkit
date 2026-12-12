<!-- devkit-stage proposal result=passed attempt=1 commit=97d69357852f75f8ab26c89a77bc3ce3bdc7edaa -->
# Proposal

## Why

`/devkit status` shows an open line this checkout cannot read as blocked, but a tick does not take
that reading: it claims the line, and its drive then fails on the same error. The claim holds one of
the run's places for work that cannot start.

## What Changes

- `tick` reads the next step of an open line, in a change folder of this clone, before it claims it.
  On a usage error of the change loop or of the stage checker it claims nothing for the line, writes
  no hold, goes on to the next ready item and prints why in `lines`.
- The read and its error rule move into `readNext` of `roadmap-loop.mjs`, the one place that states
  the rule. `readAction`, which answers for an unplaced change first and calls `readNext` otherwise,
  is what the boards' read and the tick both call.
- The `### A tick` part of the devkit skill says to show each entry of `lines` character for
  character, never translated or rephrased.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-coordination`: the requirement "A roadmap line whose change cannot be read is shown
  blocked" now says what a tick does with such a line
  ([specs/roadmap-coordination/spec.md](specs/roadmap-coordination/spec.md)).

## Impact

- **`devkit-openspec`**: `plugins/openspec/hooks/roadmap-loop.mjs` (`collectRoadmap`, `tickCmd`, two new
  functions, `readNext` and `readAction`) and `plugins/openspec/skills/devkit/SKILL.md`. No new message key: the tick prints the
  existing `line.unreadable`.
- **Cost**: a tick reads one change's next step more for each open line it is about to claim.
- **Limit**: `tick-gate.mjs` reads run files only, so a run whose only ready item is such a line still
  lets each firing through, and each prints why.
- **Tests**: `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`; `scripts/test-map.json` is not
  edited (no test file is added or moved).

## Exit criteria

`node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py` (the evidence
gate, ADR 0036) and `openspec validate tick-skips-unreadable-line --type change --strict` exit 0, each
with its own row in `evidence.md`. The real run on a scratch project (the `tick` command with an
unreadable line first and alone, and a tick session that shows the entry) is in `evidence.md` before
the first review round. No whole-suite run: the train runs it at the merge.

## Decisions cited

ADR 0044 (`docs/adr/0044-helper-conductor.md`), decision 3: "A tick claims one item and conducts it
from its own session", claiming "only an unclaimed item or one whose claim is stale"; the line left
here is one more item it does not claim. ADR 0034 (the release note), ADR 0036 and ADR 0037 decision 5
(the selective gates). No new ADR. Open decisions inherited: none.
