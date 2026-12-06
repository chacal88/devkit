<!-- devkit-stage retro result=passed attempt=1 commit=413ec1dbdb7c13155eaece98aa8e8399fb8672fe -->
# Retro: test-map-skill-files

1. Went wrong: the roadmap line allowed an empty list for a skill no test reads, but rule S4 of `scripts/test-suite.mjs` sends an empty key to the whole suite, so the plan mapped those skills to the new guard test instead. The line itself was settled in the grill from the code, with no loss.
2. Better next time: read the selection rule an entry feeds before the request's wording of it is copied into a requirement.
3. Remember: an empty `files` list in `scripts/test-map.json` selects the whole suite; map an unread file to a test that guards it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | An empty `files` list selects the whole suite (S4) | tooling | memory-only | project |

## Proposed updates

None.
