# Release note

packs: []

## The named-roadmap tests run in six parts, at the phase gates

- Repository: `plugins/openspec/hooks/roadmap-named.test.mjs` (172.8 s alone, in the `slow` tier) is split at its section
  headings into six parts. Each part runs well under the 120 s per-file bound of ADR 0037, and the helpers the parts
  share are in `roadmap-named-fixtures.mjs`. The same tests run, with the same names and count. `scripts/test-map.json`
  drops the file from `slow`, lists in each `files` entry the parts that use its script, and lists in each `direct`
  entry the parts written for its script. In `plugins/openspec/hooks/test-suite.test.mjs` the pin that kept the file
  slow is replaced by a pin of each part's placement. No pack changes.
