# Release note

packs:
- devkit-openspec: patch

## a project slice's archive rewrites the links that leave its moved folder

- **devkit-openspec**: `project-loop.mjs archive <slice>` now runs the link rewrite of
  `hooks/archive-links.mjs` on the slice's folder right after `openspec archive` moves it, as the
  change archive step already does: each relative link of the folder's Markdown files that left the
  folder gains one `../`, so the slice's archived records keep resolving and `scripts/check.py`
  passes on its pull request. The successful output is unchanged. When the rewrite fails after the
  move (two archived folders of the slice, say), the command exits 3 with the rewrite's message and
  says the folder was already moved; the move is not undone. Slices archived before this release are
  not repaired.
- Repository: `scripts/test-map.json` maps `hooks/archive-links.mjs` to the slice archive's tests too.
