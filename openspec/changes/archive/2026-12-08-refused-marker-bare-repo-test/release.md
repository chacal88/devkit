# Release note

packs:
- devkit-openspec: patch

## A refusal marker in a bare repository's git directory holds the delivery checker

- **devkit-openspec**: `deliver-check` asks git for the common directory and the working tree in two
  calls instead of one. In a bare repository, which has no working tree, the marker
  `<git common dir>/devkit-refused/<full sha>` of an unpushed commit now holds the next step `blocked`
  with `why` `refused-commit`, as in any checkout; before, the failing working-tree question dropped it.
  Outside a repository nothing holds, as before, and every judgement with a working tree is unchanged.
