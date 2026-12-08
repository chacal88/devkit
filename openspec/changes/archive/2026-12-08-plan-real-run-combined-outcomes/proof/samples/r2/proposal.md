# Proposal: badge-cli

Change: badge-cli · Date: 2026-12-07 · Owner: scratch · PRD / tech spec: n/a. No design.md: the how is in tasks.md.

## Why

Items are read by hand to see which are on hold or overdue. A command that prints one badge per item saves that reading.

## What Changes

- New script `scripts/badge.mjs`: `node scripts/badge.mjs <item.json> <today>` prints one badge for the item.
- New script `scripts/real-runs.sh`: runs the real-run cases of tasks.md and exits 1 at the first mismatch.

Non-goals: several items at once, colours, any other badge. Capabilities: none (the project keeps no specs).

## Acceptance criteria

- AC-1: an item whose `onHold` is `true` prints `held`.
- AC-2: an item that is not on hold and whose `due` is before `<today>` prints `late`.
- AC-3: any other item prints `ok`.
- AC-4: a missing argument or an unreadable file prints `usage: badge.mjs <item.json> <today>` on stderr and exits 2.

## Impact

`scripts/` only; no dependency. Exit criteria: `sh scripts/real-runs.sh` exits 0.
