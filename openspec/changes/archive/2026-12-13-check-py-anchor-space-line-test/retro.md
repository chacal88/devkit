<!-- devkit-stage retro result=passed attempt=1 commit=13ae879eff879cae54cf0f5afb5d3f6b0a89baf9 -->
## Retro: check-py-anchor-space-line-test

1. Went wrong: the first review round failed on one gap the change's own mutation runs had not covered: no negative line told the literal backslash-n boundary of `HOME_SLUG` apart from a bare `n`. The first phase gate also selected 13 test files instead of 14, because `--own-files` does not count uncommitted files under `openspec/`.
2. Better next time: give every alternative of a widened boundary pattern one line that must be refused and one that must pass, before the review round; commit the files under `openspec/` before a selective gate.
3. Remember: a boundary alternative is pinned by a negative line that only its narrower form refuses.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | One negative line per boundary alternative | bug-class | memory-only | project |
| 2 | Commit `openspec/` files before a selective gate | process-friction | memory-only | project |

### Notes

- Test coverage nit F2, left open: the floor test of the fixtures key calls `suiteFixturesModules`, and nothing pins that call.
- Test coverage nit F3, left open: the handling of a subfolder and of `node_modules` in the fixtures module list has no test.
- `live-reader-guard-outside-families` was dropped from this package as not small and stays open on the roadmap. Two readers its map gap concerns, seen while sizing it: the `openspec/config.yaml` key of `scripts/test-map.json` lists neither `roadmap-board` nor `deliver-check-cli`.

## Proposed updates

None.
