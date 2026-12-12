<!-- devkit-stage requirements result=passed attempt=1 commit=195137e278529221712e728f94589e0073e45f1d -->
# Requirements

## Request

> - [ ] request-file-test-barrier-bound (after: request-file-write-race) — review nit of request-file-write-race (2026-12-06): the race tests' barrier child spins on `existsSync(theirs)` with no ceiling; add a 10 second bound so a sibling that dies before writing its ready file fails the test at once, and assert both exit codes.

Grill: answered from the files; no question was left for the coordinator.

## Assumptions

- The barrier is the child script of `race()` in `plugins/openspec/hooks/request-file.test.mjs`; no other file holds `existsSync(theirs)` (search of `plugins/` and `scripts/`). Source: the roadmap line.
- The ceiling of the wait is 10 seconds; a child that reaches it exits non-zero instead of spinning. Source: the roadmap line.
- Both children's exit codes are asserted by the two tests that call `race()`. Source: the roadmap line.
- Test-only change: `plugins/openspec/hooks/request-file.mjs` and every other product file stay as they are. Source: the coordinator's go message (2026-12-12).
- The bound is proven by a run where the sibling dies before writing its ready file and the waiting child fails within the bound instead of hanging. Source: the coordinator's go message (2026-12-12).
- Capabilities: none, `skip_specs: true`; no behaviour of the product changes.

## Acceptance criteria

- AC-1: When one child of `race()` ends before writing its ready file, the other child stops waiting within 10 seconds and exits non-zero, and the run ends with a failure, never a hang.
- AC-2: The two tests that use `race()` assert that both children exit with code 0, and they keep their current assertions (the numbers 1 and 2, the files, the titles and the gates) over 15 rounds each.
- AC-3: No behaviour of product code changes.

## Out of scope

- The start-time wait of the answer race test (`while (Date.now() < Number(start))`), which already has a ceiling.
- Any change to `request-file.mjs` or to another test file.
