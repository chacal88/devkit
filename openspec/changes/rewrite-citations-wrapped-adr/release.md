# Release note

packs:
- devkit-openspec: patch

## The delivery numbers an ADR citation broken over two lines

- **devkit-openspec**: the numbering of an unnumbered ADR, the scan of a change's citations, the check of a
  citation still standing, the number mask and the train's line rule read a citation whose word `ADR` ends one
  line and whose bracketed slug starts the next (after optional spaces and one `//`, `#`, `*` or `>` prefix). The
  number takes the slug's place and the break, indentation and prefix stay, so no line is added or removed; a
  blank line between the two parts is no citation. A one-line citation glued to a letter or digit before the
  word is no longer numbered, the boundary the number mask already applied. A limit: the scan of a change's
  citations reads the lines its branch adds, so a wrapped citation of another change's ADR counts only when the
  branch adds both of its lines; one whose other line is already on the base is neither refused nor numbered
  (a citation of the change's own ADR is numbered either way). The note's changelog title and body are read
  apart, so a title ending in the word and a body starting with a bracketed slug are no citation.
- Repository: 22 tests in `release-note.test.mjs`, `delivery-train-after-citations.test.mjs` and
  `unnumbered-adr-citations.test.mjs`, whose citing documents are found in the wrapped form too.
