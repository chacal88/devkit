# Release note

packs: []

## Two delivery-train test files are split into parts

- Repository: `delivery-train-after.test.mjs` and `delivery-train-depart.test.mjs` of
  `plugins/openspec/hooks/` are split at their section headings into five parts of about 55 to 64 s each
  when run alone, so no file passes the 180 s of `CONTRIBUTING.md` in a concurrency-6 run. The same tests
  run, with the same names and count; only the files that hold them and the map that selects them change.
  No pack changes.
