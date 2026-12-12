# Release note

packs:
- devkit-openspec: patch

## The delivery numbers an ADR citation broken over two lines

- **devkit-openspec**: the numbering of an unnumbered ADR, the scan of a change's citations, the check of a
  citation still standing, the number mask and the train's line rule read a citation whose word `ADR` ends one
  line and whose bracketed slug starts the next (after optional spaces and one `//`, `#`, `*` or `>` prefix), as
  they read the one-line form. The number takes the slug's place and the break, indentation and prefix stay, so
  no line is added or removed; a blank line between the two parts is no citation. A one-line citation glued to a
  letter or digit before the word is no longer numbered, the boundary the number mask already applied.
- Repository: 14 tests in `release-note.test.mjs` and `delivery-train-after-citations.test.mjs`.
