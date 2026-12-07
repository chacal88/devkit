# Release note

packs:
- devkit-openspec: patch

## the JSON board asks GitHub each read once per run

- **devkit-openspec**: `roadmap-loop.mjs status --board`, the read the roadmap pane makes, no longer
  asks GitHub the same thing twice in one run: a read-only `gh` call (a REST read, a GraphQL query, the
  view, list or checks of pull requests) already answered in the same folder with the same arguments
  gets that answer instead of a new `gh` process. A call that fails or times out is not remembered and is
  asked again, a write is never answered from memory, and nothing is kept after the run. On this
  repository a board read made 85 `gh` calls, only 54 of them distinct by folder and arguments, so the
  read now fits the pane's 120 s limit on a busy machine (the measured seconds are in the change's
  evidence). The board JSON, its `version` and the text board are unchanged, and every
  other command calls `gh` as before.
- Repository: the `roadmap-coordination` spec gains three requirements on the board's GitHub reads;
  `merge-setup.test.mjs` and the new `roadmap-board-gh-once.test.mjs` test them.
