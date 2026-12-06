# Release note

packs: []

## Every skill file selects only the tests that read it

- Repository: `scripts/test-map.json` has an exact `files` key for every `SKILL.md` under `plugins/`.
  Each key lists the suite tests that read the file's text, or, for a skill no test reads, the new
  `plugins/openspec/hooks/test-map-skills.test.mjs`, so a change that edits only a skill runs a few
  test files instead of the whole suite. The new test refuses a `SKILL.md` with no exact key or with an
  empty list, naming the path. No pack changes.
