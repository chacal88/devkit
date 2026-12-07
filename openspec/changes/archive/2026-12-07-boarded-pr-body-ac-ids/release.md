# Release note

packs:
- devkit-openspec: patch

## the train names a pull request kept off by its body

- **devkit-openspec**: a departure, and the train's `next`, now list a change pull request whose body lacks the
  change id, an acceptance criterion id or the `evidence.md` link in `skipped`, with the reason
  `its next step is edit-pr-body: its body is missing <items>`. Each item is named as the delivery check names it. Such
  a pull request was left out silently before. A train that took nothing because of a body now says which ids
  are missing. A draft keeps its one entry, `its pull request is a draft`, even when its body is incomplete, and
  every other step that keeps a pull request off still adds no entry.
