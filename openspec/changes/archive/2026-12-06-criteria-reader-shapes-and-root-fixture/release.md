# Release note

packs: []

## The criteria reader's shapes have a test, and the unreadable-action test holds for root

- Repository: `plugins/openspec/hooks/deliver-check-items.test.mjs` gains a test showing that
  `criteriaIds` reads no criterion id from a numbered item, an indented item or a table row outside a
  fence, and still reads a real item. The test `round-29 AC-4 an alpha change whose action cannot be
  read ...` of `plugins/openspec/hooks/roadmap-named.test.mjs` makes the change's `.openspec.yaml`
  unreadable with a directory of that name instead of `chmod 000`, so it holds when the suite runs as
  root. No hook's behaviour changes. No pack changes.
