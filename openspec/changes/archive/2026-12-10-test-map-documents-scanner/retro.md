## Retro: test-map-documents-scanner

1. Went wrong: the requirements, written from the roadmap line, assumed no test pinned the scanner list; the planner found the existing exact pin (`test-suite.test.mjs`, five names) and reopened the requirements, which cost one planner round. The wrong assumption came from reading only the map and the new test file, not a search of the tests for the list's names.
2. Better next time: before the requirements state that a list in `scripts/test-map.json` has no pin, grep the tests for the names the list holds. `CLAUDE.md` already asks a plan that adds a key to search the tests that pin it; the grill step is where it was missed.
3. Remember: the `scanners` list is pinned exactly by `fast-suite AC-8 the repository's map lists the scanners ...` in `plugins/openspec/hooks/test-suite.test.mjs`; adding a scanner edits that pin in the same commit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A list entry added to the map is pinned by an exact test; the requirements must search for it before saying none exists | process-friction | none | project |

## Proposed updates

None: the rule already stands in `CLAUDE.md` (a plan that adds a key to a message table or a field searches the tests that pin it), and the pin is recorded in the change's `proposal.md`.
