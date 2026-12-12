Verdict: approved
Commit: 0b4a6add98b5247378367bade3dd5b9848bb742c

## Architecture review — tick-skips-unreadable-line (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1806 — friction: `item-turn` still claims without `readAction`, so the new rule covers only the tick, which serves runs left with a scheduled task (SKILL.md:268; a typed run sets `task = null`), and an item session's line that stops being readable after `conduct` ordered it still takes a place - why: two claim paths, one rule (leverage); declared out of scope in requirements.md, but no roadmap line in the diff carries it forward - direction: record a follow-up roadmap line to apply `readAction` on the item-session claim path (and its order).

Analyzed:

- **Owners:** the rule "a usage error of the change loop or of the stage checker means this checkout cannot read the change" now has one home, `readNext` in `roadmap-loop.mjs`. No other `FlowUsageError` catch around `nextAction` remains in that file; the two other catches of that class are in `guard.mjs`, outside this diff. The message reuses `line.unreadable`, so the tick and the board give the same reason.
- **Boundaries:** the change stays inside `plugins/openspec`; no new import, file, route or shared mechanism, so no ADR is needed. The read added to `tickCmd` runs outside the run-file lock, before the claim, with `fetchBase`, `budget` and `retry` off.
- **Contract consumers:** the tick's JSON gains an optional `lines` key. Its consumer is step 1 of `### A tick` in the devkit skill, updated in this diff. `tick-gate.mjs` only builds the note that names the call and does not parse the output. The key is absent when no line is left, and `lines` follows the shape other verbs of the same CLI already print.
- **Call paths walked:** `tickCmd` (sweep, delegated hand-offs, train, claim loop, take-over, rules 4b and 5), `collectRoadmap` (own lines, other roadmaps' rows, outside rows), `itemTurnCmd`, `orderReady`, `nextAction`.
- **Take-over:** a line taken over and then left keeps its new worktree with no claim on it. The read needs that folder, and the spec delta promises only no claim and no new hold, so this is not a finding.
- **Deletion tests:** `readNext` passes (two callers, holds the error rule once); `readAction` passes (three callers, holds the unplaced-first order once).

No test was run for this review.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
