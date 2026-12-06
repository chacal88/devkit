# Release note

packs: []

## a deleted file selects the tests the base named for it, not the whole suite

- Repository: `node scripts/test-suite.mjs --own-files` (and `--own-files --direct`) no longer runs
  the whole suite for an own path that is absent from disk and that no entry of
  `scripts/test-map.json` covers. It first selects the tests the map at the tip of `origin/<base>`
  names for that path (in `--direct`, that map's `direct` entry of its exact key), else the suite
  test files whose text at `origin/<base>` holds its full path, keeping only tests still in the suite,
  and prints `deleted <path>: the entry <key> of scripts/test-map.json at origin/<base>` or
  `deleted <path>: named by tests at origin/<base>`. It runs the whole suite only when both find
  nothing or git fails in the search, and the reason then names those paths and why. A path on disk,
  a deleted path the map covers, a deleted test, a deleted `openspec/` path, a deleted Markdown file
  outside `plugins/` and a train branch select as before. Recorded in ADR [own-files-deleted-path],
  which amends ADR 0036. No pack changes.
